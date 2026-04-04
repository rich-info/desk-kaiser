import type { AgentDefinition } from "@desk-kaiser/agent-core";
import { getSystemPrompt } from "./prompts.js";
import { getTools } from "./tools/index.js";

export const mailKaiserDefinition: AgentDefinition = {
  type: "mail-kaiser",
  name: "Mail Kaiser",
  description: "E-Mail-Assistent: Entwurf, Zusammenfassung, Kategorisierung und Antwortvorschlaege",
  version: "0.1.0",
  systemPrompt: getSystemPrompt,
  tools: getTools,
};
