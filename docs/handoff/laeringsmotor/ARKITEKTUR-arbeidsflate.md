# Arkitektur: arbeidsflaten og agentene

Denne filen gjelder lag 2 til 4 i `OPPDRAG.md`. Den beskriver hvordan flaten er bygget teknisk, ikke hvordan den ser ut. Regler i `AGENTS.md` gjelder foran denne filen.

Merking: **SETT** er lest i kilde 2026-12-06 og ikke kjørt av oss. **ANTAKELSE** er vår slutning. **EIER** må Robin avgjøre.

## 1. Prinsippet

Et vanlig dashbord leser fra en database og viser kort. Her er flaten **en visning av en hendelseslogg som både mennesker og agenter skriver til**, og hver ting på flaten er noe en aktør kan handle på. Det er forskjellen på et dashbord med en chat ved siden av, og en arbeidsflate.

```
                 ┌────────────── nettleser (Robin) ───────────────┐
                 │  arbeidsflate  ·  wikiside  ·  maskin (3D)      │
                 └──────▲───────────────────────────────┬─────────┘
                    SSE │ hendelser               POST  │ handlinger
┌──────────┐  MCP   ┌───┴───────────────────────────────▼─────────┐
│ agenter  ├───────►│ FastAPI                                      │
│ lokalt   │◄───────┤  /api/v1 (JSON)   /mcp (Streamable HTTP)     │
└──────────┘        │  /events (SSE)    Jinja-sider og HTML-biter  │
┌──────────┐        │        │                                     │
│ Grok     ├─ ─ ─ ─►│   app/core/  (ren forretningslogikk)         │
│ (EIER)   │        │        │                                     │
└──────────┘        │   SQLite: events · tasks · actors            │
                    │           api_tokens · proposals · dagens    │
                    └────────────────────┬─────────────────────────┘
                                         │ godkjent forslag
                                    wiki/  (lint, R3)      raw/ (aldri)
```

Tre ting følger av prinsippet:

1. Det finnes én vei inn for hver handling. HTML-ruten, JSON-ruten og MCP-verktøyet kaller samme funksjon i `app/core/`.
2. Alt som endres, står i loggen med hvem som gjorde det.
3. Agenter foreslår. Mennesket avgjør.

## 2. Data og skriveregler

### 2.1 Tabeller

Nye tabeller legges inn med migrasjonskjøreren fra lag 0.

| Tabell | Felt | Hensikt |
|---|---|---|
| `actors` | `id`, `kind` (`human`, `agent`), `name`, `client`, `created_at` | Hvem gjorde det |
| `api_tokens` | `id`, `actor_id`, `token_hash`, `scopes`, `created_at`, `revoked_at` | Bare hash lagres. Klartekst vises én gang |
| `events` | `seq` (løpenummer), `at`, `actor_id`, `type`, `subject` (for eksempel `task:12`), `payload_json`, `idempotency_key`, `caused_by`, `trace_id` | Sannheten. Bare tillegg |
| `tasks` | `id`, `title`, `body`, `kind`, `concept_id`, `status`, `created_by`, `claimed_by`, `result_json`, `created_at`, `updated_at` | Arbeid |
| `proposals` | `id`, `task_id`, `target_path`, `content`, `sources`, `lint_json`, `status` | Forslag til wiki og maskiner |

Statuser for `tasks`: `submitted`, `working`, `input_required`, `completed`, `failed`, `canceled`. `input_required` er stedet der mennesket svarer eller godkjenner.

| Fra | Handling | Til | Hvem |
|---|---|---|---|
| (ny) | `create` | `submitted` | alle |
| `submitted` | `claim` | `working` | agent eller menneske |
| `working` | `progress` | `working` | den som har oppgaven |
| `working` | `ask` (spørsmål) eller `complete` (resultat) | `input_required` | den som har oppgaven |
| `input_required` | `answer` (svar på spørsmål) | `working` | bare `human` |
| `input_required` | `decide` godkjent | `completed` | bare `human` |
| `input_required` | `decide` avvist, med merknad | `working` | bare `human` |
| `working` | `fail` (kan ikke løses) | `failed` | den som har oppgaven |
| alle åpne | `cancel` | `canceled` | `human`, eller den som opprettet den |

Statuser for `proposals`: `pending`, `applied`, `rejected`. Et forslag avgjøres gjennom `decide` på oppgaven som peker på det. Det har ingen egen rute for godkjenning.

Statusene likner oppgavetilstandene i MCP Tasks og A2A, men er ikke like. MCP Tasks har ikke `submitted` og skriver `cancelled`. A2A har i tillegg `rejected` og `auth_required`. Skal de speiles ut senere, trengs en oversettelsestabell. Ikke lov noe annet i kode eller dokumentasjon.

