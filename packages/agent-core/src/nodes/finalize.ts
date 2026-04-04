import type { AgentContext } from "../types.js";
import type { AgentStateType } from "../state.js";

export function createFinalizeNode(_ctx: AgentContext) {
  return async (state: AgentStateType) => {
    return { status: "completed", ...state };
  };
}
