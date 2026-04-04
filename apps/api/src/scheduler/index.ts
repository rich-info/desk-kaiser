import { eq, lt, and, lte } from "drizzle-orm";
import type { DatabaseClient } from "@desk-kaiser/database";
import { schema } from "@desk-kaiser/database";
import { AgentRunner, getAgentDefinition } from "@desk-kaiser/agent-core";
import { createAIProvider } from "@desk-kaiser/ai-provider";
import { aiProviderConfigSchema } from "@desk-kaiser/config";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { AgentType } from "@desk-kaiser/shared";
import { createNotification } from "../routes/notifications.js";
import { writeAuditLog } from "../middleware/audit.js";

function parseCronField(field: string, max: number): number[] {
  if (field === "*") return Array.from({ length: max }, (_, i) => i);
  if (field.includes("/")) {
    const [, step] = field.split("/");
    return Array.from({ length: max }, (_, i) => i).filter((i) => i % Number(step) === 0);
  }
  if (field.includes(",")) return field.split(",").map(Number);
  if (field.includes("-")) {
    const [start, end] = field.split("-").map(Number);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }
  return [Number(field)];
}

function shouldRunNow(cronExpression: string): boolean {
  const parts = cronExpression.split(" ");
  if (parts.length < 5) return false;
  const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
  const now = new Date();

  const minutes = parseCronField(minute!, 60);
  const hours = parseCronField(hour!, 24);
  const days = parseCronField(dayOfMonth!, 32);
  const months = parseCronField(month!, 13);
  const dows = parseCronField(dayOfWeek!, 7);

  return (
    minutes.includes(now.getMinutes()) &&
    hours.includes(now.getHours()) &&
    days.includes(now.getDate()) &&
    months.includes(now.getMonth() + 1) &&
    dows.includes(now.getDay())
  );
}

function getAIConfig() {
  return aiProviderConfigSchema.safeParse({
    provider: process.env.AI_PROVIDER ?? "ollama",
    apiKey: process.env.OPENAI_API_KEY ?? process.env.AZURE_OPENAI_API_KEY,
    model: process.env.AI_MODEL ?? "gpt-4o",
    baseUrl: process.env.OPENAI_BASE_URL ?? process.env.OLLAMA_BASE_URL,
    endpoint: process.env.AZURE_OPENAI_ENDPOINT,
    deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT,
    apiVersion: process.env.AZURE_OPENAI_API_VERSION,
  });
}

async function runScheduledAgent(db: DatabaseClient, job: typeof schema.scheduledJobs.$inferSelect) {
  const definition = getAgentDefinition(job.agentType as AgentType);
  if (!definition) return;

  const aiConfig = getAIConfig();
  if (!aiConfig.success) return;

  const provider = createAIProvider(aiConfig.data);
  const llm = provider.getChatModel();

  const agent = db
    .select()
    .from(schema.agents)
    .where(eq(schema.agents.type, job.agentType))
    .get();
  if (!agent) return;

  let agentInstance = db
    .select()
    .from(schema.agentInstances)
    .where(
      and(
        eq(schema.agentInstances.agentId, agent.id),
        eq(schema.agentInstances.workspaceId, job.workspaceId),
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
        workspaceId: job.workspaceId,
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

  // Find workspace owner for notifications
  const workspace = db
    .select()
    .from(schema.workspaces)
    .where(eq(schema.workspaces.id, job.workspaceId))
    .get();
  if (!workspace) return;

  const input = typeof job.input === "string" ? JSON.parse(job.input as string) : job.input;
  const message = (input as { message?: string })?.message ?? `Fuehre ${job.name} aus`;

  const taskId = generateId();
  db.insert(schema.tasks)
    .values({
      id: taskId,
      agentInstanceId: agentInstance.id,
      workspaceId: job.workspaceId,
      title: `[Geplant] ${job.name}`,
      description: message,
      status: "in_progress",
      priority: "medium",
      input: JSON.stringify({ message, scheduled: true, jobId: job.id }),
      startedAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  const runner = new AgentRunner(definition, {
    agentInstanceId: agentInstance.id,
    workspaceId: job.workspaceId,
    userId: workspace.ownerId,
    locale: "de",
    db,
    llm,
  });

  try {
    const result = await runner.invoke({
      taskId,
      messages: [{ role: "user", content: message }],
    });

    db.update(schema.tasks)
      .set({
        status: "completed",
        output: JSON.stringify(result),
        completedAt: nowTimestamp(),
        updatedAt: nowTimestamp(),
      })
      .where(eq(schema.tasks.id, taskId))
      .run();

    // Notify user
    const firstMsg = result.messages[0]?.content ?? "Aufgabe abgeschlossen";
    createNotification(db, {
      userId: workspace.ownerId,
      workspaceId: job.workspaceId,
      type: "agent_completed",
      title: `${definition.name}: ${job.name}`,
      message: firstMsg.slice(0, 200),
      agentType: job.agentType,
      metadata: { taskId, jobId: job.id },
    });

    writeAuditLog(db, workspace.ownerId, "scheduler.run", `job:${job.id}`, {
      agentType: job.agentType,
      taskId,
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unbekannter Fehler";
    db.update(schema.tasks)
      .set({ status: "failed", error: errorMsg, updatedAt: nowTimestamp() })
      .where(eq(schema.tasks.id, taskId))
      .run();

    createNotification(db, {
      userId: workspace.ownerId,
      workspaceId: job.workspaceId,
      type: "agent_error",
      title: `Fehler: ${definition.name}`,
      message: errorMsg.slice(0, 200),
      agentType: job.agentType,
    });
  }

  // Update job last/next run
  db.update(schema.scheduledJobs)
    .set({ lastRunAt: now, updatedAt: now })
    .where(eq(schema.scheduledJobs.id, job.id))
    .run();
}

function cleanExpiredMemories(db: DatabaseClient) {
  const now = nowTimestamp();
  const deleted = db
    .delete(schema.memories)
    .where(lt(schema.memories.expiresAt, now))
    .run();
  if (deleted.changes > 0) {
    console.log(`[Scheduler] ${deleted.changes} abgelaufene Erinnerungen geloescht`);
  }
}

export function startScheduler(db: DatabaseClient) {
  console.log("[Scheduler] Gestartet - prueft Jobs jede Minute");

  // Check scheduled jobs every minute
  const jobInterval = setInterval(async () => {
    const enabledJobs = db
      .select()
      .from(schema.scheduledJobs)
      .where(eq(schema.scheduledJobs.enabled, true))
      .all();

    for (const job of enabledJobs) {
      if (shouldRunNow(job.cronExpression)) {
        console.log(`[Scheduler] Fuehre Job aus: ${job.name} (${job.agentType})`);
        runScheduledAgent(db, job).catch((err) => {
          console.error(`[Scheduler] Fehler bei Job ${job.id}:`, err);
        });
      }
    }
  }, 60_000);

  // Clean expired memories every hour
  const cleanupInterval = setInterval(() => {
    cleanExpiredMemories(db);
  }, 60 * 60_000);

  return () => {
    clearInterval(jobInterval);
    clearInterval(cleanupInterval);
  };
}
