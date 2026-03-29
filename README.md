# Desk Kaiser

**Open-Source KI-Agenten-Plattform fuer den Bueroalltag**

> *Mindestens drei KI-Agenten fuer jeden Mitarbeiter.*

Desk Kaiser bringt intelligente KI-Agenten direkt auf den Desktop deutscher Unternehmen -- offline-faehig, DSGVO-konform und self-hosted.

## Was ist Desk Kaiser?

Desk Kaiser ist eine Desktop-first Plattform, die KI-Agenten fuer typische Bueroaufgaben bereitstellt. Jeder Mitarbeiter erhaelt mindestens drei persoenliche Agenten, die den Arbeitsalltag automatisieren:

- **Mail Kaiser** -- E-Mail-Zusammenfassung, Antwortvorschlaege, Kategorisierung
- **Desk Planner** -- Tagesplanung, Aufgabenverwaltung, Kalenderoptimierung
- **Berichts-Assistent** -- Wochenberichte, KPI-Zusammenfassungen, Datenexport

## Kernprinzipien

- **Desktop-first** -- Native App mit Tauri, laeuft lokal auf dem Rechner
- **Offline-faehig** -- Lokale Datenhaltung (SQLite), optionale lokale LLMs via Ollama
- **DSGVO by Design** -- Audit-Log, konfigurierbare Datenaufbewahrung, Datenexport
- **Deutsch-first** -- UI und Agenten defaulten auf Deutsch, Englisch als Option
- **Open Source** -- Core unter MIT-Lizenz, Enterprise-Plugins optional

## Technologie

| Bereich | Stack |
|---------|-------|
| Runtime | Node.js 20+, TypeScript, PNPM, TurboRepo |
| Frontend | React 19, Vite, Tailwind CSS, shadcn/ui |
| Desktop | Tauri v2 (Rust) |
| Backend | Hono |
| Datenbank | SQLite + Drizzle ORM |
| KI | LangChain.js + LangGraph.js |
| LLM-Provider | OpenAI, Azure OpenAI, Ollama (lokal) |

## Projektstruktur

```
desk-kaiser/
├── apps/
│   ├── web/              # React Web App
│   ├── desktop/          # Tauri Desktop App
│   └── api/              # Hono API Server
├── packages/
│   ├── agent-core/       # Agent Runtime (LangGraph)
│   ├── agent-email/      # Mail Kaiser Agent
│   ├── agent-planner/    # Desk Planner Agent
│   ├── agent-reporting/  # Reporting Agent
│   ├── ai-provider/      # LLM-Abstraktionsschicht
│   ├── ui/               # Geteilte UI-Komponenten
│   ├── database/         # Drizzle Schema + Migrationen
│   ├── integrations/     # Outlook, Gmail, Calendar, Slack
│   └── shared/           # Geteilte Typen + Utilities
└── tooling/              # ESLint, TypeScript, Prettier Configs
```

## Schnellstart

```bash
# Repository klonen
git clone https://github.com/your-org/desk-kaiser.git
cd desk-kaiser

# Setup
pnpm install
cp .env.example .env
# .env bearbeiten: OPENAI_API_KEY eintragen

# Datenbank initialisieren
pnpm --filter @desk-kaiser/database db:generate
pnpm --filter @desk-kaiser/database db:migrate

# Entwicklungsserver starten
pnpm dev
```

## Roadmap

| Phase | Inhalt | Status |
|-------|--------|--------|
| Phase 1 -- MVP | Monorepo, Agent Core, Desktop UI, 3 Agenten | In Arbeit |
| Phase 2 -- Team | Multi-User, Workspaces, geteiltes Wissen | Geplant |
| Phase 3 -- Enterprise | SSO, RBAC, Audit Logs, On-Premise | Geplant |
| Phase 4 -- Marketplace | Agent Store, Plugin-System | Vision |

## Zielgruppe

- Kleine und mittlere Unternehmen (KMU) in der DACH-Region
- IT-Abteilungen die Self-Hosting bevorzugen
- Unternehmen mit strengen Datenschutzanforderungen

## Integrationen (geplant)

- Microsoft 365 (Outlook, Exchange, Teams)
- Google Workspace (Gmail, Calendar)
- Slack
- DATEV (spaeter)
- SAP (spaeter)
- Nextcloud

## Lizenz

MIT -- Siehe [LICENSE](LICENSE) fuer Details.

---

**Desk Kaiser** -- Open Source. Self-hosted. DSGVO-first. Agent-first. Desktop-first. Deutschland-Fokus.
