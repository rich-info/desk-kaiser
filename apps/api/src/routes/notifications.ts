import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { schema } from "@desk-kaiser/database";
import { eq, and, desc } from "drizzle-orm";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { AppEnv } from "../types.js";

export const notificationRoutes = new Hono<AppEnv>()
  .get("/", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");

    const notifications = db
      .select()
      .from(schema.notifications)
      .where(eq(schema.notifications.userId, userId))
      .orderBy(desc(schema.notifications.createdAt))
      .limit(50)
      .all();

    return c.json(notifications);
  })
  .get("/unread-count", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");

    const unread = db
      .select()
      .from(schema.notifications)
      .where(and(eq(schema.notifications.userId, userId), eq(schema.notifications.read, false)))
      .all();

    return c.json({ count: unread.length });
  })
  .patch("/:id/read", (c) => {
    const db = c.get("db");
    const id = c.req.param("id");

    db.update(schema.notifications)
      .set({ read: true })
      .where(eq(schema.notifications.id, id))
      .run();

    return c.json({ success: true });
  })
  .post("/mark-all-read", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");

    db.update(schema.notifications)
      .set({ read: true })
      .where(and(eq(schema.notifications.userId, userId), eq(schema.notifications.read, false)))
      .run();

    return c.json({ success: true });
  })
  .get("/live", async (c) => {
    const userId = c.get("userId");
    const db = c.get("db");

    return streamSSE(c, async (stream) => {
      let lastCheck = new Date();

      // Keep connection alive, check for new notifications every 5 seconds
      const maxDuration = 5 * 60_000; // 5 minutes max
      const start = Date.now();

      while (Date.now() - start < maxDuration) {
        const newNotifications = db
          .select()
          .from(schema.notifications)
          .where(
            and(
              eq(schema.notifications.userId, userId),
              eq(schema.notifications.read, false),
            ),
          )
          .orderBy(desc(schema.notifications.createdAt))
          .limit(10)
          .all()
          .filter((n) => n.createdAt > lastCheck);

        for (const notification of newNotifications) {
          await stream.writeSSE({
            event: "notification",
            data: JSON.stringify(notification),
          });
        }

        lastCheck = nowTimestamp();
        await stream.writeSSE({ event: "ping", data: "" });

        // Wait 5 seconds before next check
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    });
  });

// Helper to create notifications from other parts of the app
export function createNotification(
  db: import("@desk-kaiser/database").DatabaseClient,
  params: {
    userId: string;
    workspaceId: string;
    type: "agent_completed" | "agent_error" | "briefing" | "reminder" | "integration";
    title: string;
    message: string;
    agentType?: string;
    metadata?: Record<string, unknown>;
  },
) {
  db.insert(schema.notifications)
    .values({
      id: generateId(),
      userId: params.userId,
      workspaceId: params.workspaceId,
      type: params.type,
      title: params.title,
      message: params.message,
      agentType: params.agentType ?? null,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      read: false,
      createdAt: nowTimestamp(),
    })
    .run();
}
