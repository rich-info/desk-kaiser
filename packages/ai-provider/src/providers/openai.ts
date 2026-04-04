import { ChatOpenAI } from "@langchain/openai";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { AIProvider } from "../types.js";
import type { AIProviderConfig } from "@desk-kaiser/config";

type OpenAIConfig = Extract<AIProviderConfig, { provider: "openai" }>;

export class OpenAIProvider implements AIProvider {
  constructor(public readonly config: OpenAIConfig) {}

  getChatModel(): BaseChatModel {
    return new ChatOpenAI({
      openAIApiKey: this.config.apiKey,
      modelName: this.config.model,
      configuration: this.config.baseUrl ? { baseURL: this.config.baseUrl } : undefined,
    });
  }
}
