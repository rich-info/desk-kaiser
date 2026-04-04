import { registerAgent } from "@desk-kaiser/agent-core";
import { reportingDefinition } from "./definition.js";

registerAgent(reportingDefinition);

export { reportingDefinition };
