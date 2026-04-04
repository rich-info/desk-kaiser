import { useState, useEffect } from "react";
import { Button, Card, CardContent, CardHeader, CardTitle, Badge, Input, Switch } from "@desk-kaiser/ui";
import { Plus, Trash2, Plug, Unplug, Loader2 } from "lucide-react";
import { api } from "../lib/api-client.js";

interface Integration {
  id: string;
  workspaceId: string;
  type: string;
  name: string;
  config: Record<string, unknown>;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

const integrationTypes = [
  { type: "outlook", label: "Outlook", emoji: "📧", description: "Microsoft Outlook E-Mail Anbindung" },
  { type: "gmail", label: "Gmail", emoji: "✉️", description: "Google Gmail Anbindung" },
  { type: "calendar", label: "Kalender", emoji: "📅", description: "Kalender-Integration (Google/Outlook)" },
  { type: "slack", label: "Slack", emoji: "💬", description: "Slack Messaging" },
];

export function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newType, setNewType] = useState("");
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  async function fetchIntegrations() {
    try {
      const data = await api.get<Integration[]>("/integrations");
      setIntegrations(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchIntegrations();
  }, []);

  async function handleCreate() {
    if (!newType || !newName.trim()) return;
    setCreating(true);
    try {
      await api.post("/integrations", { type: newType, name: newName.trim(), config: {} });
      setShowAdd(false);
      setNewType("");
      setNewName("");
      await fetchIntegrations();
    } catch {
      // ignore
    } finally {
      setCreating(false);
    }
  }

  async function handleToggle(id: string, connected: boolean) {
    try {
      if (connected) {
        await api.post(`/integrations/${id}/disconnect`, {});
      } else {
        await api.post(`/integrations/${id}/connect`, {});
      }
      await fetchIntegrations();
    } catch {
      // ignore
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/integrations/${id}`);
      await fetchIntegrations();
    } catch {
      // ignore
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Integrationen</h1>
          <p className="text-sm text-muted-foreground">
            Verbinde externe Dienste mit deinem Workspace
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)} disabled={showAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Integration hinzufügen
        </Button>
      </div>

      {showAdd && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Neue Integration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {integrationTypes.map((it) => (
                <button
                  key={it.type}
                  onClick={() => {
                    setNewType(it.type);
                    if (!newName) setNewName(it.label);
                  }}
                  className={`rounded-lg border p-3 text-left transition hover:bg-muted ${
                    newType === it.type ? "border-primary bg-primary/5" : ""
                  }`}
                >
                  <span className="text-2xl">{it.emoji}</span>
                  <p className="mt-1 font-medium text-sm">{it.label}</p>
                  <p className="text-xs text-muted-foreground">{it.description}</p>
                </button>
              ))}
            </div>
            {newType && (
              <div className="flex gap-2">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Name der Integration"
                  className="max-w-xs"
                />
                <Button onClick={handleCreate} disabled={creating || !newName.trim()}>
                  {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Erstellen"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowAdd(false);
                    setNewType("");
                    setNewName("");
                  }}
                >
                  Abbrechen
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {integrations.length === 0 && !showAdd ? (
        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
          <Plug className="h-12 w-12 mb-4" />
          <h3 className="text-lg font-medium">Keine Integrationen</h3>
          <p className="text-sm">Füge eine Integration hinzu, um externe Dienste zu verbinden.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {integrations.map((integ) => {
            const meta = integrationTypes.find((t) => t.type === integ.type);
            return (
              <Card key={integ.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{meta?.emoji ?? "🔌"}</span>
                      <span className="font-medium">{integ.name}</span>
                    </div>
                    <Badge variant={integ.enabled ? "default" : "secondary"}>
                      {integ.enabled ? "Verbunden" : "Getrennt"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{meta?.description ?? integ.type}</p>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={integ.enabled}
                        onCheckedChange={() => handleToggle(integ.id, integ.enabled)}
                      />
                      <span className="text-xs text-muted-foreground">
                        {integ.enabled ? <Plug className="h-3 w-3 inline" /> : <Unplug className="h-3 w-3 inline" />}
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(integ.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
