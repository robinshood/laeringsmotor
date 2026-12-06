---
name: learning-machine
description: Bygg eller endre en læringsmaskin i Læringsmotor. En læringsmaskin er en interaktiv side per wikibegrep der én ren modellfunksjon driver 3D-objekt, kontroller, tall og diagram samtidig. Bruk denne når du lager en ny maskin, endrer `app/static/machine/runtime.js`, eller skriver tester for en maskin.
---

# Læringsmaskin: kontrakt og byggemåte

Denne filen er fasit for hvordan en læringsmaskin bygges teknisk. Utseende (farger, skrift, plassering) bestemmes ikke her. Mønstrene er hentet fra Maskinfabrikk (three.js 0.170, én frittstående side per maskin). Kjernen i del 2 er kjørt under Node med stubber for three og DOM 2026-12-06 og besto. Den er ikke kjørt i Læringsmotor.

Regler i `AGENTS.md` gjelder foran denne filen. Kommentarer og docstrings følger repoet, som i dag skriver dem på norsk.

Andre filer i pakken nevnes med stien de får i repoet: `docs/handoff/laeringsmotor/OPPDRAG.md` og `docs/handoff/laeringsmotor/ARKITEKTUR-arbeidsflate.md`.

## 1. Hva en maskin er

Forbildet er `referanse-motor.webp` i denne mappen: en maskin for en firetaktsmotor. Se bort fra utseendet og se på strukturen.

- **Én drivende variabel:** veivvinkelen, 0 til 720 grader. Alt annet er en funksjon av den.
- **Én innstilling brukeren styrer:** gasspådrag, som endrer turtallet og dermed hvor fort vinkelen går.
- **Seks lesere av samme modell, samtidig:** 3D-snittet, fasekortet, avlesningene (veivvinkel, ventilåpning, tenning, sylindertrykk), turtelleren, punktet på kurven for trykk mot volum, og markøren i diagrammet over alle fire sylindre.
- **Tre måter å endre tilstanden på:** la tiden gå, dra i tidslinjen, endre innstillingen. Alle ender i samme tilstand.
- **Tidsskalering som kontroll:** sakte film endrer bare hvor fort den drivende variabelen går, ikke modellen.
- **Nummererte merkelapper** med linje til et punkt på objektet. Punktet følger delen når den beveger seg.
- **Brytere for visning:** tre lag som skjules eller vises, og én som lar kameraet dreie av seg selv. Ingen av dem endrer modellen.
- I diagrammet drar du i søylene for å spole, og klikker radetiketten for å følge en sylinder. Dra og klikk ligger på ulike flater, så de ikke kolliderer.

Læringen sitter i at leserne henger sammen. Når du drar i tidslinjen og ser ventilen åpne, trykket falle og punktet flytte seg på kurven i samme øyeblikk, forstår du sammenhengen. En side der 3D-bildet og tallene kommer fra hver sin kilde, lærer ingenting.

### Tid

`machine.json` sier hvordan den drivende variabelen forholder seg til tid:

| `time` | Den drivende variabelen | Avspilling | Kontroll for variabelen |
|---|---|---|---|
| `none` | et tall brukeren setter (antall parametre) | finnes ikke | `panels.js` har alltid en navngitt kontroll som kaller `set({ v })` |
| `step` | et heltall i `driving.range` (tokennummer) | finnes ikke | brukeren drar eller trykker ett steg, `set({ v: v + 1 })` |
| `continuous` | et tall som kan gå av seg selv (veivvinkel) | `set({ playing: true })`, aldri uten at brukeren ba om det | tidslinje, pluss avspilling |

Ved `continuous` sier `driving.wrap` om variabelen brettes rundt (periodisk) eller stopper i enden.

## 2. Kjernen

### 2.1 Hvem eier hva

| Fil | Eier | Grensesnitt |
|---|---|---|
| `runtime.js` | tilstand, `set`, `apply`, fjærer, klokke, løkke, testkrok | `createMachine({ config, model, scene, panels, view, emit })`, `Sp` |
| `machine.json` | grenser, standardverdier, tid, budsjett, kilder | leses som `config`. **Fasit for grensene** |
| `model.js` | regelen | `model(v, params)`, `RANGE` |
| `scene.js` | objektet | `build(root, kit)`, `parts`, `aim(M, S, kit)`, `pose()`, `point(id, view)`, `releaseCamera()` |
| `panels.js` | kontroller, tall, diagram, merkelapper | `render(S, M)`, `pose()`, `labels(view)`, `showError(patch, error)` |
| `host.js` | montering, three, lagring, senere strøm | lager `view` og `emit`, kaller `createMachine`, setter `window.MACHINE` |

