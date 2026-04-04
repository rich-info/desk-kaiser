import { AzureChatOpenAI } from "@langchain/openai";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { AIProvider } from "../types.js";
import type { AIProviderConfig } from "@desk-kaiser/config";

type AzureConfig = Extract<AIProviderConfig, { provider: "azure-openai" }>;

export class AzureOpenAIProvider implements AIProvider {
  constructor(public readonly config: AzureConfig) {}

  getChatModel(): BaseChatModel {
    return new AzureChatOpenAI({
      azureOpenAIApiKey: this.config.apiKey,
      azureOpenAIApiInstanceName: this.config.endpoint,
      azureOpenAIApiDeploymentName: this.config.deploymentName,
      azureOpenAIApiVersion: this.config.apiVersion,
    });
  }
}
