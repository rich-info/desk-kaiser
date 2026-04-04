import { tool, z } from "@desk-kaiser/agent-core";

export const analyzeProductivityTool = tool(
  async ({ period, metrics }) => {
    return JSON.stringify({
      period,
      metrics,
      analysis: "Produktivitaetsanalyse wird erstellt...",
      kpis: ["erledigte-aufgaben", "fokuszeit", "meetings"],
    });
  },
  {
    name: "analyze_productivity",
    description: "Analysiert Produktivitaetsmetriken / Analyzes productivity",
    schema: z.object({
      period: z.enum(["day", "week", "month"]).default("week"),
      metrics: z
        .array(z.string())
        .default(["tasks_completed", "focus_hours", "meeting_hours"])
        .describe("Zu analysierende Metriken"),
    }),
  },
);
