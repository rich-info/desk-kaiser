import { tool, z } from "@desk-kaiser/agent-core";

export const draftEmailTool = tool(
  async ({ to, subject, body, tone }) => {
    return JSON.stringify({ to, subject, body, tone, status: "drafted" });
  },
  {
    name: "draft_email",
    description: "Erstellt einen E-Mail-Entwurf / Creates an email draft",
    schema: z.object({
      to: z.string().describe("Empfaenger / Recipient email"),
      subject: z.string().describe("Betreff / Subject"),
      body: z.string().describe("E-Mail-Inhalt / Email body"),
      tone: z.enum(["formal", "casual", "friendly"]).default("formal"),
    }),
  },
);
