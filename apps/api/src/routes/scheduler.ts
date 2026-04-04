import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { schema } from "@desk-kaiser/database";
import { eq, and } from "drizzle-orm";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { AppEnv } from "../types.js";

const createJobSchema = z.object({
  agentType: z.enum(["mail-kaiser", "desk-planner", "reporting"]),
  name: z.string().min(1),
  cronExpression: z.string().min(5),
  input: z.record(z.unknown()).optional(),
  enabled: z.boolean().optional(),
});

export const schedulerRoutes = new Hono<AppEnv>()
  .get("/", (c) => {
    const db = c.get("db");
    const workspaceId = c.get("workspaceId");

    const jobs = db
      .select()
      .from(schema.scheduledJobs)
      .where(eq(schema.scheduledJobs.workspaceId, workspaceId))
      .all();

    return c.json(jobs);
  })
  .post(
    "/",
    zValidator("json", createJobSchema),
    (c) => {
      const db = c.get("db");
      const workspaceId = c.get("workspaceId");
      const data = c.req.valid("json");
      const now = nowTimestamp();

      const id = generateId();
      db.insert(schema.scheduledJobs)
        .values({
          id,
          workspaceId,
          agentType: data.agentType,
          name: data.name,
          cronExpression: data.cronExpression,
          input: data.input ? JSON.stringify(data.input) : "{}",
          enabled: data.enabled ?? true,
          createdAt: now,
          updatedAt: now,
        })
        .run();

      return c.json({ id, ...data }, 201);
    },
  )
  .patch(
    "/:id",
    zValidator(
      "json",
      z.object({
        enabled: z.boolean().optional(),
        cronExpression: z.string().optional(),
        input: z.record(z.unknown()).optional(),
        name: z.string().optional(),
      }),
    ),
    (c) => {
      const db = c.get("db");
      const id = c.req.param("id");
      const workspaceId = c.get("workspaceId");
      const updates = c.req.valid("json");

      const job = db
        .select()
        .from(schema.scheduledJobs)
        .where(and(eq(schema.scheduledJobs.id, id), eq(schema.scheduledJobs.workspaceId, workspaceId)))
        .get();

      if (!job) return c.json({ error: "Job nicht gefunden" }, 404);

      const updateData: Record<string, unknown> = { updatedAt: nowTimestamp() };
      if (updates.enabled !== undefined) updateData.enabled = updates.enabled;
      if (updates.cronExpression) updateData.cronExpression = updates.cronExpression;
      if (updates.name) updateData.name = updates.name;
      if (updates.input) updateData.input = JSON.stringify(updates.input);

      db.update(schema.scheduledJobs)
        .set(updateData)
        .where(eq(schema.scheduledJobs.id, id))
        .run();

      return c.json({ success: true });
    },
  )
  .delete("/:id", (c) => {
    const db = c.get("db");
    const id = c.req.param("id");
    const workspaceId = c.get("workspaceId");

    const job = db
      .select()
      .from(schema.scheduledJobs)
      .where(and(eq(schema.scheduledJobs.id, id), eq(schema.scheduledJobs.workspaceId, workspaceId)))
      .get();

    if (!job) return c.json({ error: "Job nicht gefunden" }, 404);

    db.delete(schema.scheduledJobs).where(eq(schema.scheduledJobs.id, id)).run();
    return c.json({ success: true });
  });
