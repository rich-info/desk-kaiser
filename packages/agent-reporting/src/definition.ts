import type { AgentDefinition } from "@desk-kaiser/agent-core";
import { getSystemPrompt } from "./prompts.js";
import { getTools } from "./tools/index.js";

export const reportingDefinition: AgentDefinition = {
  type: "reporting",
  name: "Berichts-Assistent",
  description: "Erstellt Berichte, Zusammenfassungen und Analysen aus vorhandenen Daten",
  version: "0.1.0",
  systemPrompt: getSystemPrompt,
  tools: getTools,
};
