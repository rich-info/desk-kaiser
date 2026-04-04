import { tool, z } from "@desk-kaiser/agent-core";

export const createTaskTool = tool(
  async ({ title, description, priority, dueDate }) => {
    return JSON.stringify({ title, description, priority, dueDate, status: "created" });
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
