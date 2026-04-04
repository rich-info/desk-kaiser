import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { users } from "./users.js";
import { workspaces } from "./workspaces.js";

export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id),
  type: text("type", {
    enum: ["agent_completed", "agent_error", "briefing", "reminder", "integration"],
  }).notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  agentType: text("agent_type"),
  read: integer("read", { mode: "boolean" }).notNull().default(false),
  metadata: text("metadata", { mode: "json" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
