import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from "@desk-kaiser/ui";
import { api } from "../lib/api-client.js";
import { useAuthStore } from "../stores/auth-store.js";

type Step = "welcome" | "admin" | "workspace" | "provider" | "done";

export function SetupPage() {
  const [step, setStep] = useState<Step>("welcome");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspaceName, setWorkspaceName] = useState("Mein Buero");
  const [locale, setLocale] = useState<"de" | "en">("de");
  const [provider, setProvider] = useState<"openai" | "azure-openai" | "ollama">("ollama");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const setSetupComplete = useAuthStore((s) => s.setSetupComplete);
  const navigate = useNavigate();

  async function handleFinish() {
    setError("");
    setLoading(true);
    try {
      const res = await api.post<{
        user: { id: string; email: string; name: string };
        sessionId: string;
        workspaceId: string;
      }>("/setup/initialize", {
        admin: { email, name, password },
        workspace: { name: workspaceName, locale },
        aiProvider: { provider },
      });
      setAuth(
        { ...res.user, locale, createdAt: new Date(), updatedAt: new Date() },
        res.sessionId,
        res.workspaceId,
      );
      setSetupComplete(true);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup fehlgeschlagen");
    } finally {
      setLoading(false);
    }
  }

  if (step === "welcome") {
    return (
      <SetupShell>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Willkommen bei Desk Kaiser</CardTitle>
          <CardDescription className="text-base">
            Deine Daten. Deine Agenten. Dein Kaiser.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <p className="text-muted-foreground">
            Desk Kaiser ist dein persoenlicher KI-Assistent fuer den Bueroalltag.
            Drei Agenten uebernehmen E-Mail, Planung und Berichte — alles lokal
            und DSGVO-konform.
          </p>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="rounded-lg border p-4">
              <div className="mb-2 text-2xl">📧</div>
              <div className="font-medium">Mail Kaiser</div>
              <div className="text-muted-foreground">E-Mails zusammenfassen & beantworten</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="mb-2 text-2xl">📅</div>
              <div className="font-medium">Termin Kaiser</div>
              <div className="text-muted-foreground">Tagesplanung & Aufgaben</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="mb-2 text-2xl">📊</div>
              <div className="font-medium">Bericht Kaiser</div>
              <div className="text-muted-foreground">Berichte & Analysen</div>
            </div>
          </div>
          <Button onClick={() => setStep("admin")} className="w-full" size="lg">
            Einrichtung starten
          </Button>
        </CardContent>
      </SetupShell>
    );
  }

  if (step === "admin") {
    return (
      <SetupShell>
        <CardHeader>
          <Badge className="mb-2 w-fit">Schritt 1 von 3</Badge>
          <CardTitle>Administrator-Konto</CardTitle>
          <CardDescription>Erstelle dein Konto fuer Desk Kaiser</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">Name</label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Max Mustermann" />
            </div>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">E-Mail</label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@firma.de" />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">Passwort (min. 8 Zeichen)</label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} />
            </div>
            <Button onClick={() => {
              if (!name || !email || password.length < 8) {
                setError("Bitte alle Felder ausfuellen (Passwort min. 8 Zeichen)");
                return;
              }
              setError("");
              setStep("workspace");
            }} className="w-full">
              Weiter
            </Button>
          </div>
        </CardContent>
      </SetupShell>
    );
  }

  if (step === "workspace") {
    return (
      <SetupShell>
        <CardHeader>
          <Badge className="mb-2 w-fit">Schritt 2 von 3</Badge>
          <CardTitle>Workspace einrichten</CardTitle>
          <CardDescription>Benenne deinen Arbeitsbereich</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="ws" className="text-sm font-medium">Workspace-Name</label>
              <Input id="ws" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sprache</label>
              <div className="flex gap-2">
                <Button variant={locale === "de" ? "default" : "outline"} onClick={() => setLocale("de")}>Deutsch</Button>
                <Button variant={locale === "en" ? "default" : "outline"} onClick={() => setLocale("en")}>English</Button>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep("admin")}>Zurueck</Button>
              <Button onClick={() => setStep("provider")} className="flex-1">Weiter</Button>
            </div>
          </div>
        </CardContent>
      </SetupShell>
    );
  }

  if (step === "provider") {
    return (
      <SetupShell>
        <CardHeader>
          <Badge className="mb-2 w-fit">Schritt 3 von 3</Badge>
          <CardTitle>KI-Anbieter waehlen</CardTitle>
          <CardDescription>Wie soll dein Assistent denken?</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <ProviderOption
              selected={provider === "ollama"}
              onClick={() => setProvider("ollama")}
              title="Ollama (Lokal)"
              description="Alles bleibt auf deinem Rechner. Keine Daten verlassen dein Netzwerk."
              badge="Empfohlen"
              badgeColor="bg-green-100 text-green-800"
            />
            <ProviderOption
              selected={provider === "openai"}
              onClick={() => setProvider("openai")}
              title="OpenAI"
              description="Leistungsstark, aber Daten werden an OpenAI (USA) gesendet."
              badge="Cloud"
              badgeColor="bg-yellow-100 text-yellow-800"
              warning="Achtung: Buero-Daten verlassen deinen Rechner und werden an OpenAI in den USA uebermittelt."
            />
            <ProviderOption
              selected={provider === "azure-openai"}
              onClick={() => setProvider("azure-openai")}
              title="Azure OpenAI"
              description="Microsoft Cloud, Rechenzentren in der EU verfuegbar."
              badge="Cloud (EU)"
              badgeColor="bg-blue-100 text-blue-800"
              warning="Daten werden an Microsoft Azure gesendet. EU-Rechenzentren konfigurierbar."
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep("workspace")}>Zurueck</Button>
              <Button onClick={handleFinish} className="flex-1" disabled={loading}>
                {loading ? "Einrichten..." : "Einrichtung abschliessen"}
              </Button>
            </div>
          </div>
        </CardContent>
      </SetupShell>
    );
  }

  // done
  return (
    <SetupShell>
      <CardHeader className="text-center">
        <CardTitle className="text-3xl">Alles bereit!</CardTitle>
        <CardDescription>Desk Kaiser ist einsatzbereit</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="text-6xl">👑</div>
        <p className="text-muted-foreground">
          Dein Workspace "{workspaceName}" wurde erstellt. Drei Agenten stehen bereit.
          Ein taegliches Briefing ist fuer 8:00 Uhr (Mo-Fr) geplant.
        </p>
        <Button onClick={() => navigate("/")} className="w-full" size="lg">
          Zum Dashboard
        </Button>
      </CardContent>
    </SetupShell>
  );
}

function SetupShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg">{children}</Card>
    </div>
  );
}

function ProviderOption({
  selected,
  onClick,
  title,
  description,
  badge,
  badgeColor,
  warning,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description: string;
  badge: string;
  badgeColor: string;
  warning?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-lg border-2 p-4 text-left transition-colors ${
        selected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium">{title}</span>
        <Badge className={badgeColor}>{badge}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      {warning && selected && (
        <div className="mt-2 rounded bg-yellow-50 p-2 text-xs text-yellow-800">
          ⚠️ {warning}
        </div>
      )}
    </button>
  );
}
