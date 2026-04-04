# Deployment & HTTPS Guide

## Docker-Deployment

### Schnellstart

```bash
# Repository klonen
git clone <repo-url>
cd desk-kaiser

# .env Datei erstellen
cp .env.example .env
# AI_PROVIDER, API-Keys etc. anpassen

# Starten
docker compose up -d

# Ollama-Modell laden (einmalig)
docker compose exec ollama ollama pull llama3.1
```

Die Anwendung ist dann erreichbar unter:
- **Web-App**: http://localhost:5173
- **API**: http://localhost:3000
- **Ollama**: http://localhost:11434

### Umgebungsvariablen

| Variable | Standard | Beschreibung |
|----------|----------|--------------|
| `AI_PROVIDER` | `ollama` | `ollama`, `openai`, oder `azure-openai` |
| `OLLAMA_BASE_URL` | `http://ollama:11434` | Ollama Endpunkt |
| `OLLAMA_MODEL` | `llama3.1` | Modellname |
| `OPENAI_API_KEY` | — | OpenAI API-Schluessel |
| `CORS_ORIGINS` | `http://localhost:5173` | Erlaubte CORS-Origins (kommagetrennt) |
| `PORT` | `3000` | API-Port |
| `DB_PATH` | `./data/desk-kaiser.db` | SQLite-Datenbankpfad |

---

## HTTPS Einrichten

### Option 1: Reverse Proxy mit Caddy (empfohlen)

Caddy stellt automatisch Let's Encrypt-Zertifikate aus.

```bash
# Caddyfile erstellen
cat > Caddyfile <<EOF
desk-kaiser.example.com {
    handle /api/* {
        reverse_proxy api:3000
    }
    handle {
        reverse_proxy web:80
    }
}
EOF

# docker-compose.override.yml
cat > docker-compose.override.yml <<EOF
services:
  caddy:
    image: caddy:2-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy-data:/data
    depends_on:
      - api
      - web

volumes:
  caddy-data:
EOF

docker compose up -d
```

### Option 2: Nginx mit Let's Encrypt

```bash
# Certbot installieren
apt install certbot python3-certbot-nginx

# Zertifikat erstellen
certbot --nginx -d desk-kaiser.example.com

# Nginx-Konfiguration
server {
    listen 443 ssl;
    server_name desk-kaiser.example.com;

    ssl_certificate /etc/letsencrypt/live/desk-kaiser.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/desk-kaiser.example.com/privkey.pem;

    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://localhost:5173;
    }
}
```

### Option 3: Tauri Desktop App

Die Tauri Desktop-App kommuniziert direkt mit der lokalen API. HTTPS ist fuer lokale Nutzung nicht erforderlich, da alle Daten auf dem Rechner bleiben.

Fuer Netzwerk-Deployment (API auf einem anderen Rechner) HTTPS wie oben beschrieben einrichten und `CORS_ORIGINS` anpassen:

```env
CORS_ORIGINS=https://desk-kaiser.example.com
```

---

## Datensicherung

```bash
# SQLite-Datenbank sichern
docker compose exec api cp /app/data/desk-kaiser.db /app/data/backup-$(date +%Y%m%d).db

# Oder: Volume direkt sichern
docker run --rm -v desk-kaiser_desk-kaiser-data:/data -v $(pwd):/backup alpine \
  tar czf /backup/desk-kaiser-backup.tar.gz -C /data .
```

## Datenschutz-Hinweise

- **Ollama** (Standard): Alle Daten bleiben vollstaendig lokal
- **OpenAI**: Daten werden an OpenAI-Server (USA) gesendet
- **Azure OpenAI**: Daten werden an Microsoft gesendet (EU-Region konfigurierbar)

Fuer DSGVO-konformen Betrieb wird **Ollama** empfohlen.
