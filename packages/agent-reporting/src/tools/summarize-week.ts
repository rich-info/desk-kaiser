import { tool, z } from "@desk-kaiser/agent-core";

export const summarizeWeekTool = tool(
  async ({ weekOf, includeMetrics }) => {
    return JSON.stringify({
      weekOf,
      includeMetrics,
      summary: "Wochenzusammenfassung wird erstellt...",
      sections: ["erledigte-aufgaben", "offene-aufgaben", "highlights"],
    });
  },
  {
    name: "summarize_week",
    description: "Erstellt eine Wochenzusammenfassung / Weekly summary",
    schema: z.object({
      weekOf: z.string().optional().describe("Datum der Woche (ISO 8601), Standard: aktuelle Woche"),
      includeMetrics: z.boolean().default(true),
    }),
  },
);
