import { registerAgent } from "@desk-kaiser/agent-core";
import { mailKaiserDefinition } from "./definition.js";

registerAgent(mailKaiserDefinition);

export { mailKaiserDefinition };
