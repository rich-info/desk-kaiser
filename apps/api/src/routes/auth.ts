import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { hashPassword, verifyPassword, createSession, revokeSession } from "@desk-kaiser/auth";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import { schema } from "@desk-kaiser/database";
import { eq } from "drizzle-orm";
import type { AppEnv } from "../types.js";

export const authRoutes = new Hono<AppEnv>()
  .post(
    "/register",
    zValidator(
      "json",
      z.object({
        email: z.string().email(),
        name: z.string().min(1),
        password: z.string().min(8),
      }),
    ),
    async (c) => {
      const { email, name, password } = c.req.valid("json");
      const db = c.get("db");
      const now = nowTimestamp();

      const existing = db.select().from(schema.users).where(eq(schema.users.email, email)).get();
      if (existing) {
        return c.json({ error: "E-Mail bereits registriert" }, 409);
      }

      const passwordHash = await hashPassword(password);
      const userId = generateId();

      db.insert(schema.users)
        .values({ id: userId, email, name, passwordHash, locale: "de", createdAt: now, updatedAt: now })
        .run();

      // Create a default workspace for the new user
      const workspaceId = generateId();
      db.insert(schema.workspaces)
        .values({
          id: workspaceId,
          name: "Mein Workspace",
          ownerId: userId,
          settings: JSON.stringify({ locale: "de", timezone: "Europe/Berlin", dataRetentionDays: 365 }),
          createdAt: now,
          updatedAt: now,
        })
        .run();

      const session = createSession(db, userId);
      return c.json({ user: { id: userId, email, name }, sessionId: session.id, workspaceId }, 201);
    },
  )
  .post(
    "/login",
    zValidator(
      "json",
      z.object({
        email: z.string().email(),
        password: z.string(),
      }),
    ),
    async (c) => {
      const { email, password } = c.req.valid("json");
      const db = c.get("db");

      const user = db.select().from(schema.users).where(eq(schema.users.email, email)).get();
      if (!user || !user.passwordHash) {
        return c.json({ error: "Ungueltige Anmeldedaten" }, 401);
      }

      const valid = await verifyPassword(user.passwordHash, password);
      if (!valid) {
        return c.json({ error: "Ungueltige Anmeldedaten" }, 401);
      }

      // Find user's workspace
      const workspace = db
        .select()
        .from(schema.workspaces)
        .where(eq(schema.workspaces.ownerId, user.id))
        .get();

      const session = createSession(db, user.id);
      return c.json({
        user: { id: user.id, email: user.email, name: user.name },
        sessionId: session.id,
        workspaceId: workspace?.id ?? null,
      });
    },
  )
  .post("/logout", async (c) => {
    const sessionId = c.req.header("Authorization")?.replace("Bearer ", "");
    const db = c.get("db");
    if (sessionId) revokeSession(db, sessionId);
    return c.json({ success: true });
  });
