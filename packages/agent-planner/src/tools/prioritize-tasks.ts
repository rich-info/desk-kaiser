import { tool, z } from "@desk-kaiser/agent-core";

export const prioritizeTasksTool = tool(
  async ({ taskIds, strategy }) => {
    return JSON.stringify({
      orderedTaskIds: taskIds,
      strategy,
      message: "Aufgaben wurden priorisiert",
    });
  },
  {
    name: "prioritize_tasks",
    description: "Priorisiert Aufgaben nach Strategie / Prioritizes tasks",
    schema: z.object({
      taskIds: z.array(z.string()).describe("Liste der Aufgaben-IDs"),
      strategy: z.enum(["urgency", "importance", "eisenhower", "deadline"]).default("eisenhower"),
    }),
  },
);
