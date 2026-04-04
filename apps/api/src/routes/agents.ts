import { Hono } from "hono";
import { getAllAgentDefinitions, getAgentDefinition } from "@desk-kaiser/agent-core";
import type { AppEnv } from "../types.js";

export const agentRoutes = new Hono<AppEnv>()
  .get("/", (c) => {
    const definitions = getAllAgentDefinitions();
    return c.json(
      definitions.map((d) => ({
        type: d.type,
        name: d.name,
        description: d.description,
        version: d.version,
      })),
    );
  })
  .get("/:type", (c) => {
    const type = c.req.param("type");
    const definition = getAgentDefinition(type as "mail-kaiser" | "desk-planner" | "reporting");
    if (!definition) {
      return c.json({ error: "Agent nicht gefunden" }, 404);
    }
    return c.json({
      type: definition.type,
      name: definition.name,
      description: definition.description,
      version: definition.version,
    });
  });
