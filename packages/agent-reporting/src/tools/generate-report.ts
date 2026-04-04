import { tool, z } from "@desk-kaiser/agent-core";

export const generateReportTool = tool(
  async ({ title, dateRange, sections }) => {
    return JSON.stringify({
      title,
      dateRange,
      sections,
      content: "Bericht wird generiert...",
      format: "markdown",
    });
  },
  {
    name: "generate_report",
    description: "Erstellt einen Bericht / Generates a report",
    schema: z.object({
      title: z.string().describe("Berichtstitel"),
      dateRange: z
        .object({
          from: z.string().describe("Startdatum (ISO 8601)"),
          to: z.string().describe("Enddatum (ISO 8601)"),
        })
        .optional(),
      sections: z
        .array(z.string())
        .default(["zusammenfassung", "aufgaben", "metriken"])
        .describe("Berichts-Abschnitte"),
    }),
  },
);
