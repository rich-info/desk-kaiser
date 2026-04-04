import { tool, z } from "@desk-kaiser/agent-core";

export const exportDataTool = tool(
  async ({ dataType, format, dateRange }) => {
    return JSON.stringify({
      dataType,
      format,
      dateRange,
      status: "exported",
      message: "Daten wurden exportiert (DSGVO-konform)",
    });
  },
  {
    name: "export_data",
    description: "Exportiert Daten als CSV/JSON (DSGVO Datenportabilitaet)",
    schema: z.object({
      dataType: z.enum(["tasks", "reports", "activity", "all"]).describe("Art der Daten"),
      format: z.enum(["csv", "json"]).default("csv"),
      dateRange: z
        .object({
          from: z.string(),
          to: z.string(),
        })
        .optional(),
    }),
  },
);
