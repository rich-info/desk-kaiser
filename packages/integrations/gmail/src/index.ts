import { z } from "zod";

export const gmailConfigSchema = z.object({
  clientId: z.string(),
  clientSecret: z.string(),
  redirectUri: z.string(),
  refreshToken: z.string().optional(),
});

export type GmailConfig = z.infer<typeof gmailConfigSchema>;

export interface GmailMessage {
  id: string;
  threadId: string;
  from: string;
  to: string[];
  subject: string;
  body: string;
  receivedAt: Date;
  labels: string[];
}

const GMAIL_BASE = "https://gmail.googleapis.com/gmail/v1";

export class GmailIntegration {
  private accessToken: string | null = null;

  constructor(private config: GmailConfig) {}

  async connect(): Promise<void> {
    if (!this.config.refreshToken) {
      throw new Error("refreshToken required — complete OAuth2 flow first");
    }
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      refresh_token: this.config.refreshToken,
      grant_type: "refresh_token",
    });
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });
    if (!res.ok) throw new Error(`Gmail auth failed: ${res.status}`);
    const data = (await res.json()) as { access_token: string };
    this.accessToken = data.access_token;
  }

  private getHeaders() {
    if (!this.accessToken) throw new Error("Not connected — call connect() first");
    return { Authorization: `Bearer ${this.accessToken}` };
  }

  async listEmails(maxResults = 20): Promise<GmailMessage[]> {
    const res = await fetch(`${GMAIL_BASE}/users/me/messages?maxResults=${maxResults}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`List emails failed: ${res.status}`);
    const list = (await res.json()) as { messages?: Array<{ id: string }> };
    if (!list.messages?.length) return [];

    // Fetch first 10 message details in parallel
    const details = await Promise.all(
      list.messages.slice(0, 10).map(async (m) => {
        const r = await fetch(`${GMAIL_BASE}/users/me/messages/${m.id}?format=full`, {
          headers: this.getHeaders(),
        });
        return r.ok ? ((await r.json()) as Record<string, unknown>) : null;
      }),
    );

    return details.filter(Boolean).map((d) => {
      const headers = ((d!.payload as Record<string, unknown>)?.headers as Array<{ name: string; value: string }>) ?? [];
      const getHeader = (name: string) => headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? "";
      return {
        id: d!.id as string,
        threadId: (d!.threadId as string) ?? "",
        from: getHeader("From"),
        to: getHeader("To").split(",").map((s) => s.trim()),
        subject: getHeader("Subject"),
        body: (d!.snippet as string) ?? "",
        receivedAt: new Date(Number(d!.internalDate as string)),
        labels: (d!.labelIds as string[]) ?? [],
      };
    });
  }

  async sendEmail(to: string[], subject: string, body: string): Promise<string> {
    const raw = [
      `To: ${to.join(", ")}`,
      `Subject: ${subject}`,
      "Content-Type: text/html; charset=utf-8",
      "",
      body,
    ].join("\r\n");
    const encoded = btoa(unescape(encodeURIComponent(raw)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const res = await fetch(`${GMAIL_BASE}/users/me/messages/send`, {
      method: "POST",
      headers: { ...this.getHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ raw: encoded }),
    });
    if (!res.ok) throw new Error(`Send email failed: ${res.status}`);
    const result = (await res.json()) as { id: string };
    return result.id;
  }

  async disconnect(): Promise<void> {
    this.accessToken = null;
  }
}
