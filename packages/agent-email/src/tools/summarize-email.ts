import { tool, z } from "@desk-kaiser/agent-core";

export const summarizeEmailTool = tool(
  async ({ emailContent, maxLength }) => {
    return JSON.stringify({
      summary: `Zusammenfassung wird vom LLM generiert fuer: ${emailContent.substring(0, 50)}...`,
      originalLength: emailContent.length,
      maxLength,
    });
  },
  {
    name: "summarize_email",
    description: "Fasst eine E-Mail zusammen / Summarizes an email",
    schema: z.object({
      emailContent: z.string().describe("Der vollstaendige E-Mail-Inhalt"),
      maxLength: z.number().default(200).describe("Maximale Laenge der Zusammenfassung"),
    }),
  },
);
