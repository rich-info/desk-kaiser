import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { schema } from "@desk-kaiser/database";
import { eq, and } from "drizzle-orm";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { AppEnv } from "../types.js";
import { writeAuditLog } from "../middleware/audit.js";

const consentSchema = z.object({
  integrationType: z.enum(["outlook", "gmail", "calendar", "slack"]),
  agentType: z.enum(["mail-kaiser", "desk-planner", "reporting"]),
  granted: z.boolean(),
});

export const consentRoutes = new Hono<AppEnv>()
  .get("/", (c) => {
    const db = c.get("db");
    const userId = c.get("userId");
    const workspaceId = c.get("workspaceId");

    const consents = db
      .select()
      .from(schema.consents)
      .where(
        and(
          eq(schema.consents.userId, userId),
          eq(schema.consents.workspaceId, workspaceId),
        ),
      )
      .all();

    return c.json(consents);
  })
  .post(
    "/",
    zValidator("json", consentSchema),
    (c) => {
      const db = c.get("db");
      const userId = c.get("userId");
      const workspaceId = c.get("workspaceId");
      const { integrationType, agentType, granted } = c.req.valid("json");
      const now = nowTimestamp();

      // Check for existing consent
      const existing = db
        .select()
        .from(schema.consents)
        .where(
          and(
            eq(schema.consents.userId, userId),
            eq(schema.consents.workspaceId, workspaceId),
            eq(schema.consents.integrationType, integrationType),
            eq(schema.consents.agentType, agentType),
          ),
        )
        .get();

      if (existing) {
        db.update(schema.consents)
          .set({
            granted,
            grantedAt: granted ? now : null,
            revokedAt: !granted ? now : null,
          })
          .where(eq(schema.consents.id, existing.id))
          .run();
      } else {
        db.insert(schema.consents)
          .values({
            id: generateId(),
            userId,
            workspaceId,
            integrationType,
            agentType,
            granted,
            grantedAt: granted ? now : null,
            createdAt: now,
          })
          .run();
      }

      writeAuditLog(db, userId, granted ? "consent.granted" : "consent.revoked", "consent", {
        integrationType,
        agentType,
      });

      return c.json({ success: true });
    },
  );