### 2.2 Skriveregler

- **Hendelse i samme transaksjon.** Alt som endrer noe, skriver raden og hendelsen i én transaksjon. `tasks` er en projeksjon som kan bygges på nytt fra `events`.
- **Idempotens.** Hver skrivende operasjon tar en nøkkel. Samme nøkkel og samme innhold gir samme svar. Samme nøkkel og annet innhold gir 422. En agent som mister forbindelsen, sender på nytt. SETT i koden: i dag tåler poeng, kursframdrift, godkjent radarkurs og CSV-import gjentak. `record_drill_result`, `log_error`, radarinnlegg og diplom gjør det ikke. De må få nøkkel før de legges ut som verktøy.
- **Logikken ut av rutene.** Spør-flyten, drillretting, radarbeslutning og lagring av sammenligning ligger i dag inne i rutefunksjonene i `app/main.py`. Flytt dem til rene funksjoner i `app/core/` før du lager JSON-ruter. Ellers får du tre utgaver av samme regel.
- **Tillatliste for skriving.** Én funksjon `assert_writable(path)` som alle skriveveier går gjennom. Den tillater bare:
  - `wiki/**/*.md`, unntatt alt under `wiki/_meta/`
  - `machines/<id>/machine.json`, `cases.json` og `REPORT.md`

  Alt annet nektes. Stien løses opp før sjekken, og `..` og symbolske lenker nektes. En tillatliste er valgt fordi en liste over forbudte filer alltid mangler noe. Skriv en test med minst `agent/loop.py`, `evals/cases.yaml`, `.env`, `raw/x.md`, `wiki/../agent/loop.py` og en symbolsk lenke.
- **Agenter kan ikke foreslå kode.** Ingen `.js` og ingen `.py` gjennom forslag. `propose_machine` leverer en spesifikasjon (spørsmål, relasjon, kilder, forslag til `machine.json` og `cases.json`). Koden skrives av den som bygger, i en vanlig økt.
- **Forslag lintes uten å røre wikien.** `scripts/lint.py` skriver i dag alltid `wiki/_meta/open-questions.md`. Lag 0 deler den i en ren funksjon som tar tekst og gir funn, og et skall som skriver. Forslag bruker den rene funksjonen, og resultatet lagres i `lint_json`. Først når Robin godkjenner, skrives filen, FTS bygges på nytt og `proposal.applied` logges.
- **Tekst fra agenter er data (R5).** Den vises escapet, og den settes aldri inn i en systemprompt uten avgrensning.
- **SQLite.** `journal_mode=WAL` og en valgt `busy_timeout` (lag 0), så en agent og nettleseren kan skrive samtidig.

### 2.3 Identitet

- **Mennesket:** en informasjonskapsel med `HttpOnly` og `SameSite=Strict`, pluss sjekk av `Origin` på alt som skriver. Første `GET` mot en HTML-side fra loopback setter kapselen for aktøren `human`, uten ekstra steg (R8 holder).
- **Agenter:** ett token per agent, laget med et skript, vist én gang, lagret som hash, sendt som `Authorization: Bearer`. Aldri i URL.
- Alle ruter som skriver, gamle og nye, krever kapsel eller token. Uten: 401. Lesende HTML-ruter er åpne på loopback. Ingen skrivende rute antar at den som kaller, er Robin.
- De eksisterende testene kaller i dag uten kapsel. De får en fixture som henter den først.
- Tilganger (`scopes`) per token: `read`, `tasks`, `propose`, `machine`. `decide` finnes bare for `human`.
- Full OAuth 2.1 etter MCP-spesifikasjonen trengs først hvis serveren blir nåbar utenfra. Ikke bygg det nå.

## 3. API og strøm

`/api/v1` med `APIRouter` og Pydantic-modeller. FastAPI gir da `/openapi.json`, som mange agenter kan lese. I dag har appen ingen JSON-ruter.

