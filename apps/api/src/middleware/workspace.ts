import type { MiddlewareHandler } from "hono";
import { schema } from "@desk-kaiser/database";
import { eq } from "drizzle-orm";

export const workspaceMiddleware: MiddlewareHandler = async (c, next) => {
  const db = c.get("db");
  const userId = c.get("userId");

  // Check for workspace ID in header first
  const headerWorkspaceId = c.req.header("X-Workspace-Id");
  if (headerWorkspaceId) {
    const workspace = db
      .select()
      .from(schema.workspaces)
      .where(eq(schema.workspaces.id, headerWorkspaceId))
      .get();
    if (workspace && workspace.ownerId === userId) {
      c.set("workspaceId", workspace.id);
      await next();
      return;
    }
  }

  // Fall back to first workspace owned by user
  const workspace = db
    .select()
    .from(schema.workspaces)
    .where(eq(schema.workspaces.ownerId, userId))
    .get();

  if (!workspace) {
    return c.json({ error: "Kein Workspace gefunden" }, 404);
  }

  c.set("workspaceId", workspace.id);
  await next();
};
