import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { workspaces } from "./workspaces.js";

export const integrations = sqliteTable("integrations", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id),
  type: text("type", { enum: ["outlook", "gmail", "calendar", "slack"] }).notNull(),
  status: text("status", { enum: ["connected", "disconnected", "error", "pending"] })
    .notNull()
    .default("pending"),
  config: text("config", { mode: "json" }).notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});
