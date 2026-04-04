export type MemoryType = "conversation" | "fact" | "preference" | "context";

export interface Memory {
  id: string;
  agentInstanceId: string;
  type: MemoryType;
  key: string;
  value: string;
  metadata?: Record<string, unknown>;
  expiresAt?: Date;
  createdAt: Date;
}
