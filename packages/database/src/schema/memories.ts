import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { agentInstances } from "./agents.js";

export const memories = sqliteTable("memories", {
  id: text("id").primaryKey(),
  agentInstanceId: text("agent_instance_id")
    .notNull()
    .references(() => agentInstances.id),
  type: text("type", { enum: ["conversation", "fact", "preference", "context"] }).notNull(),
  key: text("key").notNull(),
  value: text("value").notNull(),
  metadata: text("metadata", { mode: "json" }),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
