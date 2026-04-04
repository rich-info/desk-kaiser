import { tool, z } from "@desk-kaiser/agent-core";

export const listTasksTool = tool(
  async ({ status, priority }) => {
    return JSON.stringify({
      tasks: [],
      filters: { status, priority },
      message: "Aufgabenliste wird aus der Datenbank geladen",
    });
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