`aim` setter bare mål. `pose` skriver fjærverdier til nettene og til det i panelene som følger en fjær (en nål, en markør). `view` er `{ renderer, scene, camera, controls, holding(), onInvalidate(fn) }`.

### 2.2 Ren modell

Én funksjon uten tid, uten DOM og uten three.js. Samme inn gir samme ut. Ugyldig inn kaster `RangeError`. Første argument er alltid den drivende variabelen, andre er innstillingene.

```js
// machines/concept-kv-cache/model.js
export const RANGE = { v: [1e9, 1e12], bits: [4, 8, 16], memoryGb: [4, 512] };

export function model(v, { bits, memoryGb }) {              // v = antall parametre
  const inRange = (x, [lo, hi]) => Number.isFinite(x) && x >= lo && x <= hi;
  if (!inRange(v, RANGE.v) || !RANGE.bits.includes(bits) || !inRange(memoryGb, RANGE.memoryGb))
    throw new RangeError('model: bad input');
  const weightsGb = v * bits / 8 / 1e9;
  return {
    weightsGb,
    fits: weightsGb <= memoryGb,
    fill: Math.min(1, weightsGb / memoryGb),                 // driver fyllingen i 3D
    readouts: [
      { id: 'weights', value: weightsGb, unit: 'GB', status: 'derived', sources: ['S008'] },
    ],
  };
}
```

- Modellen returnerer **ferdige visningsverdier**: tall, enhet, kildestatus og kilde-ID per tall. Ingen leser regner selv.
- `status` er `verified` (står i en kilde som ligger i `raw/`), `derived` (regnet fra kildetall), `estimate` eller `model` (valgt for å få modellen til å virke). Maskinen viser statusen (R3, R6).
- Ved `time: continuous` returnerer modellen også `rate`: enheter av `v` per sekund.
- `RANGE` i `model.js` skal være lik grensene i `machine.json`. En test krever det.
- Kjernen har ingen tilstand modellen ikke ser. Treghet som påvirker andre tall, er en del av modellen og en funksjon av inngangene. Treghet som bare er visning (en nål som henger etter), er en `lag` i kjernen (2.4).
- `cases.json` er fasiten: inn og forventet ut, skrevet for hånd fra kilden. Fasit og kode skal ikke komme fra samme funksjon. Finnes det en Python-funksjon for samme regel (for eksempel `calculate_local_vs_api`), kjøres fasiten også mot den i pytest.

### 2.3 Én tilstand, ett knutepunkt

```js
// app/static/machine/runtime.js (utdrag)
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const mod = (a, n) => ((a % n) + n) % n;

export function createMachine({ config, model, scene, panels, view, emit }) {
  const TIME = config.time;                                  // 'none' | 'step' | 'continuous'
  const [LO, HI] = config.driving.range;
  const springs = [], lags = [], due = [];
  const kit = { spring, lag, later };                        // se 2.4
  const S = { v: config.driving.default, sel: null, playing: false, speed: 1, actor: 'human',
    params: Object.fromEntries(Object.entries(config.params).map(([k, p]) => [k, p.default])) };
  let M = null, dirty = true, clock = 0, last = 0, manual = false, ready = false, orbiting = false;

  function check(n) {                                        // det modellen ikke ser
    if (!Number.isFinite(n.speed) || n.speed < 0.05 || n.speed > 4) throw new RangeError('speed');
    if (n.playing && TIME !== 'continuous') throw new RangeError('playing');
    if (TIME === 'step' && !Number.isInteger(n.v)) throw new RangeError('v');
    if (n.sel !== null && !scene.parts.includes(n.sel)) throw new RangeError('sel');
    for (const k of Object.keys(n.params)) if (!(k in config.params)) throw new RangeError('params.' + k);
  }

  function set(patch, actor = 'human') {                     // eneste vei inn
    const n = { ...S, params: { ...S.params, ...patch.params }, actor };
    for (const k of ['v', 'sel', 'playing', 'speed']) if (k in patch) n[k] = patch[k];
    let m;
    try { check(n); m = model(n.v, n.params); }
    catch (e) { if (!(e instanceof RangeError)) throw e; panels.showError(patch, e); return false; }
    Object.assign(S, n);                                     // byttes først når modellen har svart
    apply(m);
    return true;
  }

  function apply(m) {
    M = m;
    panels.render(S, M);                                     // flaten: synkront
    scene.aim(M, S, kit);                                    // 3D: bare mål
    dirty = true;
    emit('machine.state', { v: S.v, params: { ...S.params }, sel: S.sel, actor: S.actor,
      model: structuredClone(M) });
  }
```

