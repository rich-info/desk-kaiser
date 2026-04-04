import type { AgentContext } from "@desk-kaiser/agent-core";
import { draftEmailTool } from "./draft-email.js";
import { summarizeEmailTool } from "./summarize-email.js";
import { categorizeEmailTool } from "./categorize-email.js";
import { suggestReplyTool } from "./suggest-reply.js";

export function getTools(_ctx: AgentContext) {
  return [draftEmailTool, summarizeEmailTool, categorizeEmailTool, suggestReplyTool];
}
