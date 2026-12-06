# Læringsmotor

Lokal læringsapp på Ubuntu (FastAPI, SQLite FTS5, Jinja2, HTMX) med tilhørende statisk GitHub Pages-utgave bygget fra de samme dataene, wikien og Ruri Lapis Lazuli-designet.

## Kom i gang lokalt (maks 3 steg, R8)

1. Klon repoet: `git clone https://github.com/robinshood/laeringsmotor.git && cd laeringsmotor`
2. Installer miljø, database, systemd-timer og app-ikon: `./install.sh`
3. Start appen: `./start.sh` (åpner `http://127.0.0.1:8765/`)

## Innhold

- **7 hovedsider + kalkulator:** Hjem, Kurskatalog (21 kurs og sertifiseringer), Moduler og LLM Wiki (M01 til M15), Spør (med minnelag og kilde-ID), Drill og feilbank (1/3/7/16/35 dagers repetisjon), Diplomer med LinkedIn CSV-import og "Legg til på profil"-lenker, Radar med kostlogg, samt kalkulator for lokal maskinvare mot sky-API.
- **Robins egne filer (R1):** `agent/loop.py` (stubb med 5 hint i `agent/HINTS.md`) og `evals/cases.yaml` (2 eksempler + 13 tomme plasser). Agentmodus i Spør låses automatisk opp når `tests/test_agent_smoke.py` består.
- **Lokal MCP-server:** `uv run python scripts/mcp_server.py` eksponerer `search_wiki`, `get_progress` og `log_error` over stdio JSON-RPC 2.0.
- **Statisk GitHub Pages-utgave:** `uv run python scripts/build_site.py` bygger `site/dist/`, som publiseres automatisk av `.github/workflows/pages.yml`.

## Kommandoer

- Tester: `uv run pytest -q`
- Evals: `uv run python evals/run.py`
- Wiki-lint: `uv run python scripts/lint.py`
- Verifiser arXiv-kilder: `uv run python scripts/fetch_source.py --verify-arxiv`
- Radar: `uv run python scripts/radar.py`
