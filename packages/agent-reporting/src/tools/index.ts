import type { AgentContext } from "@desk-kaiser/agent-core";
import { tool, z } from "@desk-kaiser/agent-core";
import { schema } from "@desk-kaiser/database";
import { eq, and, gte } from "drizzle-orm";

export function getTools(ctx: AgentContext) {
  const generateReportTool = tool(
    async ({ title, dateRange, sections }) => {
      const tasks = ctx.db
        .select()
        .from(schema.tasks)
        .where(eq(schema.tasks.workspaceId, ctx.workspaceId))
        .all();
      const completed = tasks.filter((t) => t.status === "completed").length;
      const pending = tasks.filter((t) => t.status === "pending").length;
      const inProgress = tasks.filter((t) => t.status === "in_progress").length;
      return JSON.stringify({
        title,
        dateRange,
        sections,
        data: { totalTasks: tasks.length, completed, pending, inProgress },
        format: "markdown",
      });
    },
    {
      name: "generate_report",
      description: "Erstellt einen Bericht / Generates a report",
      schema: z.object({
        title: z.string().describe("Berichtstitel"),
        dateRange: z.object({ from: z.string(), to: z.string() }).optional(),
        sections: z.array(z.string()).default(["zusammenfassung", "aufgaben", "metriken"]),
      }),
    },
  );

  const summarizeWeekTool = tool(
    async ({ weekOf }) => {
      const startOfWeek = weekOf ? new Date(weekOf) : new Date();
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1);
      const tasks = ctx.db
        .select()
        .from(schema.tasks)
        .where(
          and(
            eq(schema.tasks.workspaceId, ctx.workspaceId),
            gte(schema.tasks.createdAt, startOfWeek),
          ),
        )
        .all();
      const completed = tasks.filter((t) => t.status === "completed").length;
      return JSON.stringify({
        weekOf: startOfWeek.toISOString().split("T")[0],
        tasksCreated: tasks.length,
        tasksCompleted: completed,
        completionRate: tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0,
      });
    },
    {
      name: "summarize_week",
      description: "Erstellt eine Wochenzusammenfassung / Weekly summary",
      schema: z.object({
        weekOf: z.string().optional().describe("Datum der Woche (ISO 8601)"),
      }),
    },
  );

  const exportDataTool = tool(
    async ({ dataType, format }) => {
      let data: unknown[];
      if (dataType === "tasks" || dataType === "all") {
        data = ctx.db
          .select()
          .from(schema.tasks)
          .where(eq(schema.tasks.workspaceId, ctx.workspaceId))
          .all();
      } else {
        data = [];
      }
      if (format === "csv") {
        const header = data.length > 0 ? Object.keys(data[0] as Record<string, unknown>).join(",") : "";
        const rows = data.map((r) => Object.values(r as Record<string, unknown>).join(","));
        return JSON.stringify({ format: "csv", content: [header, ...rows].join("\n"), rowCount: data.length });
      }
      return JSON.stringify({ format: "json", content: data, rowCount: data.length });
    },
    {
      name: "export_data",
      description: "Exportiert Daten als CSV/JSON (DSGVO Datenportabilitaet)",
      schema: z.object({
        dataType: z.enum(["tasks", "reports", "activity", "all"]),
        format: z.enum(["csv", "json"]).default("csv"),
      }),
    },
  );

  const analyzeProductivityTool = tool(
    async ({ period }) => {
      const now = new Date();
      const startDate = new Date();
      if (period === "day") startDate.setDate(now.getDate() - 1);
      else if (period === "week") startDate.setDate(now.getDate() - 7);
      else startDate.setMonth(now.getMonth() - 1);

      const tasks = ctx.db
        .select()
        .from(schema.tasks)
        .where(
          and(
            eq(schema.tasks.workspaceId, ctx.workspaceId),
            gte(schema.tasks.createdAt, startDate),
          ),
        )
        .all();
      const completed = tasks.filter((t) => t.status === "completed").length;
      const failed = tasks.filter((t) => t.status === "failed").length;
      return JSON.stringify({
        period,
        tasksCreated: tasks.length,
        tasksCompleted: completed,
        tasksFailed: failed,
        completionRate: tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0,
      });
    },
    {
      name: "analyze_productivity",
      description: "Analysiert Produktivitaetsmetriken / Analyzes productivity",
      schema: z.object({
        period: z.enum(["day", "week", "month"]).default("week"),
      }),
    },
  );

  return [generateReportTool, summarizeWeekTool, exportDataTool, analyzeProductivityTool];
}
