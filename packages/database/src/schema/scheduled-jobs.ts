import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { workspaces } from "./workspaces.js";
import { agents } from "./agents.js";

export const scheduledJobs = sqliteTable("scheduled_jobs", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id),
  agentType: text("agent_type")
    .notNull()
    .references(() => agents.type),
  name: text("name").notNull(),
  cronExpression: text("cron_expression").notNull(),
  input: text("input", { mode: "json" }).notNull().default("{}"),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  lastRunAt: integer("last_run_at", { mode: "timestamp" }),
  nextRunAt: integer("next_run_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const consents = sqliteTable("consents", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id),
  integrationType: text("integration_type", {
    enum: ["outlook", "gmail", "calendar", "slack"],
  }).notNull(),
  agentType: text("agent_type").notNull(),
  granted: integer("granted", { mode: "boolean" }).notNull().default(false),
  grantedAt: integer("granted_at", { mode: "timestamp" }),
  revokedAt: integer("revoked_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
