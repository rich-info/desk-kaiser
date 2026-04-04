import { z } from "zod";

const openaiConfigSchema = z.object({
  provider: z.literal("openai"),
  apiKey: z.string(),
  model: z.string().default("gpt-4o"),
  baseUrl: z.string().optional(),
});

const azureConfigSchema = z.object({
  provider: z.literal("azure-openai"),
  apiKey: z.string(),
  endpoint: z.string(),
  deploymentName: z.string(),
  apiVersion: z.string().default("2024-08-01-preview"),
});

const ollamaConfigSchema = z.object({
  provider: z.literal("ollama"),
  baseUrl: z.string().default("http://localhost:11434"),
  model: z.string().default("llama3.1"),
});

export const aiProviderConfigSchema = z.discriminatedUnion("provider", [
  openaiConfigSchema,
  azureConfigSchema,
  ollamaConfigSchema,
]);

export type AIProviderConfig = z.infer<typeof aiProviderConfigSchema>;
