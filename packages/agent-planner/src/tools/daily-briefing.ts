import { tool, z } from "@desk-kaiser/agent-core";

export const dailyBriefingTool = tool(
  async ({ date, includeWeather }) => {
    return JSON.stringify({
      date,
      includeWeather,
      briefing: "Tagesbriefing wird generiert...",
      sections: ["termine", "aufgaben", "prioritaeten", "fokuszeiten"],
    });
  },
  {
    name: "daily_briefing",
    description: "Erstellt ein Tagesbriefing / Generates a daily briefing",
    schema: z.object({
      date: z.string().optional().describe("Datum (ISO 8601), Standard: heute"),
      includeWeather: z.boolean().default(false),
    }),
  },
);
