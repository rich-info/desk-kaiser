import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { schema } from "@desk-kaiser/database";
import { hashPassword, createSession } from "@desk-kaiser/auth";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { AppEnv } from "../types.js";

const setupSchema = z.object({
  admin: z.object({
    email: z.string().email(),
    name: z.string().min(1),
    password: z.string().min(8),
  }),
  workspace: z.object({
    name: z.string().min(1),
    locale: z.enum(["de", "en"]).default("de"),
  }),
  aiProvider: z.object({
    provider: z.enum(["openai", "azure-openai", "ollama"]),
    note: z.string().optional(),
  }),
});

export const setupRoutes = new Hono<AppEnv>()
  .get("/status", (c) => {
    const db = c.get("db");
    const users = db.select().from(schema.users).limit(1).all();
    const isSetupComplete = users.length > 0;
    return c.json({ setupComplete: isSetupComplete });
  })
  .post(
    "/initialize",
    zValidator("json", setupSchema),
    async (c) => {
      const db = c.get("db");
      const { admin, workspace: ws } = c.req.valid("json");
      const now = nowTimestamp();

      // Check if already set up
      const existingUsers = db.select().from(schema.users).limit(1).all();
      if (existingUsers.length > 0) {
        return c.json({ error: "Setup bereits abgeschlossen" }, 400);
      }

      const passwordHash = await hashPassword(admin.password);
      const userId = generateId();
      const workspaceId = generateId();

      // Create admin user
      db.insert(schema.users)
        .values({
          id: userId,
          email: admin.email,
          name: admin.name,
          passwordHash,
          locale: ws.locale,
          createdAt: now,
          updatedAt: now,
        })
        .run();

      // Create workspace
      db.insert(schema.workspaces)
        .values({
          id: workspaceId,
          name: ws.name,
          ownerId: userId,
          settings: JSON.stringify({
            locale: ws.locale,
            timezone: "Europe/Berlin",
            dataRetentionDays: 365,
          }),
          createdAt: now,
          updatedAt: now,
        })
        .run();

      // Create default agents
      const defaultAgents = [
        {
          id: generateId(),
          type: "mail-kaiser" as const,
          name: "Mail Kaiser",
          description: "E-Mail-Assistent: Zusammenfassung, Antwortvorschlaege, Kategorisierung",
          version: "0.1.0",
          enabled: true,
        },
        {
          id: generateId(),
          type: "desk-planner" as const,
          name: "Termin Kaiser",
          description: "Tagesplanung, Aufgabenverwaltung und Kalenderoptimierung",
          version: "0.1.0",
          enabled: true,
        },
        {
          id: generateId(),
          type: "reporting" as const,
          name: "Bericht Kaiser",
          description: "Erstellt Berichte, Zusammenfassungen und Analysen",
          version: "0.1.0",
          enabled: true,
        },
      ];

      for (const agent of defaultAgents) {
        db.insert(schema.agents)
          .values(agent)
          .onConflictDoNothing()
          .run();
      }

      // Create default scheduled job: daily briefing at 8:00
      db.insert(schema.scheduledJobs)
        .values({
          id: generateId(),
          workspaceId,
          agentType: "desk-planner",
          name: "Taegliches Briefing",
          cronExpression: "0 8 * * 1-5", // Mon-Fri at 8:00
          input: JSON.stringify({ message: "Erstelle mein Tagesbriefing fuer heute." }),
          enabled: true,
          createdAt: now,
          updatedAt: now,
        })
        .run();

      const session = createSession(db, userId);
      return c.json({
        user: { id: userId, email: admin.email, name: admin.name },
        sessionId: session.id,
        workspaceId,
      }, 201);
    },
  );
