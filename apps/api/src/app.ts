import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { healthRoutes } from "./routes/health.js";
import { authRoutes } from "./routes/auth.js";
import { agentRoutes } from "./routes/agents.js";
import { agentInvokeRoutes } from "./routes/agent-invoke.js";
import { taskRoutes } from "./routes/tasks.js";
import { workspaceRoutes } from "./routes/workspaces.js";
import { integrationRoutes } from "./routes/integrations.js";
import { notificationRoutes } from "./routes/notifications.js";
import { schedulerRoutes } from "./routes/scheduler.js";
import { consentRoutes } from "./routes/consents.js";
import { setupRoutes } from "./routes/setup.js";
import { errorHandler } from "./middleware/error-handler.js";
import { createDbMiddleware } from "./middleware/db.js";
import { authMiddleware } from "./middleware/auth.js";
import { auditMiddleware } from "./middleware/audit.js";
import { createRateLimiter } from "./middleware/rate-limit.js";
import { workspaceMiddleware } from "./middleware/workspace.js";
import type { AppEnv } from "./types.js";

export function createApp(dbPath: string) {
  const app = new Hono<AppEnv>();

  // Global middleware
  app.use("*", logger());

  const corsOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map((s) => s.trim())
    : ["http://localhost:5173", "http://localhost:1420", "tauri://localhost"];

  app.use(
    "*",
    cors({
      origin: corsOrigins,
      credentials: true,
    }),
  );
  app.use("*", errorHandler);
  app.use("*", createDbMiddleware(dbPath));

  // Public routes (no auth required)
  app.route("/api/health", healthRoutes);
  app.route("/api/setup", setupRoutes);

  // Rate-limited auth routes
  app.use("/api/auth/*", createRateLimiter(20, 60_000));
  app.route("/api/auth", authRoutes);

  // Protected routes (auth required)
  app.use("/api/workspaces/*", authMiddleware);
  app.use("/api/agents/*", authMiddleware, workspaceMiddleware, auditMiddleware);
  app.use("/api/tasks/*", authMiddleware, workspaceMiddleware);
  app.use("/api/integrations/*", authMiddleware, workspaceMiddleware);
  app.use("/api/notifications/*", authMiddleware);
  app.use("/api/scheduler/*", authMiddleware, workspaceMiddleware);
  app.use("/api/consents/*", authMiddleware, workspaceMiddleware);

  app.route("/api/workspaces", workspaceRoutes);
  app.route("/api/agents", agentRoutes);
  app.route("/api/agents", agentInvokeRoutes);
  app.route("/api/tasks", taskRoutes);
  app.route("/api/integrations", integrationRoutes);
  app.route("/api/notifications", notificationRoutes);
  app.route("/api/scheduler", schedulerRoutes);
  app.route("/api/consents", consentRoutes);

  return app;
}
