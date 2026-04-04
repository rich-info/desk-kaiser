import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { AIProviderConfig } from "@desk-kaiser/config";

export interface AIProvider {
  readonly config: AIProviderConfig;
  getChatModel(): BaseChatModel;
}
