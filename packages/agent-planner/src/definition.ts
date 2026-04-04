import type { AgentDefinition } from "@desk-kaiser/agent-core";
import { getSystemPrompt } from "./prompts.js";
import { getTools } from "./tools/index.js";

export const deskPlannerDefinition: AgentDefinition = {
  type: "desk-planner",
  name: "Desk Planner",
  description: "Tagesplanung, Aufgabenverwaltung und Kalenderoptimierung",
  version: "0.1.0",
  systemPrompt: getSystemPrompt,
  tools: getTools,
};
