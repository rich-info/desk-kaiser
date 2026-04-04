import { registerAgent } from "@desk-kaiser/agent-core";
import { deskPlannerDefinition } from "./definition.js";

registerAgent(deskPlannerDefinition);

export { deskPlannerDefinition };
