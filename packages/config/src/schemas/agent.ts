import { z } from "zod";

export const mailAgentConfigSchema = z.object({
  maxEmailsPerBatch: z.number().default(50),
  defaultTone: z.enum(["formal", "casual", "friendly"]).default("formal"),
  autoSummarize: z.boolean().default(true),
});

export const plannerAgentConfigSchema = z.object({
  workingHoursStart: z.string().default("08:00"),
  workingHoursEnd: z.string().default("17:00"),
  focusBlockMinutes: z.number().default(90),
  includeWeekends: z.boolean().default(false),
});

export const reportingAgentConfigSchema = z.object({
  reportFormat: z.enum(["markdown", "html", "pdf"]).default("markdown"),
  includeCharts: z.boolean().default(false),
  weekStartDay: z.enum(["monday", "sunday"]).default("monday"),
});

export type MailAgentConfig = z.infer<typeof mailAgentConfigSchema>;
export type PlannerAgentConfig = z.infer<typeof plannerAgentConfigSchema>;
export type ReportingAgentConfig = z.infer<typeof reportingAgentConfigSchema>;
