import { tool, z } from "@desk-kaiser/agent-core";

export const categorizeEmailTool = tool(
  async ({ emailContent, sender }) => {
    return JSON.stringify({
      category: "action-required",
      confidence: 0.85,
      sender,
      contentPreview: emailContent.substring(0, 100),
    });
  },
  {
    name: "categorize_email",
    description: "Kategorisiert eine E-Mail / Categorizes an email",
    schema: z.object({
      emailContent: z.string().describe("E-Mail-Inhalt"),
      sender: z.string().describe("Absender"),
      subject: z.string().describe("Betreff").optional(),
    }),
  },
);
