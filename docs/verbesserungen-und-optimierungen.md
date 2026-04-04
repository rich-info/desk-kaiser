# Desk Kaiser -- Verbesserungen und Optimierungen

> Dieses Dokument betrachtet das Projekt aus verschiedenen Rollen und identifiziert
> konkrete Verbesserungsmoeglichkeiten. Es dient als Grundlage fuer Diskussionen,
> Priorisierung und Community-Beitraege.

---

## Inhaltsverzeichnis

1. [Identitaet und Positionierung](#1-identitaet-und-positionierung)
2. [DSGVO, Datenschutz und Datensouveraenitaet](#2-dsgvo-datenschutz-und-datensouveraenitaet)
3. [Perspektive: Bueroangestellte und Endnutzer](#3-perspektive-bueroangestellte-und-endnutzer)
4. [Perspektive: Entwickler und Open-Source-Contributor](#4-perspektive-entwickler-und-open-source-contributor)
5. [Perspektive: IT-Leitung und Unternehmensentscheider](#5-perspektive-it-leitung-und-unternehmensentscheider)
6. [Perspektive: Datenschutzbeauftragte](#6-perspektive-datenschutzbeauftragte)
7. [Perspektive: Designer und UX-Experten](#7-perspektive-designer-und-ux-experten)
8. [Perspektive: DevOps und Betrieb](#8-perspektive-devops-und-betrieb)
9. [Community und Crowd-Intelligenz](#9-community-und-crowd-intelligenz)
10. [Technische Schulden und Luecken](#10-technische-schulden-und-luecken)
11. [Priorisierte Massnahmenliste](#11-priorisierte-massnahmenliste)
12. [Offene Fragen an die Community](#12-offene-fragen-an-die-community)

---

## 1. Identitaet und Positionierung

### Der "Kaiser"-Gedanke

Der Name "Desk Kaiser" ist kein Zufall. "Kaiser" steht in der deutschen Sprache fuer
Souveraenitaet, Kontrolle und Autoritaet. Genau das soll die Software verkoerpern:

- **Datensouveraenitaet** -- Du bist Kaiser ueber deine Daten. Nicht ein Cloud-Anbieter in den USA.
- **Kontrolle** -- Du entscheidest, welcher Agent was darf. Welche Daten verarbeitet werden. Wo sie gespeichert werden.
- **Autoritaet** -- Die Software arbeitet in deinem Auftrag, nicht umgekehrt. Kein Vendor Lock-in, kein Kontrollverlust.

### Was fehlt: Der Kaiser-Charakter im Projekt

**Problem:** Die aktuelle README und das UI transportieren den Kaiser-Gedanken nicht stark genug. Das Projekt liest sich wie eine weitere KI-Plattform -- der deutsche, souveraene Charakter geht unter.

**Verbesserungen:**

| Bereich | Aktuell | Soll |
|---------|---------|------|
| README | Technische Feature-Liste | Klare Positionierung: "Deutsche Datensouveraenitaet fuer KI im Buero" |
| Landing Page | Existiert nicht | Eigenstaendige Webseite mit klarer Botschaft und Wertversprechen |
| UI-Sprache | Neutral/technisch | Selbstbewusst, deutsch, mit eigenem Charakter |
| Agenten-Namen | "Mail Kaiser", "Desk Planner" | Konsequenter: alle Agenten als "Kaiser" (Mail Kaiser, Termin Kaiser, Bericht Kaiser) |
| Tonalitaet | Englisch-orientierte Tech-Sprache | Bewusst deutsche Fachsprache wo sinnvoll |
| Branding | Kein Logo, kein visuelles Konzept | Visuelles Konzept das Souveraenitaet und deutsche Qualitaet transportiert |

**Konkrete Vorschlaege:**

1. Agenten konsequent als "Kaiser" benennen:
   - Mail Kaiser (bleibt)
   - Termin Kaiser (statt "Desk Planner")
   - Bericht Kaiser (statt "Berichts-Assistent")
   - Dokument Kaiser (zukuenftig)
   - Wissens Kaiser (zukuenftig, RAG)
   - Workflow Kaiser (zukuenftig)

2. Tagline schaerfen: "Deine Daten. Deine Agenten. Dein Kaiser." oder "KI-Souveraenitaet fuer das deutsche Buero."

3. README mit einem klaren Statement eroeffnen, warum dieses Projekt existiert -- nicht mit einer Feature-Liste.

---

## 2. DSGVO, Datenschutz und Datensouveraenitaet

### Aktueller Stand: DSGVO ist angedacht, aber nicht umgesetzt

Das Projekt spricht von "DSGVO by Design", hat aber erhebliche Luecken:

### Was fehlt: Rechtliche und technische DSGVO-Umsetzung

**A) Datenschutz-Grundlagen (fehlen komplett)**

- [ ] **Datenschutzerklaerung / Privacy Policy** -- Keine Vorlage vorhanden, weder fuer die App noch fuer die Webseite
- [ ] **Verzeichnis der Verarbeitungstaetigkeiten (VVT)** -- Keine Dokumentation welche Daten wofuer verarbeitet werden
- [ ] **Datenschutz-Folgenabschaetzung (DSFA)** -- Bei KI-Agenten die auf E-Mails und Kalender zugreifen zwingend erforderlich
- [ ] **Auftragsverarbeitungsvertrag (AVV)** -- Muster fuer den Fall, dass Cloud-LLMs (OpenAI, Azure) genutzt werden
- [ ] **Rechtsgrundlage** -- Keine Dokumentation ob Einwilligung, berechtigtes Interesse oder Vertragserfuellung als Grundlage dient

**B) Technische DSGVO-Massnahmen (teilweise vorhanden, nicht umgesetzt)**

| Anforderung | Status | Details |
|-------------|--------|---------|
| Datenminimierung | Nicht umgesetzt | Agenten koennten mehr Daten verarbeiten als noetig, keine Filterung |
| Zweckbindung | Nicht umgesetzt | Keine Trennung welcher Agent welche Daten sehen darf |
| Recht auf Loeschung | Schema vorhanden, kein Endpunkt | UI-Button existiert, aber keine Backend-Logik |
| Recht auf Auskunft | Nicht umgesetzt | Kein Endpunkt der alle gespeicherten Daten eines Nutzers exportiert |
| Datenportabilitaet | Nicht umgesetzt | Export-Tool im Reporting-Agent ist ein Stub |
| Aufbewahrungsfristen | Schema-Feld `expiresAt` existiert | Kein Cleanup-Job, kein Cron, kein Hinweis in der UI |
| Verschluesselung at rest | Nicht vorhanden | SQLite-Daten unverschluesselt auf der Festplatte |
| Verschluesselung in transit | Kein HTTPS | Nur HTTP, kein TLS-Setup dokumentiert |
| Audit-Log | Tabelle existiert | Kein einziger Endpunkt schreibt Audit-Eintraege |
| Einwilligungsmanagement | Nicht vorhanden | Kein Consent-Dialog, kein Opt-in/Opt-out |
| Anonymisierung/Pseudonymisierung | Nicht vorhanden | Agenten sehen Klarnamen, E-Mail-Adressen direkt |

**C) Besondere Risiken bei KI-Agenten**

- [ ] **LLM-Datenabfluss** -- Wenn OpenAI als Provider genutzt wird, fliessen Buero-Daten an einen US-Anbieter. Das muss transparent kommuniziert werden, mit Warnhinweisen in der UI und Dokumentation.
- [ ] **Prompt-Injection-Schutz** -- Agenten koennen durch manipulierte E-Mails oder Dokumente zu ungewolltem Verhalten gebracht werden. Kein Schutz implementiert.
- [ ] **Datentrennung pro Nutzer** -- Aktuell keine Isolation zwischen Nutzern. Ein Agent koennte theoretisch auf Daten anderer Nutzer zugreifen.
- [ ] **Protokollierung von KI-Entscheidungen** -- Art. 22 DSGVO: Bei automatisierten Entscheidungen muss nachvollziehbar sein, wie eine Entscheidung zustande kam. Agenten-Entscheidungen werden nicht protokolliert.

**D) Weitere deutsche/europaeische Regularien**

- [ ] **AI Act (EU KI-Verordnung)** -- Je nach Einsatzgebiet koennen KI-Agenten in Risikoklassen fallen. Keine Analyse vorhanden.
- [ ] **Betriebsrat-Thematik** -- In deutschen Unternehmen mit Betriebsrat muss der Einsatz von KI-Werkzeugen abgestimmt werden. Dokumentation/Leitfaden fehlt.
- [ ] **Telemediengesetz / TDDDG** -- Fuer die Webseite relevant. Impressumspflicht, Cookie-Hinweise.
- [ ] **Barrierefreiheitsstaerkungsgesetz (BFSG)** -- Ab 2025 in Kraft. Digitale Produkte muessen barrierefrei sein.

### Verbesserungsvorschlaege

1. **DSGVO-Modus als First-Class-Feature in der UI**
   - Eigene Einstellungsseite "Datenschutz & Kontrolle"
   - Sichtbar welche Daten wohin fliessen (lokal vs. Cloud)
   - Ein-Klick-Datenexport und Ein-Klick-Loeschung
   - Transparente Anzeige: "Dieser Agent nutzt OpenAI -- Daten verlassen deinen Rechner"
   - Warnhinweis wenn Cloud-LLM ausgewaehlt ist

2. **Datensouveraenitaets-Dashboard**
   - Uebersicht: Welche Daten hat welcher Agent verarbeitet?
   - Aufbewahrungsfristen pro Datentyp konfigurierbar
   - Audit-Log einsehbar fuer Admins
   - Export aller Daten eines Nutzers (DSGVO Art. 20)

3. **Technische Dokumentation**
   - `docs/dsgvo-technische-massnahmen.md` -- Welche technischen Massnahmen umgesetzt sind
   - `docs/dsgvo-leitfaden-unternehmen.md` -- Leitfaden fuer Unternehmen die Desk Kaiser einsetzen wollen
   - `docs/ai-act-einordnung.md` -- Risikoklassifizierung der Agenten nach EU AI Act

---

## 3. Perspektive: Bueroangestellte und Endnutzer

### Wer diese Rolle hat
Menschen die taeglich im Buero arbeiten, keine Programmierkenntnisse haben und einfach ein Werkzeug wollen, das funktioniert.

### Was sie sehen: Ein Projekt das sie nicht einladen kann

**Probleme:**
- Die README ist technisch geschrieben (pnpm, TurboRepo, Drizzle ORM) -- Bueroangestellte verstehen nur Bahnhof
- Es gibt keine Landing Page, kein Erklaervideo, keine Screenshots
- Kein Download-Button, kein Installer -- nur Kommandozeilenbefehle
- Die Agenten sind nicht benutzbar (alles Stubs)
- Kein Onboarding-Erlebnis in der App

**Verbesserungen:**

1. **Separate Webseite (Landing Page)** mit:
   - Einfacher Erklaerung: "Was ist Desk Kaiser?" in 3 Saetzen
   - Screenshots oder Mockups der Desktop-App
   - Download-Button fuer Windows/Mac/Linux (sobald verfuegbar)
   - Erfahrungsberichte / Use Cases aus dem echten Bueroalltag
   - FAQ in einfacher Sprache

2. **Feedback-Kanal fuer Nicht-Entwickler**
   - Einfaches Formular: "Welche Aufgabe nervt dich am meisten?"
   - Keine GitHub-Kenntnisse vorausgesetzt
   - Moeglichkeiten: eingebettetes Formular, E-Mail-Adresse, Community-Forum

3. **In-App Onboarding**
   - Willkommens-Assistent beim ersten Start
   - "Probiere deinen ersten Agenten aus" -- gefuehrter Workflow
   - Beispiel-E-Mails zum Testen des Mail Kaisers

4. **Einfache Sprache in der App**
   - "KI-Anbieter konfigurieren" -> "Waehle wie dein Assistent denkt"
   - "Agent Instance erstellen" -> "Starte deinen Assistenten"
   - Technische Begriffe durch verstaendliche Alternativen ersetzen

---

## 4. Perspektive: Entwickler und Open-Source-Contributor

### Wer diese Rolle hat
Entwickler die beitragen wollen -- vom ersten Issue bis zum neuen Agenten.

### Was sie sehen: Gute Architektur, aber keine Einladung mitzumachen

**Kritische Luecken:**

| Was fehlt | Warum es blockiert | Prioritaet |
|-----------|-------------------|------------|
| `CONTRIBUTING.md` | Niemand weiss wie man beitraegt | Kritisch |
| `CODE_OF_CONDUCT.md` | Kein Verhaltenskodex fuer die Community | Kritisch |
| `.github/ISSUE_TEMPLATE/` | Feedback und Bugs unstrukturiert | Hoch |
| `.github/PULL_REQUEST_TEMPLATE.md` | PRs ohne einheitliches Format | Hoch |
| `.github/workflows/ci.yml` | Kein automatisiertes Testing, kein Lint-Check | Kritisch |
| `SECURITY.md` | Kein Kanal fuer Sicherheitsluecken-Meldungen | Hoch |
| `docs/architektur.md` | Architekturentscheidungen nicht nachvollziehbar | Mittel |
| `docs/neuen-agent-erstellen.md` | Einstiegshuerde fuer Agent-Entwicklung | Hoch |
| `.nvmrc` | Node-Version nicht fixiert | Niedrig |
| `engines` in package.json | Node-Version nicht erzwungen | Niedrig |

**Tests -- Null vorhanden:**
- Vitest ist konfiguriert, aber es existiert kein einziger Test
- `pnpm test` laeuft durch -- aber testet nichts
- Agent Core (das Herzstuck) hat keine Tests
- API-Routen sind nicht getestet
- Database-Schema hat keine Migrationstests

**Verbesserungen:**

1. **Community-Infrastruktur erstellen:**
   - `CONTRIBUTING.md` -- Wie man beitraegt, Coding-Standards, PR-Prozess
   - `CODE_OF_CONDUCT.md` -- Contributor Covenant auf Deutsch
   - Issue-Templates: Bug Report, Feature Request, Agent-Idee, Feedback
   - PR-Template mit Checkliste
   - `good-first-issue` Labels fuer Einsteiger

2. **Testinfrastruktur aufbauen:**
   - Mindestens ein Test pro Package als Startpunkt
   - Test-Beispiele die Contributors als Vorlage nutzen koennen
   - CI-Pipeline die Tests bei jedem PR ausfuehrt

3. **Developer Documentation:**
   - Schritt-fuer-Schritt-Anleitung: "Neuen Agenten erstellen"
   - Schritt-fuer-Schritt-Anleitung: "Neue Integration bauen"
   - Architektur-Diagramm mit Datenfluss
   - API-Dokumentation (OpenAPI/Swagger)

4. **Developer Experience:**
   - `.nvmrc` mit Node-Version
   - `engines` Feld in Root-package.json
   - Einheitliche Import-Konventionen dokumentieren
   - Fehlende Route `/integrations` in der Web-App beheben (Sidebar verlinkt darauf, Route fehlt)

---

## 5. Perspektive: IT-Leitung und Unternehmensentscheider

### Wer diese Rolle hat
CTO, IT-Leiter, Teamleiter die entscheiden ob Desk Kaiser eingesetzt wird.

### Was sie sehen: Vielversprechend, aber nicht einsetzbar

**Fragen die sie stellen und die das Projekt nicht beantwortet:**

1. **"Wie installiere ich das auf unseren Servern?"**
   - Kein Docker-Setup, kein Deployment-Guide
   - Kein Kubernetes-Manifest trotz "On-Premise"-Versprechen
   - Keine Systemanforderungen dokumentiert

2. **"Wie sicher ist das?"**
   - Kein Security-Audit
   - Keine Penetrationstest-Ergebnisse
   - Auth-System hat Luecken (siehe Abschnitt 10)
   - Kein HTTPS-Setup

3. **"Wie passt das zu unserem Betriebsrat?"**
   - Keine Dokumentation zur Mitbestimmung
   - Kein Leitfaden fuer Betriebsvereinbarungen
   - Keine Transparenz ueber KI-Entscheidungen fuer Arbeitnehmervertreter

4. **"Was kostet uns das wirklich?"**
   - Keine TCO-Betrachtung (Total Cost of Ownership)
   - Keine Angaben zu LLM-Kosten pro Nutzer
   - Kein Vergleich: Cloud-LLM vs. lokales Ollama

5. **"Koennen wir das in unsere Systeme integrieren?"**
   - Integrationen sind Stubs (Outlook, Gmail, Calendar, Slack)
   - SAP und DATEV nur als "spaeter" erwaehnt
   - Keine API-Dokumentation fuer eigene Integrationen

**Verbesserungen:**

1. **Deployment-Dokumentation:**
   - `docs/deployment/docker.md` -- Docker-Setup mit docker-compose
   - `docs/deployment/on-premise.md` -- On-Premise Installation Schritt fuer Schritt
   - `docs/deployment/systemanforderungen.md` -- Hardware, OS, Netzwerk
   - `Dockerfile` und `docker-compose.yml` im Repository

2. **Entscheider-Dokumente:**
   - `docs/fuer-entscheider.md` -- Nicht-technische Uebersicht
   - `docs/betriebsrat-leitfaden.md` -- Vorlage fuer Betriebsvereinbarung
   - `docs/tco-kalkulation.md` -- Kostenbetrachtung verschiedener Szenarien
   - `docs/sicherheitskonzept.md` -- Technische Sicherheitsmassnahmen

3. **Compliance-Paket:**
   - Vorgefertigte DSFA (Datenschutz-Folgenabschaetzung)
   - Muster-AVV fuer Cloud-LLM-Nutzung
   - Checkliste: "Ist Desk Kaiser bereit fuer mein Unternehmen?"

---

## 6. Perspektive: Datenschutzbeauftragte

### Wer diese Rolle hat
Interne oder externe DSB die pruefen ob Desk Kaiser eingesetzt werden darf.

### Was sie sehen: Gute Absichten, unzureichende Umsetzung

**Konkrete Maengel:**

1. **Keine Datenkategorisierung**
   - Welche Daten sind personenbezogen? Welche nicht?
   - E-Mail-Inhalte, Kalender, Aufgaben -- alles sensibel, nirgends klassifiziert

2. **Kein Loeschkonzept**
   - `expiresAt` Feld existiert in der Datenbank
   - Aber: Kein automatischer Cleanup-Prozess
   - Kein manueller Loeschprozess ueber die UI
   - Kein Nachweis dass Loeschung tatsaechlich stattfindet

3. **Keine Zugriffsprotokollierung**
   - `audit_log` Tabelle existiert
   - Kein Code schreibt jemals in diese Tabelle
   - Keine Moeglichkeit nachzuvollziehen wer wann was getan hat

4. **LLM-Transparenz fehlt**
   - Nutzer sehen nicht welche Daten an OpenAI gesendet werden
   - Kein Hinweis auf Datenverarbeitung durch Dritte
   - Kein Opt-in/Opt-out pro Agent

**Verbesserungen:**

1. **Datenkategorien im Schema hinterlegen**
   - Markierung personenbezogener Felder
   - Automatische Anonymisierung fuer Logs und Analytics

2. **Transparenz-Dashboard**
   - Echtzeit-Anzeige: "Diese Daten wurden an [OpenAI/Ollama] gesendet"
   - Protokoll aller LLM-Aufrufe mit Zeitstempel
   - Konfigurierbare Datenmaskierung vor dem LLM-Aufruf

3. **Consent-Management**
   - Einwilligungsdialog beim ersten Agent-Start
   - Granulare Kontrolle: welcher Agent darf auf welche Datenquelle zugreifen
   - Widerrufbarkeit der Einwilligung

---

## 7. Perspektive: Designer und UX-Experten

### Was sie sehen: Funktionales Grundgeruest ohne Nutzererlebnis

**Probleme:**

1. **Barrierefreiheit: Null**
   - Kein einziges `aria-*` Attribut im gesamten Frontend
   - Keine `role` Attribute
   - Keine Tastaturnavigation getestet
   - Kein Farbkontrast-Check
   - WCAG 2.1 AA: Nicht erfuellt
   - BFSG (ab 2025): Nicht konform

2. **Kein visuelles Konzept**
   - Kein Logo
   - Kein Farbschema das "deutsch" oder "souveraen" transportiert
   - Generischer shadcn/ui Look -- nicht unterscheidbar von tausend anderen Apps

3. **Mobile nicht bedacht**
   - Responsive Design nicht getestet
   - Sidebar-Navigation auf kleinen Bildschirmen unbrauchbar

4. **Fehlendes Nutzer-Feedback**
   - Keine Loading-States (nur "Lade..." Text)
   - Keine Erfolgs-/Fehlermeldungen nach Aktionen
   - Kein leerer Zustand mit hilfreichen Hinweisen
   - Kein Onboarding

**Verbesserungen:**

1. **Barrierefreiheit als Grundanforderung:**
   - `aria-label` auf alle interaktiven Elemente
   - Tastaturnavigation durchgaengig
   - Farbkontrast mindestens WCAG AA (4.5:1)
   - Screen-Reader-Kompatibilitaet testen
   - eslint-plugin-jsx-a11y integrieren

2. **Design-System entwickeln:**
   - Eigenes Farbschema (deutsch, vertrauenswuerdig, professionell)
   - Logo und Icon-Set
   - Konsistente Typographie
   - Illustration-Stil fuer leere Zustaende

3. **UX-Flows definieren:**
   - Erster Start: Was sieht ein neuer Nutzer?
   - Ersten Agenten starten: Wie wenige Klicks braucht es?
   - Feedback geben: Wie einfach ist es?

---

## 8. Perspektive: DevOps und Betrieb

### Was sie sehen: Entwicklungsumgebung ohne Produktionsreife

**Fehlende Betriebsartefakte:**

| Artefakt | Status | Dringlichkeit |
|----------|--------|---------------|
| Dockerfile | Fehlt | Hoch |
| docker-compose.yml | Fehlt | Hoch |
| CI/CD Pipeline (GitHub Actions) | Fehlt | Kritisch |
| Reverse-Proxy-Config (nginx) | Fehlt | Mittel |
| TLS/HTTPS-Setup | Fehlt | Hoch |
| Monitoring (Health Checks, Metriken) | Nur /api/health | Mittel |
| Logging (strukturiert, JSON) | Nur console.log | Mittel |
| Backup-Strategie fuer SQLite | Fehlt | Hoch |
| Systemd Service File | Fehlt | Niedrig |
| .nvmrc | Fehlt | Niedrig |

**Sicherheitsluecken im Betrieb:**

1. **CORS fest auf localhost** -- In Produktion nicht nutzbar
2. **Kein Rate Limiting** -- Auth-Endpunkte anfaellig fuer Brute-Force
3. **Kein Request Size Limit** -- Potenzial fuer DoS
4. **Session-Management im Arbeitsspeicher** -- Geht bei Neustart verloren
5. **Kein HTTPS** -- Passwoerter im Klartext ueber das Netzwerk

**Verbesserungen:**

1. **Produktions-Setup:**
   - `Dockerfile` und `docker-compose.yml` (API + Web)
   - Umgebungsvariablen fuer CORS, TLS, Log-Format
   - SQLite-Backup-Script (cron-basiert)
   - Health-Check der tatsaechlich Datenbank und LLM-Verbindung prueft

2. **CI/CD:**
   - GitHub Actions: Lint, Typecheck, Test bei jedem PR
   - Automatischer Build-Check fuer alle Packages
   - Dependency-Security-Scan (npm audit, Dependabot)

3. **Monitoring:**
   - Strukturiertes JSON-Logging
   - Metriken-Endpunkt (/api/metrics)
   - Error-Tracking-Integration (optional: Sentry)

---

## 9. Community und Crowd-Intelligenz

### Aktuell: Keine Infrastruktur fuer Gemeinschaft

Das Projekt will Community-Beitraege -- hat aber keine Werkzeuge dafuer:

**Was fehlt fuer Community-Beteiligung:**

1. **Kein strukturierter Weg Ideen einzubringen**
   - GitHub Issues ohne Templates sind eine Huerde
   - Keine Kategorien (Agent-Idee, Workflow-Vorschlag, Feedback, Bug)
   - Keine Abstimmungsmoeglichkeit (welche Idee ist am wichtigsten?)

2. **Keine sichtbare Aktivitaet**
   - Kein Changelog
   - Kein Blog / Devlog
   - Kein "Was gibt's Neues?" in der App
   - Keine Roadmap die oeffentlich einsehbar und kommentierbar ist

3. **Keine niedrigschwelligen Einstiegspunkte**
   - Keine `good-first-issue` Labels
   - Keine markierten "Help Wanted" Issues
   - Kein Hacktoberfest-freundliches Setup

### Verbesserungen fuer Crowd-Intelligenz:

**A) Strukturierte Ideensammlung**

```
.github/
├── ISSUE_TEMPLATE/
│   ├── agent-idee.yml          # "Ich wuensche mir einen Agenten der..."
│   ├── workflow-vorschlag.yml  # "In meinem Buero mache ich taeglich..."
│   ├── bug-report.yml          # Standardmaessiger Bug-Report
│   ├── feature-request.yml     # Feature-Wunsch
│   └── feedback.yml            # Allgemeines Feedback
├── PULL_REQUEST_TEMPLATE.md
├── DISCUSSION_CATEGORIES.yml   # GitHub Discussions aktivieren
└── workflows/
    ├── ci.yml                  # Lint + Test + Typecheck
    └── label-issues.yml        # Automatisches Labeling
```

**B) Feedback-Mechanismen in der App**

- "Was denkst du?" Button in der Sidebar
- Nach jeder Agent-Interaktion: "War das hilfreich?" (Daumen hoch/runter)
- Monatlicher "Welchen Agenten wuenschst du dir?" Dialog
- Anonyme Nutzungsstatistiken (Opt-in, DSGVO-konform)

**C) Oeffentliche Roadmap**

- GitHub Projects Board: "Was kommt als naechstes?"
- Community-Abstimmung ueber naechste Features
- Transparente Entscheidungsdokumentation (ADRs -- Architecture Decision Records)

**D) Wissensaustausch foerdern**

- `docs/workflows/` -- Gesammelte Buero-Workflows die als Agent-Vorlage dienen
- "Agent des Monats" -- Community-entwickelte Agenten hervorheben
- Blog-Serie: "Wie KI meinen Bueroalltag veraendert" -- Erfahrungsberichte sammeln

---

## 10. Technische Schulden und Luecken

### A) Agenten funktionieren nicht

Der gravierendste Mangel: Kein einziger Agent kann tatsaechlich ausgefuehrt werden.

- Tools sind Stubs (geben hartcodierte Werte zurueck)
- Kein API-Endpunkt zum Ausfuehren eines Agenten (`POST /api/agents/:type/run` fehlt)
- Kein Streaming-Endpunkt (`GET /api/agents/:id/stream` fehlt)
- Frontend kann Agenten nur anzeigen, nicht starten
- Chat-Interface fehlt komplett

### B) Sicherheitsluecken

| Problem | Schwere | Beschreibung |
|---------|---------|--------------|
| Keine Input-Validierung | Hoch | Tasks, Workspaces, Integrations-Routen validieren keine Eingaben |
| Auth auf den meisten Routen fehlt | Hoch | Nur Auth-Routen pruefen die Sitzung, alles andere ist offen |
| Keine Datenisolation | Hoch | Jeder Nutzer kann alle Workspaces/Tasks sehen |
| Session im RAM | Mittel | Neustart = alle Sitzungen verloren |
| CORS hartcodiert | Mittel | Nicht produktionstauglich |
| Kein Rate Limiting | Mittel | Brute-Force auf Login moeglich |
| Keine E-Mail-Verifizierung | Niedrig | Registrierung ohne Bestaetigung |

### C) Fehlende Seiten und Routen

- `/integrations` -- Sidebar verlinkt, Route fehlt in `app.tsx`
- `/agents/:type` -- Detail-Ansicht eines Agenten fehlt
- Kein Login/Register-Seite (Auth-Store existiert, aber keine UI)
- Kein 404-Seite

### D) Typ-Sicherheit

- `AgentRunner` nutzt Duck-Typing statt LangChain-Typen
- JSON-Daten aus der Datenbank werden nicht validiert
- Config-Objekte (gespeichert als JSON) werden unsicher geladen

---

## 11. Priorisierte Massnahmenliste

### Sofort (Woche 1-2)

1. **CONTRIBUTING.md und CODE_OF_CONDUCT.md erstellen**
   -- Ohne das kann niemand beitragen.

2. **GitHub Issue Templates einrichten**
   -- Agent-Idee, Feedback, Bug Report, Feature Request.

3. **CI/CD Pipeline (GitHub Actions)**
   -- Lint + Typecheck bei jedem PR. Vertrauen schaffen.

4. **Agent-Ausfuehrungs-Endpunkt implementieren**
   -- `POST /api/agents/:type/run` -- das Projekt braucht ein funktionierendes Feature.

5. **DSGVO-Transparenz-Hinweis in der UI**
   -- Sichtbar machen welcher LLM-Provider aktiv ist und wohin Daten fliessen.

### Kurzfristig (Woche 3-6)

6. **Ersten Agent end-to-end zum Laufen bringen**
   -- Mail Kaiser: Zusammenfassung einer E-Mail. Ein echter, funktionierender Workflow.

7. **Auth-Middleware auf alle geschuetzten Routen**
   -- Datenisolation pro Nutzer/Workspace.

8. **Grundlegende Tests**
   -- Mindestens Agent Core, API Health, Database Client.

9. **Agenten konsequent als "Kaiser" benennen**
   -- Termin Kaiser, Bericht Kaiser statt englische Namen.

10. **Login/Register UI**
    -- Ohne Auth-UI kein nutzbarer Prototyp.

### Mittelfristig (Monat 2-3)

11. **Docker-Setup und Deployment-Guide**
12. **Barrierefreiheit (WCAG AA Grundlagen)**
13. **Datenschutz-Dokumentation (DSFA, VVT)**
14. **Oeffentliche Roadmap (GitHub Projects)**
15. **Landing Page / Webseite**
16. **Audit-Log tatsaechlich befuellen**
17. **Session-Persistierung (Datenbank statt RAM)**
18. **Internationalisierung fertig integrieren (i18n Framework)**

### Langfristig (Monat 4+)

19. **Outlook/Gmail Integration implementieren**
20. **Betriebsrat-Leitfaden**
21. **Plugin-System fuer Community-Agenten**
22. **Verschluesselung der lokalen Datenbank**
23. **AI Act Einordnung**
24. **Agent-Marketplace Konzept**

---

## 12. Offene Fragen an die Community

Diese Fragen sind bewusst offen formuliert. Wir wollen Diskussion, nicht nur Antworten.

### Identitaet

> Sollen alle Agenten "Kaiser" im Namen tragen? Oder ist das zu viel?
> Wie stark soll der "deutsche Charakter" in der UI sichtbar sein?

### Datenschutz

> Soll Desk Kaiser bei Nutzung von Cloud-LLMs aktiv warnen?
> Wie weit soll die Datenmaskierung gehen bevor Texte an ein LLM gesendet werden?
> Brauchen wir einen "Paranoia-Modus" der nur lokale LLMs erlaubt?

### Agenten

> Welche drei Agenten nach Mail/Termin/Bericht wuerdet ihr als naechstes bauen?
> Wie viel soll ein Agent automatisch tun vs. nur vorschlagen?
> Sollen Agenten untereinander kommunizieren koennen?

### Community

> Wo wuerdet ihr am liebsten diskutieren? GitHub Discussions? Discord? Forum?
> Wuerdet ihr Buero-Workflows dokumentieren wenn es eine einfache Vorlage gaebe?
> Was wuerde euch motivieren einen eigenen Agenten zu entwickeln?

### Technik

> SQLite reicht fuer Einzelnutzer. Ab wann brauchen wir PostgreSQL?
> Soll die Webseite getrennt vom Projekt leben oder im Monorepo bleiben?
> Wie wichtig ist euch Mobile (Smartphone/Tablet)?

---

*Dieses Dokument ist ein lebendiges Arbeitspapier. Ergaenzungen, Korrekturen und
Widerspruch sind ausdruecklich erwuenscht. Erstelle ein Issue oder einen PR.*

*Desk Kaiser -- Deine Daten. Deine Agenten. Dein Kaiser.*
