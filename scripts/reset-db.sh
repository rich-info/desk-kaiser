#!/bin/bash
set -e

echo "=== Datenbank zuruecksetzen ==="

rm -f data/desk-kaiser.sqlite
echo "SQLite-Datei geloescht."

pnpm --filter @desk-kaiser/database db:generate
pnpm --filter @desk-kaiser/database db:migrate

echo "Datenbank neu erstellt."
