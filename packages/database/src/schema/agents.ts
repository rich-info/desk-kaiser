import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { workspaces } from "./workspaces.js";

export const agents = sqliteTable("agents", {
  id: text("id").primaryKey(),
  type: text("type", { enum: ["mail-kaiser", "desk-planner", "reporting"] }).notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  version: text("version").notNull().default("0.1.0"),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
});

export const agentInstances = sqliteTable("agent_instances", {
  id: text("id").primaryKey(),
  agentId: text("agent_id")
    .notNull()
    .references(() => agents.id),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id),
  status: text("status", {
    enum: ["idle", "running", "paused", "error", "completed"],
  })
    .notNull()
    .default("idle"),
  config: text("config", { mode: "json" }).notNull().default("{}"),
  lastRunAt: integer("last_run_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
