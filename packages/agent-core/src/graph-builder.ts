import { StateGraph, END } from "@langchain/langgraph";
import { AgentState } from "./state.js";
import type { AgentContext, AgentDefinition } from "./types.js";
import { createReasoningNode } from "./nodes/reasoning.js";
import { createToolNode } from "./nodes/tool-execution.js";
import { createFinalizeNode } from "./nodes/finalize.js";
import { shouldUseTool } from "./edges/should-use-tool.js";

export function buildAgentGraph(definition: AgentDefinition, ctx: AgentContext) {
  const tools = definition.tools(ctx);

  const graph = new StateGraph(AgentState)
    .addNode("reasoning", createReasoningNode(ctx, definition, tools))
    .addNode("tool_execution", createToolNode(tools))
    .addNode("finalize", createFinalizeNode(ctx))
    .addEdge("__start__", "reasoning")
    .addConditionalEdges("reasoning", shouldUseTool, {
      tool: "tool_execution",
      done: "finalize",
    })
    .addEdge("tool_execution", "reasoning")
    .addEdge("finalize", END);

  return graph.compile();
}
