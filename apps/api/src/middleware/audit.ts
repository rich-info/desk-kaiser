import type { MiddlewareHandler } from "hono";
import type { DatabaseClient } from "@desk-kaiser/database";
import { schema } from "@desk-kaiser/database";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";

export function writeAuditLog(
  db: DatabaseClient,
  userId: string | null,
  action: string,
  resource: string,
  details?: Record<string, unknown>,
  ipAddress?: string,
) {
  db.insert(schema.auditLog)
    .values({
      id: generateId(),
      userId,
      action,
      resource,
      details: details ? JSON.stringify(details) : null,
      ipAddress: ipAddress ?? null,
      createdAt: nowTimestamp(),
    })
    .run();
}

export const auditMiddleware: MiddlewareHandler = async (c, next) => {
  await next();

  // Log write operations (POST, PUT, PATCH, DELETE)
  const method = c.req.method;
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const db = c.get("db");
    const userId = c.get("userId") ?? null;
    const path = c.req.path;
    const ip = c.req.header("x-forwarded-for") ?? c.req.header("x-real-ip") ?? "unknown";

    writeAuditLog(db, userId, `${method} ${path}`, path, { status: c.res.status }, ip);
  }
};
