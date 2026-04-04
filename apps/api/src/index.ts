import { serve } from "@hono/node-server";
import { loadConfig } from "@desk-kaiser/config";
import { createApp } from "./app.js";
import { getDb } from "./middleware/db.js";
import { startScheduler } from "./scheduler/index.js";

// Register agents
import "@desk-kaiser/agent-email";
import "@desk-kaiser/agent-planner";
import "@desk-kaiser/agent-reporting";

const config = loadConfig();
const app = createApp(config.database.path);

// Start the scheduler for proactive agent tasks
const db = getDb(config.database.path);
startScheduler(db);

serve({ fetch: app.fetch, port: config.port, hostname: config.host }, (info) => {
  console.log(`Desk Kaiser API laeuft auf http://${info.address}:${info.port}`);
});
