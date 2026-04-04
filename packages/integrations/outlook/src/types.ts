import { z } from "zod";

export const outlookConfigSchema = z.object({
  clientId: z.string(),
  clientSecret: z.string(),
  tenantId: z.string(),
  redirectUri: z.string(),
});

export type OutlookConfig = z.infer<typeof outlookConfigSchema>;

export interface EmailMessage {
  id: string;
  from: string;
  to: string[];
  subject: string;
  body: string;
  receivedAt: Date;
  isRead: boolean;
}
