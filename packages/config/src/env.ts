import { appConfigSchema, type AppConfig } from "./schemas/app.js";

export function loadConfig(overrides?: Partial<AppConfig>): AppConfig {
  return appConfigSchema.parse({
    port: process.env.PORT ? Number(process.env.PORT) : undefined,
    host: process.env.HOST,
    logLevel: process.env.LOG_LEVEL,
    locale: process.env.LOCALE,
    timezone: process.env.TIMEZONE,
    database: {
      path: process.env.DATABASE_PATH,
    },
    ...overrides,
  });
}
