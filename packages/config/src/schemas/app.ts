import { z } from "zod";

export const appConfigSchema = z.object({
  port: z.number().default(3100),
  host: z.string().default("127.0.0.1"),
  logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
  locale: z.enum(["de", "en"]).default("de"),
  timezone: z.string().default("Europe/Berlin"),
  database: z.object({
    path: z.string().default("./data/desk-kaiser.sqlite"),
  }),
});

export type AppConfig = z.infer<typeof appConfigSchema>;