- Kontrollene i siden, tastaturet, testkroken og agenten kaller alle `set()`. Ingen leser tegner på eget initiativ.
- Neste tilstand bygges ved siden av og tas først i bruk når modellen har svart. Et ugyldig kall lar forrige tilstand stå, viser feilen ved kontrollen og returnerer `false`.
- Flaten (tekst, tall, diagram, knappetilstand) oppdateres **synkront** i `apply()`, så siden svarer i samme øyeblikk som trykket. 3D-en følger etter på fjærer.
- `emit` sender en kopi med modellens svar. Verten leser `model` derfra, ikke fra `window.MACHINE`.
- Ved oppstart kalles `apply(model(S.v, S.params))` én gang. Standardverdiene i `machine.json` må altså være gyldige.
- Feil er tilstand: mangler WebGL eller en fil, lages ingen maskin. Verten viser feilen som tekst, deaktiverer kontrollene og setter `window.MACHINE = { failed: 'no-webgl', state: { ready: false, failed: 'no-webgl' } }`.

### 2.4 Bevegelse mot mål

Alt som beveger seg i 3D, er en fjær med verdi `x`, mål `g` og fart `v`. Du styrer ved å sette målet.

```js
export class Sp {
  constructor(x, k = 170, c = 22) { this.x = this.g = x; this.v = 0; this.k = k; this.c = c; }
  step(dt) {
    if (RM.matches) { const m = this.x !== this.g; this.x = this.g; this.v = 0; return m; }
    this.v += (-this.k * (this.x - this.g) - this.c * this.v) * dt;
    this.x += this.v * dt;
    return Math.abs(this.x - this.g) > 2e-4 || Math.abs(this.v) > 2e-3;   // fortsatt i bevegelse
  }
  snap(x) { this.x = this.g = x; this.v = 0; }
}

  // inne i createMachine: verktøyene scene.js og panels.js får
  function spring(x, k, c) { const s = new Sp(x, k, c); springs.push(s); return s; }
  function lag(x, tau) { const l = { x, g: x, tau }; lags.push(l); return l; }
  function later(key, delay, fn) {                           // forsinket mål på simulert klokke
    if (RM.matches) return fn();
    const d = due.find((e) => e.key === key);
    if (d) d.fn = fn; else due.push({ key, at: clock + delay, fn });
  }
```

Hvorfor fjærer og ikke tidsstyrte overganger: brukeren avbryter hele tiden. En fjær beholder farten når målet flyttes midt i en bevegelse, så det blir aldri hakk.

- Verdier som har virket, med målt tid til ro for en bevegelse på 1 (2026-12-06): kamera `k = 85, c = 18.5` (1,17 s), små deler `k = 260, c = 32` (0,73 s), store flater `k = 160, c = 25` (0,88 s), standard `170, 22` (0,50 s).
- **Rekkefølge** (deler som åpner seg i bølge): `kit.later('part-' + i, 0.035 * i, () => { sp.g = goal; })`. Nøkkelen gjør at et nyere mål erstatter et som venter. En fjær som noen gang settes forsinket, settes alltid gjennom `later` med samme nøkkel. Aldri `setTimeout`.
- **Redusert bevegelse:** fjærer hopper til målet, og `later` kjører med en gang. Ingen mellombilder.
- **Visningstreghet:** `const needle = kit.lag(0, 0.25)`, så `needle.g = M.rpm` i `aim` og `needle.x` i `pose`.
- **Kamera:** seks fjærer (asimut, elevasjon, avstand og målpunktets x, y, z) som `scene.js` lager med `kit.spring` og skriver til kameraet i `pose()` så lenge den eier kameraet. Velg korteste vei i asimut. Når brukeren tar tak (`controls`-hendelsen `start`), kaller kjernen `scene.releaseCamera()`: `pose()` slutter å skrive kameraet til neste valg, og da snappes fjærene først til kameraets faktiske verdier.