```
GET  /api/v1/state                      sammendrag: nivå per modul, forfalte drill, åpne oppgaver, siste seq
GET  /api/v1/events?after=<seq>         hendelser etter et løpenummer
GET  /events                            SSE (se under)
GET  /api/v1/tasks?status=              liste
POST /api/v1/tasks                      opprett
POST /api/v1/tasks/{id}/claim           ta
POST /api/v1/tasks/{id}/progress        notat underveis
POST /api/v1/tasks/{id}/ask             sett input_required med et spørsmål
POST /api/v1/tasks/{id}/complete        lever resultat (kan peke på et forslag)
POST /api/v1/tasks/{id}/fail            gi opp, med grunn
POST /api/v1/tasks/{id}/answer          bare human: svar på et spørsmål
POST /api/v1/tasks/{id}/decide          bare human: godkjenn eller avvis
POST /api/v1/tasks/{id}/cancel          avbryt
POST /api/v1/proposals                  forslag til wiki eller maskinspesifikasjon
GET  /api/v1/concepts, /wiki/{id}, /search?q=, /drill/due
POST /api/v1/machines/{id}/command      agent ber maskinen endre tilstand (del 5)
POST /api/v1/machines/{id}/report       nettleseren melder tilstand (del 5)
GET  /api/v1/machines/{id}/state        siste meldte tilstand
```

**SSE til nettleseren:**

- Ruten er `async` og spør `events` etter `seq > siste` hvert 500 ms. Ingen kø i minnet. Da tåler den omstart, og flere prosesser ser det samme.
- Første melding er `event: snapshot` med samme innhold som `GET /api/v1/state`. Deretter én melding per hendelse med `id` lik `seq`.
- Nettleserens `EventSource` sender `Last-Event-ID` når den kobler til igjen. Bruk den til å sende det som mangler.
- En kommentarlinje som livstegn hvert 15. sekund.
- Høyst én `EventSource` per fane, og den lukkes når fanen skjules. Nettlesere har en grense på seks forbindelser per vert over HTTP/1.1. Test med åtte åpne faner.

Merk forskjellen: `Last-Event-ID` gjelder vår egen strøm til nettleseren. I MCP-transporten er den tatt ut i utgaven fra 2026-07-28 (SETT).

## 4. Flaten som datakrav

Flaten beskrives her som tre spørringer med handlinger. Hvordan de plasseres og ser ut, er ikke en del av dette dokumentet.

| Felt | Spørring | Handlinger |
|---|---|---|
| `naa` | forfalte drill, oppgaver i `input_required`, forslag som venter | start drill, `answer`, `decide` |
| `arbeid` | oppgaver etter status, med aktør og siste notat | `create`, `claim`, `cancel` |
| `kart` | begreper og `prereqs` som graf, med mestring og `machine` per node | åpne side, åpne maskin |

Slik holdes de levende uten egen JavaScript-mal:

- htmx 2.0.4 ligger alt i `app/static/`, men brukes ikke. htmx 2 har ikke SSE i kjernen (SETT). Ikke ta inn en utvidelse.
- En liten modul eier `EventSource` og sender en DOM-hendelse på `body` per hendelsestype, for eksempel `lm:task` og `lm:proposal`.
- Hvert felt er en HTML-bit fra serveren med egen rute (`/flate/naa`, `/flate/arbeid`, `/flate/kart`) og har `hx-get` med `hx-trigger="lm:task from:body"`.
- Da finnes hver mal ett sted (Jinja), og flaten virker også uten strøm: den er bare ikke levende.

Krav som testes: hver handling er en ekte `button` eller lenke med navn, hver oppgave og hvert begrep har stabil adresse, og tilstand står som tekst.

## 5. Maskinen som delt flate

Dette er det som gjør at en agent og et menneske kan arbeide på samme objekt.

- Maskinens tilstand er liten og kan serialiseres: `{ v, params, sel }`.
- **Agent til maskin:** `POST /api/v1/machines/{id}/command` med `{ patch, note }`. Serveren validerer `patch` mot `driving.range` og `params` i `machine.json`, svarer 422 ved feil, og logger `machine.set`.
- **Maskin til nettleser:** nettlesere som har maskinen åpen, får `machine.set` over SSE. `host.js` kaller samme `set(patch, 'agent:<navn>')` som en kontroll i siden ville gjort. Robin ser kontrollen flytte seg, objektet følge etter på fjær, og hvem som gjorde det.
- **Nettleser til server:** `POST …/report` med `{ v, params, sel, model, actor, caused_by }`. `host.js` leser innholdet fra hendelsen `machine.state` fra kjernen og sender når maskinen er i ro, høyst én gang per 500 ms.
  - Etter en endring fra mennesket: én rapport med `actor: human`.
  - Etter en kommando fra en agent: nøyaktig én rapport, med aktøren fra kommandoen og `caused_by` lik kommandoens `seq`. Det er slik agenten får modellens svar på det den ba om.
- **Ingen ekko:** nettleseren reagerer bare på `machine.set`. Serveren sender aldri en rapport ut igjen som `machine.set`.
- Rapporten logges som `machine.state`, eller som `machine.completed` når et oppdrag er løst.
- Med flere faner gjelder siste rapport.
- Modellen kjører i nettleseren. Agenten regner ikke selv: den leser `model` fra siste `machine.state`. Uten åpen nettleser finnes bare fasiten i `cases.json`, og Python-tvillingen der den finnes.

