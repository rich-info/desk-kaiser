import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge } from "@desk-kaiser/ui";
import { useAuthStore } from "../stores/auth-store.js";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api-client.js";
import { useEffect, useState } from "react";

export function SettingsPage() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const [consents, setConsents] = useState<Array<{ integrationType: string; agentType: string; granted: boolean }>>([]);

  useEffect(() => {
    api
      .get<Array<{ integrationType: string; agentType: string; granted: boolean }>>("/consents")
      .then(setConsents)
      .catch(() => {});
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Einstellungen</h2>
        <p className="text-muted-foreground">Konfiguriere Desk Kaiser</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>KI-Anbieter</CardTitle>
            <CardDescription>Waehle deinen bevorzugten LLM-Anbieter</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Konfiguration ueber .env Datei: AI_PROVIDER, OPENAI_API_KEY, etc.
            </p>
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm">
              <p className="font-medium text-yellow-900">⚠️ Datenschutz-Hinweis</p>
              <ul className="mt-1 space-y-1 text-yellow-800">
                <li>
                  <Badge className="mr-1 bg-green-100 text-green-800 text-xs">Lokal</Badge>
                  <strong>Ollama</strong> — Alle Daten bleiben auf deinem Rechner (empfohlen)
                </li>
                <li>
                  <Badge className="mr-1 bg-blue-100 text-blue-800 text-xs">Cloud EU</Badge>
                  <strong>Azure OpenAI</strong> — Daten werden an Microsoft gesendet (EU-Region moeglich)
                </li>
                <li>
                  <Badge className="mr-1 bg-orange-100 text-orange-800 text-xs">Cloud USA</Badge>
                  <strong>OpenAI</strong> — Daten verlassen deinen Rechner (USA-Server)
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Einwilligungen</CardTitle>
            <CardDescription>Verwalte Integrationen-Berechtigungen fuer Agenten</CardDescription>
          </CardHeader>
          <CardContent>
            {consents.length === 0 ? (
              <p className="text-sm text-muted-foreground">Keine Einwilligungen konfiguriert.</p>
            ) : (
              <ul className="space-y-2">
                {consents.map((c) => (
                  <li key={`${c.integrationType}-${c.agentType}`} className="flex items-center justify-between text-sm">
                    <span>
                      {c.agentType} → {c.integrationType}
                    </span>
                    <Badge variant={c.granted ? "default" : "secondary"}>
                      {c.granted ? "Erlaubt" : "Widerrufen"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>DSGVO / Datenschutz</CardTitle>
            <CardDescription>Verwalte deine Daten gemaess DSGVO</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline">Daten exportieren</Button>
            <Button variant="destructive" className="ml-4">
              Alle Daten loeschen
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Konto</CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              Abmelden
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
