# Faser og beviskrav (FASER.md)

Oversikt over faser, mål og verifiserbare beviskrav.

| Fase | Innhold | Beviskrav |
|---|---|---|
| 0 | Del byggeinstruks, repo, `install.sh`, sju sider, database, hooks, stubber i `agent/loop.py` og `evals/cases.yaml`, to virkende verktøy, røyktester | `uv run pytest -q` (kun røyktestene feiler), HTTP 200 på `/`, hook-validering uten feil, rent git-tre, kun stubber i `agent/loop.py` |
| 1 | Kurskatalog, filtre, fremdrift, poeng, nivå, forside | HTTP-statussjekk av kurs-URL-er, beståtte katalogtester, fungerende forside og kurskatalog |
| 2 | Hentescript (`raw/`), ingest, lint, verifisering av arXiv-ID-er, wiki-sider for M08, M11, M09, M01, M02 | Tabell arXiv-ID mot verifisert tittel, lint-rapport uten feil, antall sider og drillspørsmål |
| 3 | Spør (enkeltkall med kilder og tutorregler), Drill, feilbank, minnelag, `llm_calls`-kostlogg | Spørsmål med kildesitering, fullført drillrunde med mestringsoppdatering, logg i `llm_calls` |
| Port | Robins løkke i `agent/loop.py` består `tests/test_agent_smoke.py` | Kjøres av Robin. Appen låser automatisk opp agentmodus når røyktestene består. |
| 4 | Radar (`scripts/radar.py`), systemd brukertimer, `notify-send`, radarinnboks med ett-klikks godkjenning | Genererte systemd-filer, vellykket radarkjøring og testvarsel, funn i radarinnboks |
| 5 | Diplomer, opplasting, LinkedIn "Legg til på profil"-lenker, `Certifications.csv`-import | Gyldig URL-kodet LinkedIn-lenke, verifisert CSV-import uten duplikater |
| 6 | Resten av pensum (M03 til M07, M10, M12 til M15), kalkulator (lokal mot API), MCP-server, agentmodus i Spør | Full wiki-lint, kalkulator med kilder og `as_of`, MCP `tools/list`-utskrift |
| Pages | Statisk produksjonsversjon bygget fra samme kilder og publisert live på GitHub Pages | `scripts/build_site.py` bygger uten feil, GitHub Actions deploy grønn, live URL svarer HTTP 200 |
