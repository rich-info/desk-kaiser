import { ToolNode } from "@langchain/langgraph/prebuilt";
import type { StructuredToolInterface } from "@langchain/core/tools";

export function createToolNode(tools: StructuredToolInterface[]) {
  return new ToolNode(tools);
}
