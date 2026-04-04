import type { AgentType } from "@desk-kaiser/shared";
import type { AgentDefinition } from "./types.js";

const registry = new Map<AgentType, AgentDefinition>();

export function registerAgent(definition: AgentDefinition) {
  registry.set(definition.type, definition);
}

export function getAgentDefinition(type: AgentType): AgentDefinition | undefined {
  return registry.get(type);
}

export function getAllAgentDefinitions(): AgentDefinition[] {
  return Array.from(registry.values());
}
