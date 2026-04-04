import { Hono } from "hono";
import { schema } from "@desk-kaiser/database";
import { eq } from "drizzle-orm";
import type { AppEnv } from "../types.js";

export const workspaceRoutes = new Hono<AppEnv>()
  .get("/", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");
    const workspaces = db
      .select()
      .from(schema.workspaces)
      .where(eq(schema.workspaces.ownerId, userId))
      .all();
    return c.json(workspaces);
  })
  .get("/:id", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");
    const workspace = db
      .select()
      .from(schema.workspaces)
      .where(eq(schema.workspaces.id, c.req.param("id")))
      .get();
    if (!workspace || workspace.ownerId !== userId) {
      return c.json({ error: "Workspace nicht gefunden" }, 404);
    }
    return c.json(workspace);
  });
