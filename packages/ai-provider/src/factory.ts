import type { AIProviderConfig } from "@desk-kaiser/config";
import type { AIProvider } from "./types.js";
import { OpenAIProvider } from "./providers/openai.js";
import { AzureOpenAIProvider } from "./providers/azure-openai.js";
import { OllamaProvider } from "./providers/ollama.js";

export function createAIProvider(config: AIProviderConfig): AIProvider {
  switch (config.provider) {
    case "openai":
      return new OpenAIProvider(config);
    case "azure-openai":
      return new AzureOpenAIProvider(config);
    case "ollama":
      return new OllamaProvider(config);
  }
}
