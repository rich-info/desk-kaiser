import { tool, z } from "@desk-kaiser/agent-core";

export const suggestReplyTool = tool(
  async ({ emailContent, tone }) => {
    return JSON.stringify({
      suggestions: [
        { tone, draft: `Antwortvorschlag wird generiert fuer: ${emailContent.substring(0, 30)}...` },
      ],
    });
  },
  {
    name: "suggest_reply",
    description: "Schlaegt Antworten auf eine E-Mail vor / Suggests email replies",
    schema: z.object({
      emailContent: z.string().describe("Originale E-Mail"),
      tone: z.enum(["formal", "casual", "friendly"]).default("formal"),
      context: z.string().optional().describe("Zusaetzlicher Kontext"),
    }),
  },
);
