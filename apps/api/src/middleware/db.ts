import type { MiddlewareHandler } from "hono";
import { createDatabase, type DatabaseClient } from "@desk-kaiser/database";

let db: DatabaseClient | null = null;

export function getDb(path: string): DatabaseClient {
  if (!db) {
    db = createDatabase(path);
  }
  return db;
}

export function createDbMiddleware(path: string): MiddlewareHandler {
  return async (c, next) => {
    c.set("db", getDb(path));
    await next();
  };
}
