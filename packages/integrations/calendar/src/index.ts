import { z } from "zod";

export const calendarConfigSchema = z.object({
  provider: z.enum(["google", "microsoft"]),
  clientId: z.string(),
  clientSecret: z.string(),
  refreshToken: z.string().optional(),
  tenantId: z.string().optional(), // Microsoft only
});

export type CalendarConfig = z.infer<typeof calendarConfigSchema>;

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  description?: string;
  isAllDay?: boolean;
}

const GRAPH_BASE = "https://graph.microsoft.com/v1.0";
const GOOGLE_CAL_BASE = "https://www.googleapis.com/calendar/v3";

export class CalendarIntegration {
  private accessToken: string | null = null;

  constructor(private config: CalendarConfig) {}

  async connect(): Promise<void> {
    if (this.config.provider === "microsoft") {
      const params = new URLSearchParams({
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        scope: "https://graph.microsoft.com/Calendars.ReadWrite",
        grant_type: "client_credentials",
      });
      const res = await fetch(
        `https://login.microsoftonline.com/${this.config.tenantId ?? "common"}/oauth2/v2.0/token`,
        { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: params },
      );
      if (!res.ok) throw new Error(`Microsoft Calendar auth failed: ${res.status}`);
      const data = (await res.json()) as { access_token: string };
      this.accessToken = data.access_token;
    } else {
      if (!this.config.refreshToken) throw new Error("refreshToken required for Google Calendar");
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
      if (!res.ok) throw new Error(`Google Calendar auth failed: ${res.status}`);
      const data = (await res.json()) as { access_token: string };
      this.accessToken = data.access_token;
    }
  }

  private getHeaders() {
    if (!this.accessToken) throw new Error("Not connected — call connect() first");
    return { Authorization: `Bearer ${this.accessToken}`, "Content-Type": "application/json" };
  }

  async listEvents(from: Date, to: Date): Promise<CalendarEvent[]> {
    if (this.config.provider === "microsoft") {
      const res = await fetch(
        `${GRAPH_BASE}/me/calendarView?startDateTime=${from.toISOString()}&endDateTime=${to.toISOString()}&$orderby=start/dateTime`,
        { headers: this.getHeaders() },
      );
      if (!res.ok) throw new Error(`List events failed: ${res.status}`);
      const data = (await res.json()) as { value: Array<Record<string, unknown>> };
      return data.value.map((e) => ({
        id: e.id as string,
        title: (e.subject as string) ?? "",
        startTime: new Date(((e.start as Record<string, string>)?.dateTime ?? "")),
        endTime: new Date(((e.end as Record<string, string>)?.dateTime ?? "")),
        location: ((e.location as Record<string, string>)?.displayName) ?? undefined,
        description: (e.bodyPreview as string) ?? undefined,
        isAllDay: (e.isAllDay as boolean) ?? false,
      }));
    } else {
      const res = await fetch(
        `${GOOGLE_CAL_BASE}/calendars/primary/events?timeMin=${from.toISOString()}&timeMax=${to.toISOString()}&singleEvents=true&orderBy=startTime`,
        { headers: this.getHeaders() },
      );
      if (!res.ok) throw new Error(`List events failed: ${res.status}`);
      const data = (await res.json()) as { items: Array<Record<string, unknown>> };
      return (data.items ?? []).map((e) => ({
        id: e.id as string,
        title: (e.summary as string) ?? "",
        startTime: new Date(((e.start as Record<string, string>)?.dateTime ?? (e.start as Record<string, string>)?.date ?? "")),
        endTime: new Date(((e.end as Record<string, string>)?.dateTime ?? (e.end as Record<string, string>)?.date ?? "")),
        location: (e.location as string) ?? undefined,
        description: (e.description as string) ?? undefined,
        isAllDay: !!(e.start as Record<string, string>)?.date,
      }));
    }
  }

  async createEvent(event: Omit<CalendarEvent, "id">): Promise<string> {
    if (this.config.provider === "microsoft") {
      const body = {
        subject: event.title,
        start: { dateTime: event.startTime.toISOString(), timeZone: "Europe/Berlin" },
        end: { dateTime: event.endTime.toISOString(), timeZone: "Europe/Berlin" },
        location: event.location ? { displayName: event.location } : undefined,
        body: event.description ? { contentType: "Text", content: event.description } : undefined,
      };
      const res = await fetch(`${GRAPH_BASE}/me/events`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`Create event failed: ${res.status}`);
      const result = (await res.json()) as { id: string };
      return result.id;
    } else {
      const body = {
        summary: event.title,
        start: { dateTime: event.startTime.toISOString() },
        end: { dateTime: event.endTime.toISOString() },
        location: event.location,
        description: event.description,
      };
      const res = await fetch(`${GOOGLE_CAL_BASE}/calendars/primary/events`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`Create event failed: ${res.status}`);
      const result = (await res.json()) as { id: string };
      return result.id;
    }
  }

  async disconnect(): Promise<void> {
    this.accessToken = null;
  }
}
