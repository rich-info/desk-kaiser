#!/bin/bash
set -e

echo "=== Desk Kaiser Setup ==="
echo ""

# Install dependencies
echo "Installing dependencies..."
pnpm install

# Copy env file if not exists
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from .env.example - bitte API Keys eintragen!"
fi

# Create data directory
mkdir -p data

# Generate database migrations
echo "Generating database migrations..."
pnpm --filter @desk-kaiser/database db:generate

# Run migrations
echo "Running migrations..."
pnpm --filter @desk-kaiser/database db:migrate

echo ""
echo "=== Setup abgeschlossen ==="
echo "Starte mit: pnpm dev"