### 2.5 Løkka

```js
  function tick(dt) {                                        // simulert tid
    clock += dt;
    for (const d of due.filter((e) => e.at <= clock)) { due.splice(due.indexOf(d), 1); d.fn(); }
    if (S.playing) {                                         // bare 'continuous'
      let v = S.v + M.rate * S.speed * dt, stop = false;
      if (config.driving.wrap) v = LO + mod(v - LO, HI - LO);
      else if (v >= HI || v <= LO) { v = Math.min(HI, Math.max(LO, v)); stop = true; }
      if (stop) set({ v, playing: false }, S.actor);
      else if (v !== S.v && !set({ v }, S.actor)) set({ playing: false }, S.actor);
    }
    let moving = false;
    for (const l of lags) {
      const a = RM.matches ? 1 : 1 - Math.exp(-dt / l.tau);
      if (Math.abs(l.g - l.x) > 1e-4) { l.x += (l.g - l.x) * a; moving = true; } else l.x = l.g;
    }
    const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
    for (let i = 0; i < n; i++) for (const sp of springs) moving = sp.step(h) || moving;
    if (moving) { scene.pose(); panels.pose(); dirty = true; }
  }

  function draw() {
    if (orbiting && !view.controls.update() && !view.holding()) orbiting = false;
    else if (orbiting) dirty = true;                         // brukeren dreier, eller dempingen går
    if (!dirty) return;
    dirty = false;
    view.renderer.render(view.scene, view.camera);
    panels.labels(view);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (manual) return;                                      // testen eier tiden
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    tick(dt); draw();
  }

  view.controls.addEventListener('start', () => { orbiting = true; scene.releaseCamera(); });
  view.controls.addEventListener('change', () => { dirty = true; });
  view.onInvalidate(() => { dirty = true; });                // ny størrelse, synlig fane, gjenopprettet kontekst

  apply(model(S.v, S.params));
  scene.pose(); panels.pose(); draw();
  ready = true;
  requestAnimationFrame(frame);
```

- Avspilling går gjennom `set()`, så den har samme vern som alt annet. Svikter modellen underveis, stopper avspillingen.
- Fysikken går i delsteg på høyst 1/120 sekund. `dt` klippes til 0,05 sekund, så en fane som har sovet, ikke hopper.
- `dirty` gjør at en maskin i ro ikke tegner. Maskinen Læringsmotor kjører på, har Intel UHD 620 (SETT: `docs/HARDWARE.md` i repoet).
- `view.holding()` er sann mens en peker holder i lerretet. `OrbitControls.update()` returnerer sann så lenge kameraet flytter seg.
- Under avspilling sendes `machine.state` hver gang `v` endres. Verten struper (se `ARKITEKTUR-arbeidsflate.md` del 5).

### 2.6 three.js uten byggesteg

- ES-moduler og import map, med three lagt lokalt (R7, og kravet om å virke uten nett). Ingen CDN.

```html
<script type="importmap">
{ "imports": { "three": "/static/vendor/three/three.module.js",
               "three/addons/": "/static/vendor/three/addons/" } }
</script>
```

