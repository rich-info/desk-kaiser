import { ChatOllama } from "@langchain/ollama";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { AIProvider } from "../types.js";
import type { AIProviderConfig } from "@desk-kaiser/config";

type OllamaConfig = Extract<AIProviderConfig, { provider: "ollama" }>;

export class OllamaProvider implements AIProvider {
  constructor(public readonly config: OllamaConfig) {}

  getChatModel(): BaseChatModel {
    return new ChatOllama({
      baseUrl: this.config.baseUrl,
      model: this.config.model,
    });
  }
}
