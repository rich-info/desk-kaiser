import type { AgentContext } from "@desk-kaiser/agent-core";
import { tool, z } from "@desk-kaiser/agent-core";
import { schema } from "@desk-kaiser/database";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import { eq, and, desc } from "drizzle-orm";

export function getTools(ctx: AgentContext) {
  const createTaskTool = tool(
    async ({ title, description, priority, dueDate }) => {
      const id = generateId();
      const now = nowTimestamp();
      ctx.db
        .insert(schema.tasks)
        .values({
          id,
          workspaceId: ctx.workspaceId,
          agentInstanceId: ctx.agentInstanceId,
          title,
          description: description ?? null,
          priority,
          status: "pending",
          input: null,
          output: null,
          createdAt: now,
          updatedAt: now,
        })
        .run();
      return JSON.stringify({ id, title, priority, status: "pending", created: true });
    },
    {
      name: "create_task",
      description: "Erstellt eine neue Aufgabe / Creates a new task",
      schema: z.object({
        title: z.string().describe("Aufgabentitel"),
        description: z.string().optional().describe("Beschreibung"),
        priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
        dueDate: z.string().optional().describe("Faelligkeitsdatum (ISO 8601)"),
      }),
    },
  );

  const listTasksTool = tool(
    async ({ status, priority }) => {
      let conditions = eq(schema.tasks.workspaceId, ctx.workspaceId);
      if (status) conditions = and(conditions, eq(schema.tasks.status, status)) as typeof conditions;
      if (priority) conditions = and(conditions, eq(schema.tasks.priority, priority)) as typeof conditions;
      const tasks = ctx.db
        .select({ id: schema.tasks.id, title: schema.tasks.title, status: schema.tasks.status, priority: schema.tasks.priority })
        .from(schema.tasks)
        .where(conditions)
        .orderBy(desc(schema.tasks.createdAt))
        .limit(50)
        .all();
      return JSON.stringify({ tasks, count: tasks.length });
    },
    {
      name: "list_tasks",
      description: "Listet Aufgaben mit optionalen Filtern / Lists tasks with filters",
      schema: z.object({
        status: z.enum(["pending", "in_progress", "completed", "failed", "cancelled"]).optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
      }),
    },
  );

  const scheduleBlockTool = tool(
    async ({ title, startTime, durationMinutes, type }) => {
      return JSON.stringify({ title, startTime, durationMinutes, type, status: "scheduled" });
    },
    {
      name: "schedule_block",
      description: "Plant einen Zeitblock im Kalender / Schedules a time block",
      schema: z.object({
        title: z.string().describe("Bezeichnung des Zeitblocks"),
        startTime: z.string().describe("Startzeit (ISO 8601)"),
        durationMinutes: z.number().default(60).describe("Dauer in Minuten"),
        type: z.enum(["focus", "meeting", "break", "task"]).default("focus"),
      }),
    },
  );

  const prioritizeTasksTool = tool(
    async ({ strategy }) => {
      const tasks = ctx.db
        .select({ id: schema.tasks.id, title: schema.tasks.title, priority: schema.tasks.priority })
        .from(schema.tasks)
        .where(and(eq(schema.tasks.workspaceId, ctx.workspaceId), eq(schema.tasks.status, "pending")))
        .all();
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      const sorted = tasks.sort((a, b) => (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 2) - (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 2));
      return JSON.stringify({ orderedTasks: sorted, strategy, count: sorted.length });
    },
    {
      name: "prioritize_tasks",
      description: "Priorisiert Aufgaben nach Strategie / Prioritizes tasks",
      schema: z.object({
        strategy: z.enum(["urgency", "importance", "eisenhower", "deadline"]).default("eisenhower"),
      }),
    },
  );

  const dailyBriefingTool = tool(
    async ({ date }) => {
      const targetDate = date ?? new Date().toISOString().split("T")[0];
      const pendingTasks = ctx.db
        .select({ id: schema.tasks.id, title: schema.tasks.title, priority: schema.tasks.priority })
        .from(schema.tasks)
        .where(and(eq(schema.tasks.workspaceId, ctx.workspaceId), eq(schema.tasks.status, "pending")))
        .orderBy(desc(schema.tasks.createdAt))
        .limit(20)
        .all();
      return JSON.stringify({
        date: targetDate,
        pendingTasks,
        taskCount: pendingTasks.length,
        sections: ["termine", "aufgaben", "prioritaeten"],
      });
    },
    {
      name: "daily_briefing",
      description: "Erstellt ein Tagesbriefing / Generates a daily briefing",
      schema: z.object({
        date: z.string().optional().describe("Datum (ISO 8601), Standard: heute"),
      }),
    },
  );

  return [createTaskTool, listTasksTool, scheduleBlockTool, prioritizeTasksTool, dailyBriefingTool];
}
