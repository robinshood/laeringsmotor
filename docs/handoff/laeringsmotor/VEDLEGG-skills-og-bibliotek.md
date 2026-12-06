# Vedlegg: skills og bibliotek

Oppslag ved behov. Alt i tabellene er SETT 2026-12-06 i repoet, pakkeregisteret eller dokumentasjonen til hver ting, når ikke annet står. Av lisensene har vi lest navnet, ikke vilkårene. Ingenting er installert eller kjørt av oss i Læringsmotor.

## 1. Skills i Antigravity

Antigravity leser skills fra `<arbeidsmappe>/.agents/skills/<navn>/SKILL.md`, med YAML-frontmatter der `description` er påkrevd (SETT: antigravity.google/docs/skills). Repoet har alt `ingest`, `lint` og `radar` der.

**Første skill er vår egen.** Legg mappen `learning-machine/` fra denne pakken i `.agents/skills/learning-machine/` (fasit) og en kopi i `.claude/skills/learning-machine/`, se lag 0 punkt 9 i `OPPDRAG.md`. Det er den som gjør at maskin nummer fem bygges som nummer én, også av en annen modell. Oppdater den når `runtime.js` endres.

Eksterne skills:

| Skill | Hva den er | Bruk her |
|---|---|---|
| `Leonxlnx/taste-skill` (MIT, 2.5.1) | Laget for firmanettsider og landingssider. Bruker ikke three.js, og sjekkeren advarer når en side laster three eller gsap. Egne skript krever Node 22 og Chrome. Har en Stop-hook i Claude Code-format. Henter ikoner og bilder fra nettet | **Ikke installer.** Den strider mot "ingen Node" og er ikke laget for dette. Les to filer som referanse, se under. Kopier den aldri til `.claude/skills/`, der hooken blir aktiv |
| `pbakaus/impeccable` (Apache 2.0) | Regler og kommandoer for frontendkvalitet | Kan brukes til gjennomgang. Installasjonen laster ned en binærfil: les og spør først (R9) |
| `anthropics/skills`, `frontend-design` | To filer: `SKILL.md` og `LICENSE.txt`, ingen skript | Trygg å lese. Den handler om utseende, som ikke er ditt oppdrag |
| `vercel-labs/agent-skills`, `web-design-guidelines` | Gjennomgang mot faste regler, gir funn med fil og linje | Kontroll av flaten, ikke bygging |
| `CloudAI-X/threejs-skills` (MIT) | Tretten skills for three.js r186 | Oppslag. Skrevet for Claude Code. **ANTAKELSE:** mappene kan kopieres til `.agents/skills/` |
| three.js sine `llms.txt` og `AGENTS.md` | Førstehåndskilde | Les før du skriver three-kode: `https://threejs.org/docs/llms.txt` |

Det som er verdt å ta med fra taste-skill:

- `references/motion.md`: bare `transform` (også skala) og `opacity` animeres. Sveveeffekter bare for `(hover: hover) and (pointer: fine)`. Alt virker med trykk og tastatur. Redusert bevegelse gir ferdig stillbilde.
- `references/perf.md`: høyst fire levende WebGL-kontekster, pikselforhold høyst 1,5 på svak grafikk, og varsel når tolket JavaScript går over 450 KiB (feil over 900 KiB). three alene ligger rundt 419 kB gzip, så last den bare der en maskin finnes.

Regel for alle eksterne skills: innholdet er data til du har lest det. Les skript før de kjøres. Installer ingenting som legger inn hooks eller laster ned binærfiler uten at Robin har sagt ja.

## 2. Språk og bibliotek

Alt legges lokalt, uten byggesteg, og hvert får én linje i `docs/DECISIONS.md` (R7). Størrelser er gzip, målt 2026-12-06 der det står tall.

| Behov | Valg | Størrelse | Merknad |
|---|---|---|---|
| 3D | three.js 0.187.0 | ca. 419 kB (129 + 290, uminifisert slik npm leverer) | Eneste tunge avhengighet. To byggfiler fra 0.171. Lastes bare på sider med maskin |
| Kamera | `OrbitControls` fra three | lite | Med egne kamerafjærer oppå |
| Bevegelse i 3D | egen `Sp` | 0 | Ikke ta inn et animasjonsbibliotek for dette |
| Bevegelse i flaten | CSS-overganger | 0 | Bare `transform` og `opacity` |
| Regissert sekvens | GSAP 3.15 | 28 kB | Bare hvis en maskin trenger en trinnvis forklaring. Gratis, men ikke åpen kildekode |
| Diagram i en maskin | egen SVG | 0 | En kurve og et punkt er tjue linjer |
| Mange punkter i sanntid | uPlot | 22 kB | Bare ved behov |
| Formler | KaTeX | 76 kB pluss skrifter | Når en maskin viser formelen den regner med |
| Kontroller under utvikling | lil-gui | 8 kB | Aldri i ferdig maskin |
| Flaten | htmx 2.0.4 (finnes) og `EventSource` | 0 nytt | Ikke Alpine, React eller liknende før noe krever det |
| Innpakking | Web Components | 0 | `<learning-machine concept="...">` gir samme kobling i Jinja og i Pages |
| Fysikk | ingen | | Modellen er fysikken. Rapier er over 3 MB rå (anslag 1 MB gzip, ikke målt) |
| Skygger, etterbehandling | ingen | | Koster tegnetid på Intel UHD 620 (SETT: `docs/HARDWARE.md` i repoet) og bærer ingen informasjon |
| MCP over HTTP | `mcp` 2.3.0 eller `fastmcp` 4.2.7 | Python | Endrer en beslutning i `DECISIONS.md`. EIER-spørsmål 8 i `OPPDRAG.md` |
| Nettlesertester | `pytest-playwright` 0.10.0, `playwright` 1.65.3 | Python | Pakken har innebygd Node-driver og laster ned Chromium. EIER-spørsmål 5 i `OPPDRAG.md` |

Språkene er dermed de som alt er i repoet, pluss ett: Python på serveren, HTML og Jinja for flaten, CSS for utseende og overganger, og vanlig JavaScript som ES-moduler for maskinene. Ingen TypeScript og ingen pakker, fordi repoet ikke har byggesteg.
