import { eq, lt } from "drizzle-orm";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { DatabaseClient } from "@desk-kaiser/database";
import { schema } from "@desk-kaiser/database";
import type { Session } from "./types.js";

const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function createSession(db: DatabaseClient, userId: string): Session {
  const now = nowTimestamp();
  const session: Session = {
    id: generateId(),
    userId,
    expiresAt: new Date(now.getTime() + SESSION_DURATION_MS),
    createdAt: now,
  };
  db.insert(schema.sessions)
    .values({
      id: session.id,
      userId: session.userId,
      expiresAt: session.expiresAt,
      createdAt: session.createdAt,
    })
    .run();
  return session;
}

export function validateSession(db: DatabaseClient, sessionId: string): Session | null {
  const row = db
    .select()
    .from(schema.sessions)
    .where(eq(schema.sessions.id, sessionId))
    .get();
  if (!row) return null;
  if (row.expiresAt < new Date()) {
    db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId)).run();
    return null;
  }
  return {
    id: row.id,
    userId: row.userId,
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
  };
}

export function revokeSession(db: DatabaseClient, sessionId: string): void {
  db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId)).run();
}

export function cleanExpiredSessions(db: DatabaseClient): void {
  const now = nowTimestamp();
  db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, now)).run();
}
