import { z } from "zod";

export const slackConfigSchema = z.object({
  botToken: z.string(),
  signingSecret: z.string(),
});

export type SlackConfig = z.infer<typeof slackConfigSchema>;

export interface SlackMessage {
  channel: string;
  text: string;
  ts?: string;
  userId?: string;
}

const SLACK_BASE = "https://slack.com/api";

export class SlackIntegration {
  constructor(private config: SlackConfig) {}

  private getHeaders() {
    return {
      Authorization: `Bearer ${this.config.botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    };
  }

  async connect(): Promise<void> {
    const res = await fetch(`${SLACK_BASE}/auth.test`, {
      method: "POST",
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Slack auth failed: ${res.status}`);
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!data.ok) throw new Error(`Slack auth error: ${data.error}`);
  }

  async sendMessage(channel: string, text: string): Promise<string> {
    const res = await fetch(`${SLACK_BASE}/chat.postMessage`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ channel, text }),
    });
    if (!res.ok) throw new Error(`Send message failed: ${res.status}`);
    const data = (await res.json()) as { ok: boolean; ts?: string; error?: string };
    if (!data.ok) throw new Error(`Slack error: ${data.error}`);
    return data.ts ?? "";
  }

  async listChannels(): Promise<Array<{ id: string; name: string }>> {
    const res = await fetch(`${SLACK_BASE}/conversations.list?types=public_channel,private_channel&limit=100`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`List channels failed: ${res.status}`);
    const data = (await res.json()) as { ok: boolean; channels?: Array<{ id: string; name: string }> };
    if (!data.ok) return [];
    return data.channels ?? [];
  }

  async getMessages(channel: string, limit = 20): Promise<SlackMessage[]> {
    const res = await fetch(`${SLACK_BASE}/conversations.history?channel=${encodeURIComponent(channel)}&limit=${limit}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Get messages failed: ${res.status}`);
    const data = (await res.json()) as { ok: boolean; messages?: Array<{ text: string; ts: string; user?: string }> };
    return (data.messages ?? []).map((m) => ({
      channel,
      text: m.text,
      ts: m.ts,
      userId: m.user,
    }));
  }

  async disconnect(): Promise<void> {
    // Slack bot tokens don't need explicit disconnect
  }
}
