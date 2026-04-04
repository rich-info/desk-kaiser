import { HumanMessage } from "@langchain/core/messages";
import type { AgentDefinition, AgentContext, AgentInput, AgentOutput, AgentEvent } from "./types.js";
import { buildAgentGraph } from "./graph-builder.js";

export class AgentRunner {
  constructor(
    private definition: AgentDefinition,
    private ctx: AgentContext,
  ) {}

  async invoke(input: AgentInput): Promise<AgentOutput> {
    const graph = buildAgentGraph(this.definition, this.ctx);
    const lastUserMessage = input.messages[input.messages.length - 1];

    const result = await graph.invoke({
      messages: [new HumanMessage(lastUserMessage?.content ?? "")],
      taskId: input.taskId,
      context: input.context ?? {},
    });

    const assistantMessages = result.messages
      .filter((m: { _getType: () => string }) => m._getType() === "ai")
      .map((m: { content: string }) => ({
        role: "assistant" as const,
        content: typeof m.content === "string" ? m.content : JSON.stringify(m.content),
      }));

    return {
      taskId: input.taskId,
      status: "completed",
      messages: assistantMessages,
    };
  }

  async *stream(input: AgentInput): AsyncIterable<AgentEvent> {
    const graph = buildAgentGraph(this.definition, this.ctx);
    const lastUserMessage = input.messages[input.messages.length - 1];

    const stream = await graph.stream({
      messages: [new HumanMessage(lastUserMessage?.content ?? "")],
      taskId: input.taskId,
      context: input.context ?? {},
    });

    for await (const event of stream) {
      yield {
        type: "message",
        data: event,
        timestamp: new Date(),
      };
    }
  }
}
