import { AIMessage } from "@langchain/core/messages";
import type { AgentStateType } from "../state.js";

export function shouldUseTool(state: AgentStateType): "tool" | "done" {
  const lastMessage = state.messages[state.messages.length - 1];
  if (lastMessage instanceof AIMessage && lastMessage.tool_calls?.length) {
    return "tool";
  }
  return "done";
}
