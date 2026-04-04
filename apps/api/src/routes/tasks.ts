import { Hono } from "hono";
import { schema } from "@desk-kaiser/database";
import { eq, and } from "drizzle-orm";
import type { AppEnv } from "../types.js";

export const taskRoutes = new Hono<AppEnv>()
  .get("/", (c) => {
    const db = c.get("db");
    const workspaceId = c.get("workspaceId");
    const tasks = db
      .select()
      .from(schema.tasks)
      .where(eq(schema.tasks.workspaceId, workspaceId))
      .all();
    return c.json(tasks);
  })
  .get("/:id", (c) => {
    const db = c.get("db");
    const workspaceId = c.get("workspaceId");
    const task = db
      .select()
      .from(schema.tasks)
      .where(
        and(
          eq(schema.tasks.id, c.req.param("id")),
          eq(schema.tasks.workspaceId, workspaceId),
        ),
      )
      .get();
    if (!task) return c.json({ error: "Aufgabe nicht gefunden" }, 404);
    return c.json(task);
  });
