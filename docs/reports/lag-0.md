# Rapport: Lag 0 (Rettinger og grunnmur)

Dato: 2026-12-06.
Grunnlag: `docs/handoff/laeringsmotor/OPPDRAG.md` del 4 (Lag 0, punkt 1 til 9) samt installasjon av `yt-dlp`.

## Hva som ble bygget og rettet

1. **Handoff-pakke og skill-speil (punkt 9):** Kopierte hele pakken til `docs/handoff/laeringsmotor/`, og la `learning-machine/` (inkludert `SKILL.md` og `referanse-motor.webp`) i både `.agents/skills/learning-machine/` (fasit) og `.claude/skills/learning-machine/`.
2. **`read_page` på frontmatter-`id` (punkt 1):** Endret `agent/tools.py` slik at `read_page` slår opp på eksakt frontmatter-`id` først, deretter relativ sti eller filnavnstamme. `comparison-memory-layers` og `source-s001` finnes nå direkte.
3. **`/spor/lagre-sammenligning` (punkt 2):** Fjernet standardkilden `S022` begge steder, nekter overskriving med HTTP 409, merker avsnitt uten kilde-ID med `[needs new evidence]` (R3), og kaller `index_wiki_to_db` umiddelbart.
4. **Ren og utvidet lint (punkt 3):** Delte `scripts/lint.py` i ren `check_wiki_lint()` (skriver ikke til disk) og `write_lint_report()` (skriver kun til `<wiki_dir>/_meta/open-questions.md`). Godtar tom `sources: []` når brødteksten har `[needs new evidence]`, og melder avsnitt uten `[S###]` eller `[needs new evidence]` som funn. Oppdaterte `tests/test_app.py` til å teste mot midlertidig wiki.
5. **`next_source_id()` og `sources.md` (punkt 4):** `scripts/fetch_source.py` leser nå høyeste ID fra både `raw/` og `wiki/_meta/sources.md` (gir `S028`). Rettet `wiki/_meta/sources.md` til 6 konsistente kolonner uten dobbeltrad for `S001`.
6. **Intern lenkeoppløsning for wiki og Pages (punkt 5):** `simple_markdown_html` i `app/main.py` og `scripts/build_site.py` løser nå `.md`-lenker til målfilens frontmatter-`id` (f.eks. `comparison-memory-layers`) i stedet for filnavnstammen.
7. **SQLite WAL og `busy_timeout` (punkt 6):** Satt `PRAGMA journal_mode = WAL` og `PRAGMA busy_timeout = 10000` i `app/db.py`.
8. **Migrasjonskjører med `user_version` (punkt 7):** La inn `_apply_migrations` i `app/db.py` med `SCHEMA_VERSION = 1` som oppgraderer eksisterende `user_version = 0`-databaser uten datatap.
9. **Loopback-sperre (punkt 8, R4):** `start.sh` nekter nå oppstart på ikke-loopback `LAERINGSMOTOR_HOST`. I tillegg blokkerer middleware i `app/main.py` skrivende metoder og `/mcp` med HTTP 403 når prosessen er bundet til ikke-loopback (f.eks. `uvicorn --host 0.0.0.0`) eller klientadressen ikke er loopback.
10. **Installasjon av `yt-dlp`:** Lagt til `yt-dlp @ git+https://github.com/yt-dlp/yt-dlp.git` (`2026.12.06`) via `uv add` og dokumentert med én linje i `docs/DECISIONS.md` (R7).

## Hva som ble testet og resultater

- `uv run pytest -q --ignore=tests/test_agent_smoke.py`: **16 passed** (`tests/test_app.py` 7 tester + `tests/test_lag0.py` 9 dedikerte tester for hvert Lag 0-punkt, inkludert to samtidige SQLite-skrivere, `start.sh` med `0.0.0.0` og ekte `uvicorn --host 0.0.0.0` som returnerte HTTP 403).
- `uv run pytest -q tests/test_agent_smoke.py`: **3 failed** (som krevd av R1; `agent/loop.py` og `evals/cases.yaml` er urørt).
- `uv run ruff check .`: **All checks passed!**
- `uv run python scripts/lint.py`: **18 sider | foreldreløse=0 | uten kilde=0 | usiterte avsnitt=0 | døde lenker=0 | utdatert=0**.
- `uv run python scripts/build_site.py`: bygget rent til `site/dist`.
- `uv run yt-dlp --version`: `2026.12.06`.

## Målte tall

- Testkjøring (16 tester inkl. live Uvicorn-prosess): 3,58 s.
- Byggstørrelse `site/dist/`: 18 wikisider, 21 kurs, 29 drillspørsmål.
- Tegnekall / trekanter / SSE-latens: ikke relevant i Lag 0 (ingen 3D eller SSE ennå).

## Avvik fra dokumentene

- **Installasjon av `yt-dlp` i Lag 0:** Eier ba uttrykkelig om å installere `https://github.com/yt-dlp/yt-dlp.git` nå. Avhengigheten er dokumentert i `docs/DECISIONS.md` (R7) uten å endre UI eller bryte noen Lag 0-krav.
- **Motsigelse meldt (`AGENTS.md` mot nytt ønske fra eier):** `AGENTS.md` krever fortsatt norsk bokmål i prosa og UI, mens eier nå har bedt om engelsk språk, mørkt tema som standard, nye nivå-kategorier og gamifisert YouTube-læringsmodul. Ingen av disse UI- og språkendringene er utført i Lag 0 i påvente av eiers svar og skjermbildegodkjenning.

## Antakelser som fortsatt står

- GitHub Pages ligger på prosjektside-understi `https://robinshood.github.io/laeringsmotor/` (verifisert HTTP 200 i forrige økt).
- Nettlesertester (Lag 1b) krever `pytest-playwright` + Chromium (avventer EIER-spørsmål 5).
- `raw/` har kun `S001.txt`; øvrige kilder hentes med `fetch_source.py` før tall fra dem merkes `verified`.

## Spørsmål til eier før videre arbeid

- Skal `AGENTS.md` oppdateres til **engelsk språk** i UI/prosa og **mørkt tema som standard (lyst som alternativ)** før Lag 1?
- Godkjenner du foreslåtte modul-kategorier (`Foundations`, `Practitioner`, `Senior Engineer`, `Lead Architect`, `Principal / Expert`), og vil du se skjermbilde/skisse av designforbedringene (mørkt tema + gamifisert YouTube-læringsmodul + 3D-maskin) før kodeendring?
- **EIER-spørsmål 5 (før Lag 1b):** Sier du ja til `pytest-playwright` (dev-avhengighet med innebygd Node-driver kun i test) + `playwright install chromium`?
- **EIER-spørsmål 3 (før Lag 2a):** Skal agenter kun legge forslag som du godkjenner?
- **EIER-spørsmål 8 (før Lag 3):** Ja eller nei til `mcp` eller `fastmcp` som ny avhengighet?
- **EIER-spørsmål 4, 6 og 7 (før Lag 5):** Følger maskinene Læringsmotors nye mørke/lyse stil, skal `concept-agent-loop` bygges som maskin (nær R1), og hvilke moduler får nye begreper?

Neste steg er å få eiers svar på språk, mørkt tema, EIER-spørsmål 5 og forhåndsvisning av design før vi starter Lag 1a (`concept-kv-cache` modell og fasit).
