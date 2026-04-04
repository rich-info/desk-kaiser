import type { OutlookConfig, EmailMessage } from "./types.js";

const GRAPH_BASE = "https://graph.microsoft.com/v1.0";

export class OutlookIntegration {
  private accessToken: string | null = null;

  constructor(private config: OutlookConfig) {}

  async connect(): Promise<void> {
    // Exchange authorization code for access token via Microsoft Identity Platform
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      scope: "https://graph.microsoft.com/Mail.ReadWrite https://graph.microsoft.com/Mail.Send",
      grant_type: "client_credentials",
    });
    const res = await fetch(
      `https://login.microsoftonline.com/${this.config.tenantId}/oauth2/v2.0/token`,
      { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: params },
    );
    if (!res.ok) throw new Error(`Outlook auth failed: ${res.status}`);
    const data = (await res.json()) as { access_token: string };
    this.accessToken = data.access_token;
  }

  private getHeaders() {
    if (!this.accessToken) throw new Error("Not connected — call connect() first");
    return { Authorization: `Bearer ${this.accessToken}`, "Content-Type": "application/json" };
  }

  async listEmails(folderId = "inbox", top = 20): Promise<EmailMessage[]> {
    const res = await fetch(
      `${GRAPH_BASE}/me/mailFolders/${encodeURIComponent(folderId)}/messages?$top=${top}&$orderby=receivedDateTime desc`,
      { headers: this.getHeaders() },
    );
    if (!res.ok) throw new Error(`List emails failed: ${res.status}`);
    const data = (await res.json()) as { value: Array<Record<string, unknown>> };
    return data.value.map((m) => ({
      id: m.id as string,
      from: ((m.from as Record<string, unknown>)?.emailAddress as Record<string, string>)?.address ?? "",
      to: ((m.toRecipients as Array<Record<string, unknown>>) ?? []).map(
        (r) => ((r.emailAddress as Record<string, string>)?.address ?? ""),
      ),
      subject: (m.subject as string) ?? "",
      body: ((m.body as Record<string, string>)?.content ?? ""),
      receivedAt: new Date((m.receivedDateTime as string) ?? Date.now()),
      isRead: (m.isRead as boolean) ?? false,
    }));
  }

  async sendEmail(message: Omit<EmailMessage, "id" | "receivedAt" | "isRead">): Promise<string> {
    const body = {
      message: {
        subject: message.subject,
        body: { contentType: "HTML", content: message.body },
        toRecipients: message.to.map((addr) => ({ emailAddress: { address: addr } })),
      },
      saveToSentItems: true,
    };
    const res = await fetch(`${GRAPH_BASE}/me/sendMail`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Send email failed: ${res.status}`);
    return "sent";
  }

  async disconnect(): Promise<void> {
    this.accessToken = null;
  }
}
