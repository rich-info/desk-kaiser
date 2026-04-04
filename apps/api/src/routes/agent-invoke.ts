import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { AgentRunner, getAgentDefinition } from "@desk-kaiser/agent-core";
import { createAIProvider } from "@desk-kaiser/ai-provider";
import { aiProviderConfigSchema } from "@desk-kaiser/config";
import { schema } from "@desk-kaiser/database";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import { eq, and } from "drizzle-orm";
import type { AppEnv } from "../types.js";
import type { AgentType } from "@desk-kaiser/shared";
import { writeAuditLog } from "../middleware/audit.js";

const invokeSchema = z.object({
  message: z.string().min(1),
  context: z.record(z.unknown()).optional(),
});

export const agentInvokeRoutes = new Hono<AppEnv>()
  .post(
    "/:type/invoke",
    zValidator("json", invokeSchema),
    async (c) => {
      const agentType = c.req.param("type") as AgentType;
      const { message, context } = c.req.valid("json");
      const db = c.get("db");
      const userId = c.get("userId");
      const workspaceId = c.get("workspaceId");

      const definition = getAgentDefinition(agentType);
      if (!definition) {
        return c.json({ error: "Agent nicht gefunden" }, 404);
      }

      // Load AI provider config from env
      const aiConfig = aiProviderConfigSchema.safeParse({
        provider: process.env.AI_PROVIDER ?? "ollama",
        apiKey: process.env.OPENAI_API_KEY ?? process.env.AZURE_OPENAI_API_KEY,
        model: process.env.AI_MODEL ?? "gpt-4o",
        baseUrl: process.env.OPENAI_BASE_URL ?? process.env.OLLAMA_BASE_URL,
        endpoint: process.env.AZURE_OPENAI_ENDPOINT,
        deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT,
        apiVersion: process.env.AZURE_OPENAI_API_VERSION,
      });

      if (!aiConfig.success) {
        return c.json({ error: "KI-Anbieter nicht konfiguriert" }, 500);
      }

      const provider = createAIProvider(aiConfig.data);
      const llm = provider.getChatModel();

      // Find or create agent instance
      const agent = db
        .select()
        .from(schema.agents)
        .where(eq(schema.agents.type, agentType))
        .get();

      if (!agent) {
        return c.json({ error: "Agent nicht in Datenbank gefunden" }, 404);
      }

      let agentInstance = db
        .select()
        .from(schema.agentInstances)
        .where(
          and(
            eq(schema.agentInstances.agentId, agent.id),
            eq(schema.agentInstances.workspaceId, workspaceId),
          ),
        )
        .get();

      const now = nowTimestamp();
      if (!agentInstance) {
        const instanceId = generateId();
        db.insert(schema.agentInstances)
          .values({
            id: instanceId,
            agentId: agent.id,
            workspaceId,
            status: "idle",
            config: "{}",
            createdAt: now,
          })
          .run();
        agentInstance = db
          .select()
          .from(schema.agentInstances)
          .where(eq(schema.agentInstances.id, instanceId))
          .get()!;
      }

      // Create task record
      const taskId = generateId();
      db.insert(schema.tasks)
        .values({
          id: taskId,
          agentInstanceId: agentInstance.id,
          workspaceId,
          title: `${definition.name}: ${message.slice(0, 80)}`,
          description: message,
          status: "in_progress",
          priority: "medium",
          input: JSON.stringify({ message, context }),
          startedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .run();

      // Update agent instance status
      db.update(schema.agentInstances)
        .set({ status: "running", lastRunAt: now })
        .where(eq(schema.agentInstances.id, agentInstance.id))
        .run();

      const runner = new AgentRunner(definition, {
        agentInstanceId: agentInstance.id,
        workspaceId,
        userId,
        locale: "de",
        db,
        llm,
      });

      try {
        const result = await runner.invoke({
          taskId,
          messages: [{ role: "user", content: message }],
          context,
        });

        // Update task as completed
        db.update(schema.tasks)
          .set({
            status: "completed",
            output: JSON.stringify(result),
            completedAt: nowTimestamp(),
            updatedAt: nowTimestamp(),
          })
          .where(eq(schema.tasks.id, taskId))
          .run();

        // Update agent instance status
        db.update(schema.agentInstances)
          .set({ status: "idle" })
          .where(eq(schema.agentInstances.id, agentInstance.id))
          .run();

        writeAuditLog(db, userId, "agent.invoke", `agent:${agentType}`, {
          taskId,
          agentType,
          messagePreview: message.slice(0, 100),
        });

        return c.json(result);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unbekannter Fehler";
        db.update(schema.tasks)
          .set({ status: "failed", error: errorMsg, updatedAt: nowTimestamp() })
          .where(eq(schema.tasks.id, taskId))
          .run();
        db.update(schema.agentInstances)
          .set({ status: "error" })
          .where(eq(schema.agentInstances.id, agentInstance.id))
          .run();
        return c.json({ error: errorMsg }, 500);
      }
    },
  )
  .post(
    "/:type/stream",
    zValidator("json", invokeSchema),
    async (c) => {
      const agentType = c.req.param("type") as AgentType;
      const { message, context } = c.req.valid("json");
      const db = c.get("db");
      const userId = c.get("userId");
      const workspaceId = c.get("workspaceId");

      const definition = getAgentDefinition(agentType);
      if (!definition) {
        return c.json({ error: "Agent nicht gefunden" }, 404);
      }

      const aiConfig = aiProviderConfigSchema.safeParse({
        provider: process.env.AI_PROVIDER ?? "ollama",
        apiKey: process.env.OPENAI_API_KEY ?? process.env.AZURE_OPENAI_API_KEY,
        model: process.env.AI_MODEL ?? "gpt-4o",
        baseUrl: process.env.OPENAI_BASE_URL ?? process.env.OLLAMA_BASE_URL,
        endpoint: process.env.AZURE_OPENAI_ENDPOINT,
        deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT,
        apiVersion: process.env.AZURE_OPENAI_API_VERSION,
      });

      if (!aiConfig.success) {
        return c.json({ error: "KI-Anbieter nicht konfiguriert" }, 500);
      }

      const provider = createAIProvider(aiConfig.data);
      const llm = provider.getChatModel();

      const agent = db
        .select()
        .from(schema.agents)
        .where(eq(schema.agents.type, agentType))
        .get();

      if (!agent) {
        return c.json({ error: "Agent nicht in Datenbank gefunden" }, 404);
      }

      let agentInstance = db
        .select()
        .from(schema.agentInstances)
        .where(
          and(
            eq(schema.agentInstances.agentId, agent.id),
            eq(schema.agentInstances.workspaceId, workspaceId),
          ),
        )
        .get();

      const now = nowTimestamp();
      if (!agentInstance) {
        const instanceId = generateId();
        db.insert(schema.agentInstances)
          .values({
            id: instanceId,
            agentId: agent.id,
            workspaceId,
            status: "idle",
            config: "{}",
            createdAt: now,
          })
          .run();
        agentInstance = db
          .select()
          .from(schema.agentInstances)
          .where(eq(schema.agentInstances.id, instanceId))
          .get()!;
      }

      const taskId = generateId();
      db.insert(schema.tasks)
        .values({
          id: taskId,
          agentInstanceId: agentInstance.id,
          workspaceId,
          title: `${definition.name}: ${message.slice(0, 80)}`,
          description: message,
          status: "in_progress",
          priority: "medium",
          input: JSON.stringify({ message, context }),
          startedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .run();

      db.update(schema.agentInstances)
        .set({ status: "running", lastRunAt: now })
        .where(eq(schema.agentInstances.id, agentInstance.id))
        .run();

      const runner = new AgentRunner(definition, {
        agentInstanceId: agentInstance.id,
        workspaceId,
        userId,
        locale: "de",
        db,
        llm,
      });

      return streamSSE(c, async (stream) => {
        try {
          const fullMessages: string[] = [];

          for await (const event of runner.stream({
            taskId,
            messages: [{ role: "user", content: message }],
            context,
          })) {
            const data = event.data as Record<string, unknown>;

            // Extract text content from stream events
            if (data?.reasoning?.messages) {
              const msgs = data.reasoning.messages as Array<{ content: string }>;
              for (const msg of msgs) {
                if (typeof msg.content === "string" && msg.content) {
                  fullMessages.push(msg.content);
                  await stream.writeSSE({
                    event: "message",
                    data: JSON.stringify({ content: msg.content, type: "assistant" }),
                  });
                }
              }
            }

            if (data?.tool_execution) {
              await stream.writeSSE({
                event: "tool_call",
                data: JSON.stringify(data.tool_execution),
              });
            }

            if (data?.finalize) {
              await stream.writeSSE({
                event: "finalize",
                data: JSON.stringify({ status: "completed" }),
              });
            }
          }

          // Mark task completed
          db.update(schema.tasks)
            .set({
              status: "completed",
              output: JSON.stringify({ messages: fullMessages }),
              completedAt: nowTimestamp(),
              updatedAt: nowTimestamp(),
            })
            .where(eq(schema.tasks.id, taskId))
            .run();

          db.update(schema.agentInstances)
            .set({ status: "idle" })
            .where(eq(schema.agentInstances.id, agentInstance.id))
            .run();

          writeAuditLog(db, userId, "agent.stream", `agent:${agentType}`, {
            taskId,
            agentType,
          });

          await stream.writeSSE({
            event: "done",
            data: JSON.stringify({ taskId, status: "completed" }),
          });
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : "Unbekannter Fehler";
          db.update(schema.tasks)
            .set({ status: "failed", error: errorMsg, updatedAt: nowTimestamp() })
            .where(eq(schema.tasks.id, taskId))
            .run();
          db.update(schema.agentInstances)
            .set({ status: "error" })
            .where(eq(schema.agentInstances.id, agentInstance.id))
            .run();

          await stream.writeSSE({
            event: "error",
            data: JSON.stringify({ error: errorMsg }),
          });
        }
      });
    },
  );
