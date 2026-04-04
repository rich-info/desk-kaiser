export type AgentType = "mail-kaiser" | "desk-planner" | "reporting";

export type AgentStatus = "idle" | "running" | "paused" | "error" | "completed";

export interface Agent {
  id: string;
  type: AgentType;
  name: string;
  description: string;
  version: string;
  enabled: boolean;
}

export interface AgentInstance {
  id: string;
  agentId: string;
  workspaceId: string;
  status: AgentStatus;
  config: Record<string, unknown>;
  lastRunAt?: Date;
  createdAt: Date;
}
