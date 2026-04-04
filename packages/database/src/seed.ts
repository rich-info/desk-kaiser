import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { DatabaseClient } from "./client.js";
import { agents, users, workspaces } from "./schema/index.js";

export async function seed(db: DatabaseClient) {
  const now = nowTimestamp();
  const userId = generateId();
  const workspaceId = generateId();

  db.insert(users)
    .values({
      id: userId,
      email: "admin@desk-kaiser.local",
      name: "Admin",
      locale: "de",
      createdAt: now,
      updatedAt: now,
    })
    .run();

  db.insert(workspaces)
    .values({
      id: workspaceId,
      name: "Mein Workspace",
      ownerId: userId,
      settings: JSON.stringify({
        locale: "de",
        timezone: "Europe/Berlin",
        dataRetentionDays: 365,
      }),
      createdAt: now,
      updatedAt: now,
    })
    .run();

  const defaultAgents = [
    {
      id: generateId(),
      type: "mail-kaiser" as const,
      name: "Mail Kaiser",
      description: "E-Mail-Assistent: Zusammenfassung, Antwortvorschlaege, Kategorisierung",
      version: "0.1.0",
      enabled: true,
    },
    {
      id: generateId(),
      type: "desk-planner" as const,
      name: "Desk Planner",
      description: "Tagesplanung, Aufgabenverwaltung und Kalenderoptimierung",
      version: "0.1.0",
      enabled: true,
    },
    {
      id: generateId(),
      type: "reporting" as const,
      name: "Berichts-Assistent",
      description: "Erstellt Berichte, Zusammenfassungen und Analysen",
      version: "0.1.0",
      enabled: true,
    },
  ];

  for (const agent of defaultAgents) {
    db.insert(agents).values(agent).run();
  }

  console.log("Seed complete: 1 user, 1 workspace, 3 agents");
}
