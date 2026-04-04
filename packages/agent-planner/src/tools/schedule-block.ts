import { tool, z } from "@desk-kaiser/agent-core";

export const scheduleBlockTool = tool(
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
