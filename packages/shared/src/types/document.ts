export interface Document {
  id: string;
  workspaceId: string;
  title: string;
  content: string;
  mimeType: string;
  sourceIntegrationId?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}