Det dette gir: en veileder-agent kan stille maskinen i en tilstand, gi et oppdrag og se om det løses. Robin kan stille maskinen og spørre hvorfor noe ikke passer, og agenten har nøyaktig de tallene han ser.

## 6. Agenter som kobler seg på

### 6.1 MCP i appen

- Monter en MCP-server med Streamable HTTP på `/mcp`.
- **Stdio-serveren står urørt.** Den er håndskrevet (protokoll 2024-11-05), og en test låser verktøylisten til tre verktøy. Nye verktøy legges bare i HTTP-serveren.
- Bibliotek: `mcp` 2.3.0 eller `fastmcp` 4.2.7 (SETT: PyPI). Begge er nye avhengigheter. `docs/DECISIONS.md` sier i dag at MCP er håndskrevet for å unngå avhengigheter, så dette endrer en beslutning. Skriv det der, og vent på svar på EIER-spørsmål 8 i `OPPDRAG.md`.
- Montering (SETT i dokumentasjonen, ikke kjørt av oss):
  - `fastmcp`: `mcp_app = mcp.http_app(path="/")`, så `FastAPI(lifespan=mcp_app.lifespan)` og `app.mount("/mcp", mcp_app)`.
  - `mcp`: `mcp.streamable_http_app()`, og vertens lifespan må gå inn i `mcp.session_manager.run()`. Sett `streamable_http_path="/"`, ellers blir adressen `/mcp/mcp`.
  - SETT i koden: appen har alt en lifespan som kjører `seed_all`. De to må slås sammen i én. Uten MCP-delen feiler første kall.
  - Les `https://py.sdk.modelcontextprotocol.io/run/asgi/` og `https://gofastmcp.com/docs/deployment/http` før du skriver koden.
- Spesifikasjonen fra 2026-07-28 (SETT) er tilstandsløs: ingen `initialize`, hver forespørsel står alene, og `server/discover` og `resultType` er påkrevd. La SDK-en ta dette, og skriv det ikke for hånd. Derfor har hvert skrivende verktøy idempotensnøkkel som argument.
- **ANTAKELSE:** eldre klienter snakker 2025-11-25. Test klientene Robin faktisk bruker før du lover noe.
- Serveren validerer `Origin` og binder til loopback.

### 6.2 Verktøy

Samme funksjoner i `app/core/` som API-et.

| Verktøy | Leser eller skriver |
|---|---|
| `get_state`, `list_concepts`, `read_page`, `search_wiki`, `get_progress`, `list_due_drills` | leser |
| `list_tasks`, `get_task`, `list_events(after)` | leser |
| `create_task`, `claim_task`, `report_progress`, `ask_human`, `complete_task`, `fail_task`, `cancel_task` | skriver, med idempotensnøkkel |
| `propose_wiki_change`, `propose_machine` | skriver forslag |
| `get_machine_state`, `command_machine` | delt flate |
| `log_error` | finnes, må få idempotensnøkkel |

Hold beskrivelsene korte og presise. En klient uten liste over tillatte verktøy laster alle definisjonene inn i konteksten.

### 6.3 Senere, ikke nå

- **MCP Apps** (verktøy som leverer en HTML-flate til agentklienten): da kan en maskin vises inne i agentens egen chat. Vi har ikke funnet kilde på at Grok støtter det. Det er en slutning, ikke et sett faktum.
- **AG-UI** (hendelser mellom agent og flate) og **A2A** (agent til agent): hendelsesloggen er valgt slik at begge kan legges på som et tynt lag. Ikke ta dem inn som avhengighet.

### 6.4 Grok

Funnet 2026-12-06:

- **Grok Bot** er et eget produkt (beta 2026-08-11, versjon 1.0 2026-11-11): agenter som går hele tiden og deler en egen maskin i skyen (SETT: grok.com/news/introducing-grok-bot og grok.com/news/grok-bot-1-0).
- **Grok i chat** kan legge til en egendefinert MCP-kobling fra en adresse. Den må være offentlig nåbar (SETT: docs.grok.com/grok/connectors).
- **xAI API** har "remote MCP tools". `server_url` og `server_label` er påkrevd. `server_description`, `allowed_tools`, `authorization` og `headers` er valgfrie. `require_approval` støttes ikke. Det er xAI sin plattform som kobler til `server_url`, ikke din maskin (SETT: docs.grok.com/developers/tools/remote-mcp).
- **Ikke funnet:** offisiell kilde på at Grok Bot kan bruke egendefinert MCP, eller et eget API for botene.

