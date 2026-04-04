import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { agentInstances } from "./agents.js";
import { workspaces } from "./workspaces.js";

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  agentInstanceId: text("agent_instance_id")
    .notNull()
    .references(() => agentInstances.id),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status", {
    enum: ["pending", "in_progress", "completed", "failed", "cancelled"],
  })
    .notNull()
    .default("pending"),
  priority: text("priority", { enum: ["low", "medium", "high", "urgent"] })
    .notNull()
    .default("medium"),
  input: text("input", { mode: "json" }).notNull().default("{}"),
  output: text("output", { mode: "json" }),
  error: text("error"),
  startedAt: integer("started_at", { mode: "timestamp" }),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});
