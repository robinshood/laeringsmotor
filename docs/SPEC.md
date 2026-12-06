# Spesifikasjon: Læringsmotor

Versjon 1.0 (arkivert fra BYGGEINSTRUKS, 5. desember 2026).

## Mål og resultatmål

Læringsmotor driver fremdriften til et definert kunnskapsnivå i anvendt AI, med frist 26. februar 2027 for tre resultatmål:

1. Én agent kodet av Robin selv (`agent/loop.py`).
2. Ett eval-sett med 15 testtilfeller (`evals/cases.yaml`), kjørt før og etter hver endring.
3. Én bestått sertifisering.

Kjernefunksjoner:
1. Relevante kurs og sertifiseringer i ett UI med hurtiglenker og filtre.
2. Fremdrift, poengsum (innsats) og nivå per modul (dokumentert kunnskap via drill).
3. Spør og svar mot en lokal kunnskapsbase etter Karpathys LLM Wiki-mønster, pluss minnelag (profil, elevmodell, episodisk og semantisk minne).
4. Varsling ved gratis kurs fra toppuniversiteter og ukentlig sammendrag av artikler og brikkenyheter.
5. Diplom- og sertifikatsamling med CSV-import fra LinkedIn og ferdige "Legg til på profil"-lenker.
6. Kalkulator for lokal drift mot API, lokal MCP-server, og statisk GitHub Pages-eksport fra samme data og design.

## Arkitektur og datamodell

- **Backend:** FastAPI + Uvicorn på `127.0.0.1:8765`, Jinja2 og lokal HTMX.
- **Database:** SQLite med FTS5 (`data/laeringsmotor.db`) med tabellene `courses`, `course_progress`, `concepts`, `mastery`, `drill_items`, `errors`, `credentials`, `radar_items`, `points_ledger`, `eval_runs`, `llm_calls`.
- **LLM Wiki:** Uforanderlige råkilder i `raw/`, redigerbare markdown-sider i `wiki/` (`index.md`, `log.md`, `concepts/`, `entities/`, `comparisons/`, `source-summaries/`, `_meta/`).
- **Minnelag:** `memory/profile.md`, `memory/sessions/ÅÅÅÅ-MM-DD.md`, `mastery` og `errors` bak adaptergrensesnittet `memory/adapter.py` (`remember`, `recall`, `forget`).
- **Repetisjon:** Intervaller på 1, 3, 7, 16 og 35 dager. Feil svar sender begrepet tilbake til 1 dag. Nivå per modul = andel begreper med mestring >= 0,8 etter drill på minst to ulike dager.
- **Stoppregel:** Hvis `agent/loop.py` ikke består røyktesten innen 1. januar 2027, viser forsiden forslag til kutt.
- **Design:** Ruri Lapis Lazuli (`#19213D`, `#3E60BC`, `#87AEDE`, `#E4E8E4`) med mørk ikonstripe, frostet glass-estetikk og pill-knapper basert på Robins Figma-referanser.