Veier inn:

| Vei | Hva som må være nåbart utenfra | Merknad |
|---|---|---|
| 1. xAI API med `/mcp` som fjernverktøy | `/mcp` | Best dokumentert. Ingen godkjenning per kall, så tilgangene i tokenet er eneste sperre |
| 2. Grok i chat med egendefinert kobling | `/mcp` | Som over |
| 3. Grok Bot bruker nettsiden som et menneske | hele flaten | Krever ingen protokoll, men mest eksponering |
| 4. Lokal orkestrering | ingenting | Et lite lokalt program kaller xAI API med vanlige funksjonskall og utfører dem selv mot `127.0.0.1`. Betalt API, så R9 gjelder |

Vei 1 til 3 bryter R4 slik den står. Bare Robin kan endre det. Vei 4 er den eneste som virker uten.

Uansett valg bygges flaten etter kravet fra vei 3: **semantisk HTML, ekte knapper og lenker, navn på alle kontroller, tilstand som tekst, stabile adresser per oppgave og begrep, og ingen handling som bare finnes i et lerret.** En flate en agent i en nettleser kan bruke, virker også med tastatur og skjermleser. Derfor har hver maskin en tekstlig tvilling (`learning-machine/SKILL.md` del 2.10), og derfor er agentlesbarhet en test (del 5, punkt 13).

## 7. Brukstilfeller

Hvert forløp er et ferdigkrav: det skal kunne kjøres fra start til slutt, og hendelsene skal stå i loggen.

| Nr. | Forløp | Aktør og verktøy | Hendelser | Lag |
|---|---|---|---|---|
| 1 | **Agent retter en wikiside.** Robin oppretter oppgaven "KV-cache mangler formel". En agent tar den, leser siden, legger et forslag med kilde-ID og leverer. Robin ser lint-resultatet og godkjenner. Filen skrives og indekseres | Robin: `create`, `decide`. Agent: `claim_task`, `read_page`, `propose_wiki_change`, `complete_task` | `task.created`, `task.claimed`, `proposal.created`, `task.input_required`, `task.completed`, `proposal.applied` | 2a kjerne, 2b API, 3 MCP |
| 2 | **Robin følger arbeid mens det skjer.** En agent arbeider og skriver notater. Feltet `arbeid` viser siste notat uten sidelast. Agenten trenger et valg og spør. Oppgaven dukker opp i `naa`, Robin svarer, agenten fortsetter | Agent: `report_progress`, `ask_human`. Robin: `answer` | `task.progress`, `task.input_required`, `task.answered` | 2c |
| 3 | **Veileder stiller maskinen.** En agent ser i framdriften at Robin bommet på kvantisering, stiller maskinen til 16 bit og 24 GB med en merknad, og ber ham finne presisjonen som får modellen til å passe. Robin ser kontrollen flytte seg og hvem som gjorde det, og drar selv til 4 bit. Agenten leser rapporten og ser at `fits` er sann | Agent: `get_progress`, `command_machine`, `get_machine_state`. Robin: kontrollene i maskinen | `machine.set`, `machine.state` med `caused_by`, `machine.state` fra `human` | 4 |
| 4 | **Robin spør om det han ser.** Robin stiller maskinen i en tilstand han ikke forstår, og oppretter en oppgave fra maskinen. Tilstanden følger med. Agenten svarer med de samme tallene, og med kilde | Robin: `create` med `subject` lik maskinen. Agent: `get_machine_state`, `read_page`, `complete_task` | `machine.state`, `task.created`, `task.completed` | 4 |
| 5 | **Agent foreslår en ny maskin.** En agent leser `tema-parametre.md` og foreslår en maskin for temperatur: spørsmål, relasjon, kilder, `machine.json` og `cases.json`. Ingen kode. Robin godkjenner, og den som bygger, tar spesifikasjonen i en vanlig økt | Agent: `propose_machine`. Robin: `decide` | `proposal.created`, `proposal.applied` | 3, så 5 |
| 6 | **Repetisjon som arbeid.** Forfalte drill står i `naa` sammen med oppgaver. En agent lager en oppgave per svakt begrep og peker til maskinen der det finnes | Agent: `list_due_drills`, `create_task` | `task.created` | 3 |
| 7 | **Grok kobler seg på.** Samme forløp som 1 eller 3, men agenten er Grok, etter veien Robin har valgt i del 6.4 | som 1 eller 3 | som 1 eller 3, med `client: grok` på aktøren | 6, etter EIER |
