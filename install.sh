#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "[1/3] Setter opp Python-miljø med uv..."
if ! command -v uv >/dev/null 2>&1; then
  echo "Feil: uv er ikke installert. Installer uv først fra https://docs.astral.sh/uv/"
  exit 1
fi
uv sync --quiet

if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp .env.example .env
fi

echo "[2/3] Initialiserer SQLite-database og startdata..."
uv run python -m app.seed

echo "[3/3] Klargjør systemd brukerenheter og skrivebordsikon..."
SYSTEMD_DIR="${HOME}/.config/systemd/user"
APP_DIR="${HOME}/.local/share/applications"
mkdir -p "$SYSTEMD_DIR" "$APP_DIR"

cat > "${SYSTEMD_DIR}/laeringsmotor.service" <<EOF
[Unit]
Description=Læringsmotor lokal webapp
After=network.target

[Service]
Type=simple
WorkingDirectory=${ROOT_DIR}
ExecStart=${ROOT_DIR}/start.sh --no-browser
Restart=on-failure

[Install]
WantedBy=default.target
EOF

cat > "${SYSTEMD_DIR}/laeringsmotor-radar.service" <<EOF
[Unit]
Description=Læringsmotor radar-skanning

[Service]
Type=oneshot
WorkingDirectory=${ROOT_DIR}
ExecStart=$(command -v uv) run python scripts/radar.py
EOF

cat > "${SYSTEMD_DIR}/laeringsmotor-radar.timer" <<EOF
[Unit]
Description=Daglig radarkjøring for Læringsmotor

[Timer]
OnCalendar=daily
Persistent=true

[Install]
WantedBy=timers.target
EOF

cat > "${APP_DIR}/laeringsmotor.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Læringsmotor
Comment=Lokal læringsapp for anvendt AI
Exec=${ROOT_DIR}/start.sh
Terminal=false
Categories=Education;Development;
EOF

if command -v systemctl >/dev/null 2>&1; then
  systemctl --user daemon-reload || true
  systemctl --user enable --now laeringsmotor-radar.timer || true
fi

echo "Ferdig! Start appen med ./start.sh eller åpne Læringsmotor fra appmenyen."
