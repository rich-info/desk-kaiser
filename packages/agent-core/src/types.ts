import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { StructuredToolInterface } from "@langchain/core/tools";
import type { DatabaseClient } from "@desk-kaiser/database";
import type { AgentType, TaskStatus } from "@desk-kaiser/shared";

export interface AgentContext {
  agentInstanceId: string;
  workspaceId: string;
  userId: string;
  locale: "de" | "en";
  db: DatabaseClient;
  llm: BaseChatModel;
}

export interface AgentDefinition {
  type: AgentType;
  name: string;
  description: string;
  version: string;
  systemPrompt: (ctx: AgentContext) => string;
  tools: (ctx: AgentContext) => StructuredToolInterface[];
}

export interface AgentInput {
  taskId: string;
  messages: Array<{ role: "user" | "assistant" | "system"; content: string }>;
  context?: Record<string, unknown>;
}

export interface AgentOutput {
  taskId: string;
  status: TaskStatus;
  messages: Array<{ role: "assistant"; content: string }>;
  artifacts?: Record<string, unknown>;
}

export interface AgentEvent {
  type: "message" | "tool_call" | "tool_result" | "status_change" | "error";
  data: unknown;
  timestamp: Date;
}
