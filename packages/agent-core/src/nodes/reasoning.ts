import { SystemMessage } from "@langchain/core/messages";
import type { StructuredToolInterface } from "@langchain/core/tools";
import type { AgentContext, AgentDefinition } from "../types.js";
import type { AgentStateType } from "../state.js";
import { MemoryManager } from "../memory/manager.js";

export function createReasoningNode(
  ctx: AgentContext,
  definition: AgentDefinition,
  tools: StructuredToolInterface[],
) {
  return async (state: AgentStateType) => {
    const systemPrompt = definition.systemPrompt(ctx);
    const llmWithTools = ctx.llm.bindTools(tools);

    // Build context window: system prompt + relevant memories
    let contextBlock = "";
    try {
      const memoryManager = new MemoryManager(ctx.db);
      const memories = await memoryManager.getMemories(ctx.agentInstanceId);
      if (memories.length > 0) {
        const memoryLines = memories
          .slice(-20) // last 20 memories to stay within token budget
          .map((m) => `[${m.type}] ${m.key}: ${m.value}`)
          .join("\n");
        contextBlock = `\n\n--- Kontext (bisheriges Wissen) ---\n${memoryLines}\n--- Ende Kontext ---`;
      }
    } catch {
      // memories not critical — continue without
    }

    const messages = [new SystemMessage(systemPrompt + contextBlock), ...state.messages];
    const response = await llmWithTools.invoke(messages);

    return { messages: [response] };
  };
}