- **Stiene over gjelder den lokale appen.** `site/index.html` får eget importkart med relative stier (`"./vendor/three/three.module.js"`, `"./vendor/three/addons/"`). `runtime.js`, `host.js` og maskinfilene bruker bare relative importer og `import.meta.url`, aldri en sti som starter med skråstrek. Da virker de uansett hvilken sti Pages-utgaven ligger under.
- **Versjon.** Mønstrene er skrevet mot 0.170.0. Siste er 0.187.0 (SETT: npm, 2026-10-30). Fra 0.171 består bygget av `build/three.module.js` og `build/three.core.js`, og den første importerer den andre: kopier begge til samme mappe. Tilleggene ligger i pakken under `examples/jsm/` og kopieres med undermapper til `addons/`. Velg én versjon, lås den, og les `https://threejs.org/docs/llms.txt` før du skriver kode mot den. Test med nettet av.
- **Størrelse** (målt gzip 2026-12-06, 0.187.0, slik filene ligger i npm-pakken): `three.module.js` 129 kB og `three.core.js` 290 kB, til sammen rundt 419 kB. Pakken har ingen minifiserte filer. Last three bare på sider som har en maskin, og mål selv.
- **Renderer:** `WebGLRenderer` med `antialias: true, alpha: true`, i `try/catch`. Pikselforhold `Math.min(devicePixelRatio, 2)`, og vurder 1,5 på svak grafikk. WebGPU trengs ikke.
- **Ingen skyggekart og ingen etterbehandling.** De koster tegnetid og bærer ingen informasjon.
- **Farger hentes fra CSS.** Én funksjon i `runtime.js` leser CSS-variablene fra `styles.css` med `getComputedStyle` og gir dem til materialene. Ingen farge skrives som tall i en maskin. Da følger 3D-en temaet eier velger.
- **Start med prosedyrisk geometri** (bokser, sylindre, kurver, punkter langs en kurve). Ingen filer, liten side, lett å drive fra modellen. Alle maskinene i `OPPDRAG.md` del 6 kan lages slik.
- **Tegnekall.** Mange små nett med samme materiale slås sammen til ett med `mergeGeometries` fra `BufferGeometryUtils`. Bak først inn hver dels matrise relativt til gruppens rot (rotens `matrixWorld` invertert, ganger delens `matrixWorld`), gjør geometriene ikke-indekserte, og legg det sammenslåtte nettet som barn av roten så gruppen fortsatt kan flyttes. Behold bare `position` og `normal`. Hopp over nett med flere materialer.
- **Tekst i 3D** tegnes i en `CanvasTexture` på et plan som er barn av delen. Planet koster ett tegnekall per del. Tegn derfor navn og alle tilstandsmerker for delen i samme lerret, og tegn om bare når innholdet endres. Vent høyst 2,5 sekunder på skrifter, og tegn på nytt ved `document.fonts.ready`.
- **Budsjett** står i `machine.json` og testes. Hos oss ble maskinvaren alene elleve tegnekall etter sammenslåing, og grensene var 50 kall i lukket tilstand, 96 kall og 330 000 trekanter i åpen. En prosedyrisk maskin bør ligge langt under.
- **Modell fra Blender** (glTF) trengs bare når objektet er et ekte produkt. Da: navnekonvensjon mellom modell og kode skrives ned før modellen lages, materialer byttes etter navn, og det som synes først, lastes først.

### 2.7 Trefftesting og styring

- `Raycaster` mot de sammenslåtte nettene, ikke mot hver del. Hvert nett har `userData.g` med gruppenavn, og treffet oversettes til valg gjennom en tabell.
- Ta deler som ikke kan velges, med i trefflisten, så de stopper strålen og man ikke velger en del gjennom en annen. Hopp over valgbare nett som er skjult.
- Pekerhendelser, ikke mus og berøring hver for seg. `pointerdown` på lerretet husker punkt og del. `pointerup` og `pointercancel` lyttes på vinduet.
- Et valg skjer bare hvis pekeren ikke har flyttet seg mer enn 6 px (mus) eller 10 px (berøring), det var venstre museknapp, og slippet skjedde over lerretet. Ellers var det en dreiing, og `OrbitControls` tar den. `pointercancel` nullstiller uten valg.
- To fingre avbryter valg (det er zoom).
- Delen får tilstanden `pressed` ved `pointerdown`, ikke ved slipp. Det er forskjellen på en flate som kjennes direkte, og en som kjennes treg.
- Trefftest ved sveving strupes til hver 80 ms.
- CSS: `touch-action: none` på lerretet, `touch-action: manipulation` på knapper, `overscroll-behavior: none` på `body`.
- Tastatur: lerretet har `tabindex="0"`, `role="application"` og et navn. Piltaster dreier og blar, Escape slipper.

### 2.8 Merkelapper som følger punkter

Et SVG-lag over lerretet med `pointer-events: none`, lagt ut etter hver tegning (`panels.labels(view)`).

```js
function project(v, W, H, camera) { const p = v.clone().project(camera);
  return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
```

- Ankeret er en funksjon som gir et punkt (`at: () => Vector3`), så det følger bevegelige deler.
- **Kravet som testes:** ingen merkelapp overlapper en annen, og alle ligger innenfor feltet, i alle tilstander testen går gjennom.
- Eksempel fra Maskinfabrikk, ikke krav: fordel lappene på to sider etter x-rang, sorter hver side etter y, skyv ned til de ikke overlapper, og skyv hele kolonnen opp hvis den går ut nederst. Avstander og plassering hører til utseendet og bestemmes av temaet.

