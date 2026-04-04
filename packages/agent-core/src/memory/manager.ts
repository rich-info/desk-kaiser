import { eq, and, lt } from "drizzle-orm";
import type { DatabaseClient } from "@desk-kaiser/database";
import { schema } from "@desk-kaiser/database";
import { generateId, nowTimestamp } from "@desk-kaiser/shared";
import type { MemoryType } from "@desk-kaiser/shared";

export class MemoryManager {
  constructor(private db: DatabaseClient) {}

  async getMemories(agentInstanceId: string, type?: MemoryType) {
    await this.cleanExpired();

    const conditions = type
      ? and(
          eq(schema.memories.agentInstanceId, agentInstanceId),
          eq(schema.memories.type, type),
        )
      : eq(schema.memories.agentInstanceId, agentInstanceId);

    return this.db.select().from(schema.memories).where(conditions).all();
  }

  async saveMemory(
    agentInstanceId: string,
    type: MemoryType,
    key: string,
    value: string,
    metadata?: Record<string, unknown>,
    expiresAt?: Date,
  ) {
    const now = nowTimestamp();
    this.db
      .insert(schema.memories)
      .values({
        id: generateId(),
        agentInstanceId,
        type,
        key,
        value,
        metadata: metadata ? JSON.stringify(metadata) : null,
        expiresAt: expiresAt ?? null,
        createdAt: now,
      })
      .run();
  }

  async deleteMemory(id: string) {
    this.db.delete(schema.memories).where(eq(schema.memories.id, id)).run();
  }

  private async cleanExpired() {
    const now = nowTimestamp();
    this.db
      .delete(schema.memories)
      .where(lt(schema.memories.expiresAt, now))
      .run();
  }
}
