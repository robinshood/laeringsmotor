#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

HOST="${LAERINGSMOTOR_HOST:-127.0.0.1}"
PORT="${LAERINGSMOTOR_PORT:-8765}"
URL="http://${HOST}:${PORT}/"

if [ "${1:-}" != "--no-browser" ] && command -v xdg-open >/dev/null 2>&1; then
  (sleep 1 && xdg-open "$URL" >/dev/null 2>&1 || true) &
fi

exec uv run uvicorn app.main:app --host "$HOST" --port "$PORT"
