import type { DatabaseClient } from "@desk-kaiser/database";

export type AppEnv = {
  Variables: {
    db: DatabaseClient;
    userId: string;
    workspaceId: string;
  };
};
