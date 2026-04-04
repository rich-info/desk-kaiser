import { Annotation } from "@langchain/langgraph";
import type { BaseMessage } from "@langchain/core/messages";

export const AgentState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  taskId: Annotation<string>(),
  status: Annotation<string>({ default: () => "pending" }),
  context: Annotation<Record<string, unknown>>({ default: () => ({}) }),
  toolResults: Annotation<Record<string, unknown>[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
});

export type AgentStateType = typeof AgentState.State;
