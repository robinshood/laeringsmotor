# Arkitekturvalg og avhengigheter (DECISIONS.md)

Hver avhengighet og hvert større arkitekturvalg dokumenteres med én linje (R7).

## Python-avhengigheter

- `fastapi`: Lett og veldokumentert webrammeverk for lokal server på 127.0.0.1:8765.
- `uvicorn`: ASGI-server for å kjøre FastAPI i én lokal prosess.
- `jinja2`: HTML-maler på serversiden uten frontend-byggesteg.
- `python-multipart`: Nødvendig i FastAPI for filopplasting (diplomer og LinkedIn CSV).
- `pyyaml`: Leser startdata (`courses.seed.yaml`, `papers.seed.yaml`, `models.yaml`, `radar_sources.yaml`, `evals/cases.yaml`) og wiki-frontmatter.
- `httpx`: HTTP-klient for kildehenting, arXiv-verifisering, radar og tynne LLM-kall uten store SDK-er.
- `python-dotenv`: Leser API-nøkler og leverandørvalg fra `.env`.
- `yt-dlp`: Henter kvalifiserte YouTube-videometadata (engasjement, tittel, lenke, varighet) til kurs, sertifiseringer og læringsmoduler.
- `pytest` (dev): Kjører enhetstester, integrasjonstester og røyktester for Robins agentløkke.
- `pytest-playwright` (dev): Nettlesertester for 3D-læringsmaskiner og UI på 1440x900 og 390x700 (godkjent av eier i EIER-spørsmål 5; kun i dev/test, ikke kjøretid eller bygg).
- `ruff` (dev): Rask formatering og linting av Python-kode (brukes i PostToolUse-hook).

## Arkitekturbeslutninger

- **SQLite med FTS5:** Én lokal databasefil med innebygd fulltekstsøk og ingen ekstern databasemotor.
- **Lokal HTMX + ren CSS:** Ingen Node-avhengighet; HTMX lagres lokalt i `app/static/` slik at lokal app virker uten nett.
- **Tynt leverandørlag med `httpx`:** Støtter `anthropic`, `google`, `openai_compat` (lokal modell) og `none` (offline demo) uten tunge leverandør-SDK-er.
- **Statisk GitHub Pages-eksport (`site/`):** Genereres av `scripts/build_site.py` fra de samme YAML-dataene, wiki-filene og CSS-designet. Bruker `localStorage` i nettleseren for kursstatus, drill, diplomliste og valgfritt lokalt API-nøkkelfelt (ingen hemmeligheter lagres i repoet).
- **MCP over stdio JSON-RPC 2.0:** Implementert direkte med Python standardbibliotek i `scripts/mcp_server.py` for å unngå ekstra avhengigheter (R7).
- **Designsystem:** Basert på Robins vedlagte Figma-bilder (Ruri Lapis Lazuli-palett `#19213D`, `#3E60BC`, `#87AEDE`, `#E4E8E4`, mørk ikonstripe og frostet glass-UI), da `ett-capital-design` ikke var installert.
