import type { MiddlewareHandler } from "hono";
import { validateSession } from "@desk-kaiser/auth";

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const sessionId = c.req.header("Authorization")?.replace("Bearer ", "");
  if (!sessionId) {
    return c.json({ error: "Nicht authentifiziert" }, 401);
  }

  const db = c.get("db");
  const session = validateSession(db, sessionId);
  if (!session) {
    return c.json({ error: "Sitzung abgelaufen" }, 401);
  }

  c.set("userId", session.userId);
  await next();
};