### 2.9 Testkroken

Hver maskin legger ut samme krok. Den gjør tid til noe testen eier. Dette er returverdien fra `createMachine`, som verten setter som `window.MACHINE`.

```js
  return {
    set, model,
    manual(on) { manual = on; last = 0; },
    advance(ms) { let t = ms / 1000;
      while (t > 1e-6) { const d = Math.min(t, 1 / 60); tick(d); t -= d; }
      dirty = true; draw(); },
    point(id) { return scene.point(id, view); },             // skjermpunkt for en del, til ekte klikk
    get state() {
      const still = !due.length && !S.playing && !orbiting
        && springs.every((s) => Math.abs(s.x - s.g) < 4e-3 && Math.abs(s.v) < 4e-3)
        && lags.every((l) => Math.abs(l.x - l.g) < 4e-3);
      return { ready, still, failed: null, v: S.v, params: { ...S.params }, sel: S.sel,
        playing: S.playing, model: structuredClone(M),
        calls: view.renderer.info.render.calls, tris: view.renderer.info.render.triangles };
    },
  };
}
```

`manual(true)` stopper sanntid. `advance(ms)` kjører simulert tid i faste steg og tegner ett bilde. Da blir skjermbilder, tidskrav og film like hver gang, uansett hvor fort maskinen tegner.

### 2.10 Tekstlig tvilling

Alt maskinen kan, finnes også utenfor lerretet:

- hver kontroll er en ekte `button`, `input` eller `select` med navn,
- hvert tall i `readouts` står som tekst i DOM, med enhet og status,
- valgt del står som tekst.

Dette er tilgjengelighet, og det er det som lar en agent i en nettleser bruke maskinen uten koordinater (se `ARKITEKTUR-arbeidsflate.md` del 6).

## 3. Maskinen inn i Læringsmotor

```
app/static/vendor/three/            låst three, lokalt (R7: én linje i DECISIONS.md)
app/static/machine/
  runtime.js                        kjernen (del 2)
  host.js                           monterer en maskin i en side og lagrer tilstand
machines/<concept-id>/
  machine.json                      se under
  model.js                          ren modell (2.2)
  cases.json                        fasit
  scene.js                          objektet (2.1)
  panels.js                         kontroller, tall, diagram, merkelapper (2.1)
  REPORT.md                         spørsmål, relasjon, forenklinger, anslag, kilder, målte tall
```

`machine.json` for første maskin:

```json
{
  "id": "concept-kv-cache",
  "concept_id": "concept-kv-cache",
  "title": "Får modellen plass?",
  "version": 1,
  "as_of": "2026-12-06",
  "time": "none",
  "driving": { "id": "paramCount", "unit": "parametre", "range": [1e9, 1e12], "default": 27e9 },
  "params": {
    "bits": { "values": [4, 8, 16], "default": 4, "unit": "bit" },
    "memoryGb": { "range": [4, 512], "default": 24, "unit": "GB" }
  },
  "budget": { "calls": 40, "tris": 50000 },
  "sources": ["S008"]
}
```

Budsjettallene er anslag og settes etter første måling. Ved `continuous` har `driving` også `"wrap": true` eller `false`. Serveren validerer senere kommandoer fra agenter mot denne filen.

- **Én kjerne, mange maskiner.** En maskin fyller bare modell, scene og paneler. En retting i `runtime.js` når alle.
- **Kobling til wikien:** ny frontmatter-nøkkel `machine: <concept-id>`. `concepts` får kolonnen `machine` som migrasjon 1 (kjøreren fra lag 0), og `machine` tas med i `ON CONFLICT ... DO UPDATE` i `index_wiki_to_db`. `collect_wiki_pages` i `build_site.py` sender `machine` og `prereqs` med i `data.json`.
- **Fullskjerm:** `GET /maskin/{concept_id}`. Alle testene i del 5 kjøres her. Mappen `machines/` monteres som statiske filer.
- **I wikisiden:** `wiki_page.html` og `renderModules` i `site/app.js` får et felt med fast høyde for maskinen. Ikke gjennom markdown. Siden kan rulle. Eneste test der er at maskinen blir `ready` og at konsollen er uten feil.
- **Pages:** `build_site.py` kopierer til `site/dist/vendor/`, `site/dist/machine/` og `site/dist/machines/`. I dag kopierer den bare tre filer. Test `site/dist/` servert fra en understi.
- **Lagring i lag 1:** `host.js` lagrer bare maskinens egen tilstand, i `localStorage['laeringsmotor_machine_v1']` som `{ [concept_id]: { v, params, sel } }`, likt lokalt og på Pages. Den rører ikke mestring og ikke nøkkelen `site/app.js` bruker.
- **Senere lag:** lag 2 gir strøm inn. Lag 4 gir `command` inn og `report` ut, og oppdrag (en målbetingelse mot modellens svar som gir `record_drill_result`). Oppdrag spesifiseres i lag 4 og bygges ikke før. På Pages skal mestring da skrives gjennom `STATE` og `saveState()` i `site/app.js`, ikke rett til `localStorage`, ellers overskrives den ved neste lagring.
- **Innpakking:** et eget element, `<learning-machine concept="concept-kv-cache">`, gir samme kobling i Jinja og i Pages.
- **Kilder:** verten viser `sources` ved tallene. Et tall uten kilde vises som anslag.

