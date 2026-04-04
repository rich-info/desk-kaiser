import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { schema } from "@desk-kaiser/database";
import { eq, and } from "drizzle-orm";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { AppEnv } from "../types.js";
import { writeAuditLog } from "../middleware/audit.js";

const createIntegrationSchema = z.object({
  type: z.enum(["outlook", "gmail", "calendar", "slack"]),
  config: z.record(z.unknown()),
});

export const integrationRoutes = new Hono<AppEnv>()
  .get("/", (c) => {
    const db = c.get("db");
    const workspaceId = c.get("workspaceId");
    const integrations = db
      .select()
      .from(schema.integrations)
      .where(eq(schema.integrations.workspaceId, workspaceId))
      .all();
    return c.json(integrations);
  })
  .post(
    "/",
    zValidator("json", createIntegrationSchema),
    (c) => {
      const db = c.get("db");
      const userId = c.get("userId");
      const workspaceId = c.get("workspaceId");
      const { type, config } = c.req.valid("json");
      const now = nowTimestamp();

      const id = generateId();
      db.insert(schema.integrations)
        .values({
          id,
          workspaceId,
          type,
          status: "pending",
          config: JSON.stringify(config),
          createdAt: now,
          updatedAt: now,
        })
        .run();

      writeAuditLog(db, userId, "integration.create", `integration:${type}`, { id });

      return c.json({ id, type, status: "pending" }, 201);
    },
  )
  .post("/:id/connect", async (c) => {
    const db = c.get("db");
    const userId = c.get("userId");
    const workspaceId = c.get("workspaceId");
    const id = c.req.param("id");

    const integration = db
      .select()
      .from(schema.integrations)
      .where(
        and(
          eq(schema.integrations.id, id),
          eq(schema.integrations.workspaceId, workspaceId),
        ),
      )
      .get();

    if (!integration) return c.json({ error: "Integration nicht gefunden" }, 404);

    // Attempt connection based on type
    try {
      // For now, mark as connected - real OAuth flows would go here
      db.update(schema.integrations)
        .set({ status: "connected", updatedAt: nowTimestamp() })
        .where(eq(schema.integrations.id, id))
        .run();

      writeAuditLog(db, userId, "integration.connect", `integration:${integration.type}`, { id });

      return c.json({ status: "connected" });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Verbindungsfehler";
      db.update(schema.integrations)
        .set({ status: "error", updatedAt: nowTimestamp() })
        .where(eq(schema.integrations.id, id))
        .run();
      return c.json({ error: errorMsg }, 500);
    }
  })
  .post("/:id/disconnect", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");
    const workspaceId = c.get("workspaceId");
    const id = c.req.param("id");

    const integration = db
      .select()
      .from(schema.integrations)
      .where(
        and(
          eq(schema.integrations.id, id),
          eq(schema.integrations.workspaceId, workspaceId),
        ),
      )
      .get();

    if (!integration) return c.json({ error: "Integration nicht gefunden" }, 404);

    db.update(schema.integrations)
      .set({ status: "disconnected", updatedAt: nowTimestamp() })
      .where(eq(schema.integrations.id, id))
      .run();

    writeAuditLog(db, userId, "integration.disconnect", `integration:${integration.type}`, { id });

    return c.json({ status: "disconnected" });
  })
  .delete("/:id", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");
    const workspaceId = c.get("workspaceId");
    const id = c.req.param("id");

    const integration = db
      .select()
      .from(schema.integrations)
      .where(
        and(
          eq(schema.integrations.id, id),
          eq(schema.integrations.workspaceId, workspaceId),
        ),
      )
      .get();

    if (!integration) return c.json({ error: "Integration nicht gefunden" }, 404);

    db.delete(schema.integrations).where(eq(schema.integrations.id, id)).run();
    writeAuditLog(db, userId, "integration.delete", `integration:${integration.type}`, { id });

    return c.json({ success: true });
  });
