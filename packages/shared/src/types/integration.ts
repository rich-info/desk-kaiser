export type IntegrationType = "outlook" | "gmail" | "calendar" | "slack";
export type IntegrationStatus = "connected" | "disconnected" | "error" | "pending";

export interface Integration {
  id: string;
  workspaceId: string;
  type: IntegrationType;
  status: IntegrationStatus;
  config: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}