## 4. Arbeidsgang per maskin

1. Skriv spørsmålet maskinen svarer på, og relasjonen med tall og kilde.
2. `machine.json`, `model.js` og `cases.json`. Test modellen alene. Ikke tegn noe før den består.
3. `scene.js`: bygg objektet og driv det fra modellen. Tre stillbilder til Robin.
4. `panels.js`.
5. Testene i del 5, på begge størrelser.
6. `REPORT.md` med målte tall.

## 5. Tester

Skrevet med `pytest-playwright` mot `/maskin/{concept_id}` på `127.0.0.1`, i to størrelser: 1440 x 900, og 390 x 700 med berøring og pikselforhold 2. Testen venter på `MACHINE.state.ready || MACHINE.failed`, feiler med navnet hvis `failed` er satt, venter på `document.fonts.ready`, og kaller så `MACHINE.manual(true)`.

1. **Modell:** hver rad i `cases.json` gir forventet ut. To like kall gir likt svar. Ugyldig inn kaster. `RANGE` er lik grensene i `machine.json`. Kjøres i nettleseren mot en tom side som importerer `model.js`, siden repoet ikke har Node.
2. **Sammenheng:** for et utvalg tilstander er tallet i avlesningen, punktet i diagrammet og verdien i `MACHINE.state.model` samme tall.
3. **Svartid på simulert tid:** flaten har endret seg i samme kall som `set()`. 3D-en har flyttet seg etter `advance(120)`, og `still` er sann innen `advance(2000)`.
4. **Avbrudd uten hakk:** sett et mål, kjør åtte bilder, sett motsatt mål. Bildesteget rett etter avviker fra bildesteget rett før med høyst 10 prosent av avstanden til det nye målet. Målt på fjærene i 2.4: 2,6 til 6,5 prosent. En overgang som starter på nytt, gir et hopp på hele farten.
5. **Ugyldig inn:** `set()` med verdi utenfor grensene returnerer `false`, og `state` er uendret.
6. **Ingenting går av seg selv:** etter `advance(10000)` uten inndata er `state` og skjermbildet like som før.
7. **Ekte inndata:** klikk og berøring på punkt fra `MACHINE.point(id)`, dra for å dreie, to fingre velger ikke, tastatur.
8. **Flate:** ingen rulling (`scrollHeight <= innerHeight`), ingenting utenfor skjermen, ingen overlapp mellom faste felt eller merkelapper, trykkflater minst 44 px på 390 bredde, hver kontroll har navn.
9. **Budsjett:** `calls` og `tris` under `budget` i `machine.json`.
10. **Konsoll:** ingen feil.
11. **Redusert bevegelse:** samme sluttilstand etter ett bilde, uten mellombilder.
12. **Tekst:** testen feiler på tegnene U+2013 og U+2014, og på tall uten `status`. Språket kontrolleres ved lesing og nevnes i rapporten.
13. **Agentlesbarhet:** en økt som bare bruker roller og navn (`get_by_role`), uten koordinater og uten `window.MACHINE`, endrer én innstilling og leser riktig tall fra DOM.

Skrifter: testen feiler hvis sidens skrifter ikke er lastet. Mål justeres ikke etter reserveskrift.

Film av bevegelse lages bilde for bilde på simulert tid (`advance(1000 / 30)`, så skjermbilde), og settes sammen etterpå. Da er filmen jevn uansett maskin.
