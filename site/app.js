/* Læringsmotor GitHub Pages SPA (synkronisert med lokal FastAPI-app) */
const STORAGE_KEY = "laeringsmotor_state_v1";
const INTERVALS = [1, 3, 7, 16, 35];
const LEVEL_MULT = { grunnleggende: 1.0, middels: 1.5, avansert: 2.0 };

let DATA = null;
let STATE = null;
let CURRENT_VIEW = "home";
let ACTIVE_WIKI_ID = null;
let COURSE_FILTERS = { q: "", module: "", free: false, cert: false, level: "" };
let LAST_DRILL_RESULTS = null;
let LAST_ASK = null;

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch (_) {}
  }
  return {
    progress: {},
    mastery: {},
    errors: [],
    credentials: [],
    points_ledger: [],
    radar: null,
    extra_courses: [],
    sessions: [],
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE));
  updateSidebarBadges();
}

function awardPoints(event, points, ref) {
  if (STATE.points_ledger.some((p) => p.ref === ref)) return;
  STATE.points_ledger.unshift({ date: todayISO(), event, points, ref });
}

function totalPoints() {
  return STATE.points_ledger.reduce((acc, p) => acc + p.points, 0);
}

function allCourses() {
  return [...DATA.courses, ...(STATE.extra_courses || [])];
}

function getRadarItems() {
  if (!STATE.radar) STATE.radar = DATA.radar_seed.map((r) => ({ ...r }));
  return STATE.radar;
}

function getModuleLevels() {
  const concepts = DATA.wiki.filter((p) => p.type === "concept");
  return DATA.modules.map((mod) => {
    const modConcepts = concepts.filter((c) => c.module === mod.code);
    const mastered = modConcepts.filter((c) => {
      const m = STATE.mastery[c.id];
      return m && m.score >= 0.8 && (m.days || []).length >= 2;
    }).length;
    const level = modConcepts.length ? Math.round((mastered / modConcepts.length) * 100) : 0;
    return { ...mod, total: modConcepts.length, mastered, level };
  });
}

function getTimeline() {
  const now = new Date();
  const start = new Date("2026-12-05T00:00:00");
  const stop = new Date("2027-01-01T00:00:00");
  const deadline = new Date("2027-02-26T00:00:00");
  const dayMs = 86400000;
  return {
    week: Math.max(1, Math.floor((now - start) / (7 * dayMs)) + 1),
    daysToStop: Math.ceil((stop - now) / dayMs),
    daysToDeadline: Math.ceil((deadline - now) / dayMs),
  };
}

function dueDrillsCount() {
  const today = todayISO();
  const concepts = DATA.wiki.filter((p) => p.type === "concept");
  return concepts.filter((c) => {
    const m = STATE.mastery[c.id];
    return !m || !m.next_review || m.next_review <= today;
  }).length;
}

function updateSidebarBadges() {
  const tl = getTimeline();
  document.getElementById("sidebar-sub").textContent = `Målfrist: 26. feb 2027 · Uke ${tl.week}`;
  document.getElementById("badge-points").textContent = `${totalPoints()}p`;
  document.getElementById("badge-courses").textContent = allCourses().length;
  document.getElementById("badge-due").textContent = dueDrillsCount();
  document.getElementById("badge-creds").textContent = STATE.credentials.length;
  document.getElementById("badge-radar").textContent = getRadarItems().filter((r) => r.status === "ny").length;
}


function renderHome() {
  const tl = getTimeline();
  const mods = getModuleLevels();
  const courses = allCourses();
  const doneCount = courses.filter((c) => (STATE.progress[c.id]?.status) === "fullført").length;
  const due = dueDrillsCount();
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Læringsmotor</h1>
        <p class="page-subtitle">Uke ${tl.week} i planen · ${tl.daysToDeadline} dager til frist 26. februar 2027 (GitHub Pages)</p>
      </div>
      <div class="toolbar">
        <a href="#drill" class="btn-pill primary">Start dagens drill</a>
        <a href="#ask" class="btn-pill">Still spørsmål</a>
      </div>
    </div>
    <div class="alert-banner">
      <strong>Neste handling:</strong> ${due > 0 ? "Fullfør en drillrunde med 5 spørsmål for å øke modulnivået." : "Skriv din agentløkke i agent/loop.py og kjør test_agent_smoke.py lokalt."}
    </div>
    <div class="kpi-grid">
      <div class="glass-card glass-card-strong">
        <div class="kpi-label"><span>Poeng (innsats)</span><span class="tag">Ledger</span></div>
        <div class="kpi-value-row"><div class="kpi-value">${totalPoints()}</div><span class="kpi-pill ok">${doneCount}/${courses.length} kurs</span></div>
      </div>
      <div class="glass-card">
        <div class="kpi-label"><span>Forfalte drill</span><span class="tag">Nivå</span></div>
        <div class="kpi-value-row"><div class="kpi-value">${due}</div><span class="kpi-pill">${STATE.errors.length} i feilbank</span></div>
      </div>
      <div class="glass-card">
        <div class="kpi-label"><span>Stoppregel (1. jan 2027)</span><span class="tag">Port</span></div>
        <div class="kpi-value-row"><div class="kpi-value">${tl.daysToStop}</div><span class="kpi-pill warn">dager igjen</span></div>
      </div>
      <div class="glass-card">
        <div class="kpi-label"><span>Kunnskapsbase</span><span class="tag">LLM Wiki</span></div>
        <div class="kpi-value-row"><div class="kpi-value">${DATA.wiki.length}</div><span class="kpi-pill">${DATA.drills.length} drillspørsmål</span></div>
      </div>
    </div>
    <div class="glass-card">
      <div class="toolbar" style="margin-bottom:14px;">
        <div><h2 style="margin:0; font-size:18px;">Dokumentert nivå per modul (M01 til M15)</h2><p class="page-subtitle" style="margin:3px 0 0;">Kun drill på minst to ulike dager (mestring >= 0,8) flytter nivået.</p></div>
        <a href="#modules" class="btn-pill sm">Åpne pensumkart</a>
      </div>
      <div class="grid-3">
        ${mods.map((m) => `
          <div style="background:rgba(255,255,255,0.58); padding:12px 14px; border-radius:14px; border:1px solid rgba(255,255,255,0.85);">
            <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:600; margin-bottom:6px;">
              <span>${m.code} · ${esc(m.name)}</span><span>${m.level} %</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${m.level}%;"></div></div>
            <div style="font-size:11.5px; color:var(--text-soft); margin-top:6px;">${m.mastered} av ${m.total} begreper mestret</div>
          </div>`).join("")}
      </div>
    </div>
    <div class="grid-2">
      <div class="glass-card">
        <h3 style="margin-top:0;">Siste poenghendelser</h3>
        ${STATE.points_ledger.length ? `<ul style="padding-left:18px; margin:0; font-size:13.5px; line-height:1.7;">${STATE.points_ledger.slice(0, 6).map((p) => `<li><strong>+${p.points}p</strong> · ${esc(p.event)} <span style="color:var(--text-soft)">(${p.date})</span></li>`).join("")}</ul>` : `<p class="page-subtitle">Ingen poeng ført ennå. Fullfør et kurs eller legg inn et diplom.</p>`}
      </div>
      <div class="glass-card">
        <h3 style="margin-top:0;">Sikkerhetskopi av fremdrift</h3>
        <p class="page-subtitle">Fremdriften lagres lokalt i nettleseren din. Eksporter eller importer JSON når du bytter enhet.</p>
        <div class="toolbar" style="margin-top:12px;">
          <button class="btn-pill sm primary" onclick="exportBackup()">Eksporter JSON</button>
          <label class="btn-pill sm" style="cursor:pointer;">Importer JSON<input type="file" accept=".json" style="display:none;" onchange="importBackup(event)" /></label>
        </div>
      </div>
    </div>`;
}

function renderCourses() {
  const courses = allCourses().filter((c) => {
    if (COURSE_FILTERS.module && c.module !== COURSE_FILTERS.module) return false;
    if (COURSE_FILTERS.free && !c.is_free) return false;
    if (COURSE_FILTERS.cert && !c.gives_certificate) return false;
    if (COURSE_FILTERS.level && c.level !== COURSE_FILTERS.level) return false;
    if (COURSE_FILTERS.q && !(c.title + " " + c.provider + " " + c.module).toLowerCase().includes(COURSE_FILTERS.q.toLowerCase())) return false;
    return true;
  });
  return `
    <div class="page-header">
      <div><h1 class="page-title">Kurs og sertifiseringer</h1><p class="page-subtitle">${courses.length} oppføringer. Hurtiglenker åpner kurset i ny fane.</p></div>
      <div class="segmented">
        <button class="${!COURSE_FILTERS.free && !COURSE_FILTERS.cert ? "active" : ""}" onclick="setCourseToggle(false,false)">Alle</button>
        <button class="${COURSE_FILTERS.free ? "active" : ""}" onclick="setCourseToggle(true,false)">Kun gratis</button>
        <button class="${COURSE_FILTERS.cert ? "active" : ""}" onclick="setCourseToggle(false,true)">Gir sertifikat</button>
      </div>
    </div>
    <div class="glass-card toolbar">
      <input class="pill-input" type="search" value="${esc(COURSE_FILTERS.q)}" placeholder="Søk kurs eller tilbyder..." oninput="COURSE_FILTERS.q=this.value; render();" style="flex:1; min-width:180px;" />
      <select class="pill-select" onchange="COURSE_FILTERS.module=this.value; render();">
        <option value="">Alle moduler</option>
        ${DATA.modules.map((m) => `<option value="${m.code}" ${COURSE_FILTERS.module === m.code ? "selected" : ""}>${m.code} · ${esc(m.name)}</option>`).join("")}
      </select>
      <select class="pill-select" onchange="COURSE_FILTERS.level=this.value; render();">
        <option value="">Alle nivåer</option>
        ${["grunnleggende", "middels", "avansert"].map((l) => `<option value="${l}" ${COURSE_FILTERS.level === l ? "selected" : ""}>${l[0].toUpperCase() + l.slice(1)}</option>`).join("")}
      </select>
    </div>
    <div style="overflow-x:auto;">
      <table class="data-table">
        <thead><tr><th>Kurs</th><th>Modul</th><th>Nivå / Timer</th><th>Pris</th><th>Status</th><th>Lenke</th></tr></thead>
        <tbody>
          ${courses.map((c) => {
            const p = STATE.progress[c.id] || { status: "planlagt", percent: 0 };
            return `<tr>
              <td><strong><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}</a></strong><div style="font-size:12px; color:var(--text-soft);">${esc(c.provider)}</div></td>
              <td><span class="tag">${c.module}</span></td>
              <td>${esc(c.level)} · ${c.hours}t</td>
              <td>${c.is_free ? `<span class="tag free">Gratis</span>` : `<span class="tag warn">${esc(c.price)}</span>`} ${c.gives_certificate ? `<span class="tag cert">Bevis</span>` : ""}</td>
              <td>
                <select class="pill-select" style="padding:5px 10px; font-size:12px;" onchange="setCourseStatus('${esc(c.id)}', this.value)">
                  <option value="planlagt" ${p.status === "planlagt" ? "selected" : ""}>Planlagt</option>
                  <option value="i gang" ${p.status === "i gang" ? "selected" : ""}>I gang</option>
                  <option value="fullført" ${p.status === "fullført" ? "selected" : ""}>Fullført</option>
                </select>
              </td>
              <td><a href="${esc(c.url)}" target="_blank" rel="noopener" class="btn-pill sm primary">Åpne</a></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderModules() {
  if (ACTIVE_WIKI_ID) {
    const page = DATA.wiki.find((w) => w.id === ACTIVE_WIKI_ID);
    if (page) {
      return `
        <div class="page-header">
          <div><h1 class="page-title">${esc(page.title)}</h1><p class="page-subtitle">${page.module} · Kilder: ${esc(page.sources.join(", "))} · Oppdatert ${esc(page.updated)}</p></div>
          <div class="toolbar">
            <button class="btn-pill" onclick="ACTIVE_WIKI_ID=null; render();">Tilbake til moduler</button>
            <a href="#drill" class="btn-pill primary">Øv med drill</a>
          </div>
        </div>
        <article class="glass-card glass-card-strong wiki-prose">${page.html}</article>`;
    }
  }
  const mods = getModuleLevels();
  return `
    <div class="page-header">
      <div><h1 class="page-title">Pensumkart og LLM Wiki</h1><p class="page-subtitle">15 moduler. Trykk på et begrep for å lese den kildesikrede wikisiden.</p></div>
      <a href="#drill" class="btn-pill primary">Øv med drill</a>
    </div>
    <div class="grid-3">
      ${mods.map((m) => {
        const items = DATA.wiki.filter((w) => w.module === m.code);
        return `<div class="glass-card" style="display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;"><span class="tag">${m.code}</span><span class="kpi-pill ${m.level >= 80 ? "ok" : ""}">Nivå ${m.level} %</span></div>
          <div><h3 style="margin:0; font-size:16px;">${esc(m.name)}</h3><p class="page-subtitle" style="font-size:12.5px; margin-top:4px;">${esc(m.desc)}</p></div>
          <div class="progress-track"><div class="progress-fill" style="width:${m.level}%;"></div></div>
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${items.map((w) => {
              const sc = Math.round(((STATE.mastery[w.id]?.score) || 0) * 100);
              return `<button class="nav-item" style="background:rgba(255,255,255,0.62); cursor:pointer; text-align:left;" onclick="ACTIVE_WIKI_ID='${esc(w.id)}'; render();"><span>${esc(w.title)}</span><span style="color:var(--ruri-600); font-weight:600;">${sc}%</span></button>`;
            }).join("")}
          </div>
        </div>`;
      }).join("")}
    </div>`;
}


function searchWikiLocal(query) {
  const tokens = query.toLowerCase().split(/\W+/).filter((t) => t.length > 1);
  if (!tokens.length) return [];
  return DATA.wiki
    .map((page) => {
      const hay = (page.title + " " + page.module + " " + page.plain).toLowerCase();
      let score = 0;
      tokens.forEach((t) => {
        if (page.title.toLowerCase().includes(t)) score += 3;
        if (hay.includes(t)) score += 1;
      });
      return { page, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.page);
}

function renderAsk() {
  return `
    <div class="page-header">
      <div><h1 class="page-title">Spør kunnskapsbasen</h1><p class="page-subtitle">Søk i alle ${DATA.wiki.length} kildesikrede wikisider, med gjetning først og minne fra feilbanken.</p></div>
    </div>
    <div class="grid-2">
      <form class="glass-card glass-card-strong" onsubmit="handleAsk(event)" style="display:flex; flex-direction:column; gap:12px;">
        <label style="font-size:12.5px; font-weight:600;">Spørsmål
          <textarea class="glass-textarea" id="ask-q" rows="3" required placeholder="Eksempel: Hva er KV-cache og 4-bit kvantisering?">${esc(LAST_ASK?.q || "")}</textarea>
        </label>
        <label style="font-size:12.5px; font-weight:600;">Din gjetning først (én setning, tutorregel 1)
          <input class="pill-input" id="ask-guess" type="text" value="${esc(LAST_ASK?.guess || "")}" placeholder="Skriv gjetningen din før svaret..." style="width:100%; margin-top:4px;" />
        </label>
        <button type="submit" class="btn-pill primary">Spør wikien</button>
      </form>
      <div class="glass-card" style="display:flex; flex-direction:column; gap:12px;">
        <h3 style="margin:0;">Svar og kilder</h3>
        ${LAST_ASK ? `
          <div style="white-space:pre-line; font-size:14px; line-height:1.6;">${esc(LAST_ASK.answer)}</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${LAST_ASK.hits.map((h) => `<button class="tag" style="border:none; cursor:pointer;" onclick="ACTIVE_WIKI_ID='${esc(h.id)}'; location.hash='#modules';">${esc(h.title)} (${esc(h.sources.join(", "))})</button>`).join("")}
          </div>
          ${!LAST_ASK.hits.length ? `<button class="btn-pill sm primary" onclick="addTopicToRadar('${esc(LAST_ASK.q)}')">Legg tema i radarens innboks</button>` : ""}
        ` : `<p class="page-subtitle">Still et spørsmål for å slå opp i LLM-wikien med kildereferanser.</p>`}
        ${STATE.errors.length ? `<div style="border-top:1px solid var(--glass-edge); padding-top:10px;"><div class="nav-section-label" style="padding:0;">Siste feil i minnelaget</div>${STATE.errors.slice(0, 3).map((e) => `<div style="font-size:12px; margin-top:4px;"><strong>${esc(e.question)}</strong> (Fasit: ${esc(e.correct.slice(0, 80))})</div>`).join("")}</div>` : ""}
      </div>
    </div>`;
}

function getNextDrillBatch() {
  const today = todayISO();
  return [...DATA.drills]
    .sort((a, b) => {
      const ma = STATE.mastery[a.concept_id] || { score: 0, next_review: null };
      const mb = STATE.mastery[b.concept_id] || { score: 0, next_review: null };
      const da = !ma.next_review || ma.next_review <= today ? 0 : 1;
      const db = !mb.next_review || mb.next_review <= today ? 0 : 1;
      return da !== db ? da - db : ma.score - mb.score;
    })
    .slice(0, 5);
}

function renderDrill() {
  const batch = getNextDrillBatch();
  return `
    <div class="page-header">
      <div><h1 class="page-title">Drill og feilbank</h1><p class="page-subtitle">Fem spørsmål per økt. Intervaller: 1, 3, 7, 16 og 35 dager. Feil svar nullstiller til 1 dag.</p></div>
      <button class="btn-pill" onclick="LAST_DRILL_RESULTS=null; render();">Ny runde (5 spørsmål)</button>
    </div>
    ${LAST_DRILL_RESULTS ? `
      <div class="glass-card glass-card-strong">
        <h2 style="margin-top:0;">Resultat fra runden</h2>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${LAST_DRILL_RESULTS.map((r) => `
            <div style="padding:12px; border-radius:14px; background:rgba(255,255,255,0.68);">
              <div style="display:flex; justify-content:space-between; gap:8px;"><strong>${esc(r.question)}</strong><span class="kpi-pill ${r.ok ? "ok" : "bad"}">${r.ok ? "Riktig" : "Lagt i feilbank"}</span></div>
              <div style="font-size:13px; margin-top:4px;">Ditt svar: ${esc(r.user || "(tomt)")}</div>
              <div style="font-size:13px; margin-top:4px; color:var(--ruri-700);"><strong>Fasit [${esc(r.source_id)}]:</strong> ${esc(r.answer_key)}</div>
              <div style="font-size:11.5px; color:var(--text-soft); margin-top:4px;">Mestring: ${Math.round(r.score * 100)} % · Neste repetisjon: ${r.next_review}</div>
            </div>`).join("")}
        </div>
      </div>` : `
      <form onsubmit="submitDrill(event)" style="display:flex; flex-direction:column; gap:12px;">
        ${batch.map((d, idx) => `
          <div class="glass-card">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span class="tag">${esc(d.concept_id)}</span><span style="font-size:12px; color:var(--text-soft);">Kilde: ${esc(d.source_id)}</span></div>
            <p style="font-weight:600; margin:0 0 8px;">${idx + 1}. ${esc(d.question)}</p>
            <textarea class="glass-textarea" name="d_${idx}" rows="2" placeholder="Skriv svaret ditt her..."></textarea>
          </div>`).join("")}
        <div><button type="submit" class="btn-pill primary">Rett alle fem svar</button></div>
      </form>`}
    <div class="glass-card">
      <h3 style="margin-top:0;">Feilbank (${STATE.errors.length})</h3>
      ${STATE.errors.length ? `<table class="data-table"><thead><tr><th>Dato</th><th>Spørsmål</th><th>Ditt svar</th><th>Fasit</th></tr></thead><tbody>${STATE.errors.slice(0, 10).map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(e.question)}</td><td>${esc(e.robin)}</td><td>${esc(e.correct)}</td></tr>`).join("")}</tbody></table>` : `<p class="page-subtitle">Feilbanken er tom.</p>`}
    </div>`;
}

function buildLinkedInUrl(c) {
  const p = new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: c.title || "", organizationName: c.issuer || "" });
  if (c.issued && c.issued.includes("-")) {
    const [y, m] = c.issued.split("-");
    p.set("issueYear", y); p.set("issueMonth", String(parseInt(m, 10) || 1));
  }
  if (c.url) p.set("certUrl", c.url);
  if (c.credential_id) p.set("certId", c.credential_id);
  return `https://www.linkedin.com/profile/add?${p.toString()}`;
}

function renderCredentials() {
  const track = [
    { name: "CCA-F (Anthropic)", status: "Avventer partnerstatus", mod: "M08, M09, M02, M13" },
    { name: "Microsoft AB-100", status: "Planlagt", mod: "M08" },
    { name: "Microsoft AB-620", status: "Planlagt", mod: "M10" },
    { name: "Microsoft AB-731", status: "Planlagt", mod: "M11" },
  ];
  return `
    <div class="page-header"><div><h1 class="page-title">Diplomer, sertifikater og LinkedIn</h1><p class="page-subtitle">Registrer diplomer, importer LinkedIn Certifications.csv, eller åpne ferdig LinkedIn-lenke.</p></div></div>
    <div class="glass-card"><h3 style="margin-top:0;">Sertifiseringsspor</h3><div class="grid-2">${track.map((t) => `<div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border-radius:12px; background:rgba(255,255,255,0.62);"><div><strong>${esc(t.name)}</strong><div style="font-size:12px; color:var(--text-soft);">Moduler: ${esc(t.mod)}</div></div><span class="tag ${t.status.includes("Avventer") ? "warn" : ""}">${esc(t.status)}</span></div>`).join("")}</div></div>
    <div class="grid-2">
      <form class="glass-card glass-card-strong" onsubmit="addCredential(event)" style="display:flex; flex-direction:column; gap:10px;">
        <h3 style="margin:0;">1. Legg inn diplom</h3>
        <input class="pill-input" name="title" required placeholder="Tittel (f.eks. CS50 AI)" />
        <input class="pill-input" name="issuer" required placeholder="Utsteder (f.eks. Harvard)" />
        <input class="pill-input" name="issued" placeholder="Utstedt (ÅÅÅÅ-MM)" />
        <input class="pill-input" name="credential_id" placeholder="Credential ID (valgfri)" />
        <input class="pill-input" name="url" type="url" placeholder="Credential URL (https://...)" />
        <select class="pill-select" name="kind"><option value="kursbevis">Kursbevis (+40p)</option><option value="grunn">Proktorert grunnnivå (+150p)</option><option value="ekspert">Proktorert ekspert (+300p)</option></select>
        <button type="submit" class="btn-pill primary">Lagre diplom</button>
      </form>
      <div class="glass-card" style="display:flex; flex-direction:column; gap:12px;">
        <h3 style="margin:0;">2. Importer LinkedIn Certifications.csv</h3>
        <p class="page-subtitle">Leser CSV-eksport direkte i nettleseren uten å sende data ut av maskinen, og hopper over duplikater.</p>
        <input type="file" accept=".csv" onchange="importLinkedInCsvClient(event)" />
      </div>
    </div>
    <div class="glass-card">
      <h3 style="margin-top:0;">Registrerte diplomer (${STATE.credentials.length})</h3>
      ${STATE.credentials.length ? `<table class="data-table"><thead><tr><th>Tittel</th><th>Utsteder</th><th>Utstedt</th><th>LinkedIn</th></tr></thead><tbody>${STATE.credentials.map((c) => `<tr><td><strong>${esc(c.title)}</strong></td><td>${esc(c.issuer)}</td><td>${esc(c.issued || "Ikke oppgitt")}</td><td><a href="${esc(buildLinkedInUrl(c))}" target="_blank" rel="noopener" class="btn-pill sm primary">Legg til på LinkedIn</a></td></tr>`).join("")}</tbody></table>` : `<p class="page-subtitle">Ingen diplomer registrert ennå.</p>`}
    </div>`;
}


function renderRadar() {
  const items = getRadarItems();
  const weekly = items.filter((i) => i.priority === "weekly" && i.status === "ny").slice(0, 5);
  return `
    <div class="page-header"><div><h1 class="page-title">Radar og ukessammendrag</h1><p class="page-subtitle">Godkjenn eller avvis funn med ett trykk (R8). Godkjente kurs legges rett inn i kurskatalogen.</p></div></div>
    ${weekly.length ? `<div class="glass-card glass-card-strong"><h3 style="margin-top:0;">Ukentlig sammendrag</h3><ul style="margin:0; padding-left:18px; line-height:1.7;">${weekly.map((w) => `<li><span class="tag">${esc(w.item_type)}</span> <strong><a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.title)}</a></strong>: ${esc(w.reason)}</li>`).join("")}</ul></div>` : ""}
    <div class="glass-card">
      <h3 style="margin-top:0;">Radarinnboks (${items.length})</h3>
      <table class="data-table">
        <thead><tr><th>Type</th><th>Funn</th><th>Prioritet</th><th>Status</th><th>Handling</th></tr></thead>
        <tbody>
          ${items.map((item) => `<tr>
            <td><span class="tag">${esc(item.item_type)}</span></td>
            <td><strong><a href="${esc(item.url)}" target="_blank" rel="noopener">${esc(item.title)}</a></strong><div style="font-size:12px; color:var(--text-soft);">${esc(item.provider)} · ${esc(item.reason)}</div></td>
            <td><span class="tag ${item.priority === "immediate" ? "free" : ""}">${esc(item.priority)}</span></td>
            <td>${esc(item.status)}</td>
            <td>${item.status === "ny" ? `<div style="display:flex; gap:6px;"><button class="btn-pill sm primary" onclick="decideRadar('${esc(item.id)}','godkjent')">Godkjenn</button><button class="btn-pill sm" onclick="decideRadar('${esc(item.id)}','avvist')">Avvis</button></div>` : `<span style="font-size:12px; color:var(--text-soft);">Behandlet</span>`}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderCalculator() {
  const d = DATA.calculator_defaults;
  return `
    <div class="page-header"><div><h1 class="page-title">Kalkulator: Lokal maskinvare mot sky-API</h1><p class="page-subtitle">Standardverdier fra data/models.yaml (as_of: ${esc(d.as_of)} · ${esc(d.source)}).</p></div></div>
    <div class="grid-2">
      <div class="glass-card glass-card-strong" style="display:flex; flex-direction:column; gap:10px;">
        <h3 style="margin:0;">Parametere (oppdateres i sanntid)</h3>
        <label>Input-tokens/dag <input id="c-in" class="pill-input" type="number" value="${d.tokens_per_day_input}" oninput="recalc()" style="width:100%;" /></label>
        <label>Output-tokens/dag <input id="c-out" class="pill-input" type="number" value="${d.tokens_per_day_output}" oninput="recalc()" style="width:100%;" /></label>
        <div style="display:flex; gap:8px;">
          <label style="flex:1;">API inn (USD/1M) <input id="c-pin" class="pill-input" type="number" step="0.01" value="${d.api_input_usd_per_1m}" oninput="recalc()" style="width:100%;" /></label>
          <label style="flex:1;">API ut (USD/1M) <input id="c-pout" class="pill-input" type="number" step="0.01" value="${d.api_output_usd_per_1m}" oninput="recalc()" style="width:100%;" /></label>
        </div>
        <div style="display:flex; gap:8px;">
          <label style="flex:1;">Maskinvare (NOK) <input id="c-hw" class="pill-input" type="number" value="${d.hardware_cost_nok}" oninput="recalc()" style="width:100%;" /></label>
          <label style="flex:1;">Effekt (W) <input id="c-w" class="pill-input" type="number" value="${d.hardware_watts}" oninput="recalc()" style="width:100%;" /></label>
        </div>
        <div style="display:flex; gap:8px;">
          <label style="flex:1;">Strøm (NOK/kWh) <input id="c-kwh" class="pill-input" type="number" step="0.1" value="${d.electricity_nok_per_kwh}" oninput="recalc()" style="width:100%;" /></label>
          <label style="flex:1;">Timer bruk/dag <input id="c-hrs" class="pill-input" type="number" step="0.5" value="${d.utilization_hours_per_day}" oninput="recalc()" style="width:100%;" /></label>
        </div>
      </div>
      <div class="glass-card" id="calc-output" style="display:flex; flex-direction:column; gap:14px;"></div>
    </div>`;
}

function recalc() {
  const box = document.getElementById("calc-output");
  if (!box) return;
  const inTok = +document.getElementById("c-in").value || 0;
  const outTok = +document.getElementById("c-out").value || 0;
  const pIn = +document.getElementById("c-pin").value || 0;
  const pOut = +document.getElementById("c-pout").value || 0;
  const hw = +document.getElementById("c-hw").value || 0;
  const w = +document.getElementById("c-w").value || 0;
  const kwh = +document.getElementById("c-kwh").value || 0;
  const hrs = +document.getElementById("c-hrs").value || 0;
  const fx = DATA.calculator_defaults.usd_to_nok || 10.8;
  const life = DATA.calculator_defaults.hardware_lifetime_months || 36;
  const apiMonth = (((inTok / 1e6) * pIn + (outTok / 1e6) * pOut) * 30 * fx);
  const pwrMonth = (w / 1000) * hrs * 30 * kwh;
  const localMonth = hw / life + pwrMonth;
  const saving = apiMonth - pwrMonth;
  const be = saving > 0 ? (hw / saving).toFixed(1) : null;
  box.innerHTML = `
    <h3 style="margin:0;">Resultat</h3>
    <div class="kpi-grid">
      <div style="background:rgba(255,255,255,0.65); padding:14px; border-radius:14px;"><div class="kpi-label">API per måned</div><div class="kpi-value" style="font-size:26px; margin-top:6px;">${apiMonth.toFixed(0)} kr</div></div>
      <div style="background:rgba(255,255,255,0.65); padding:14px; border-radius:14px;"><div class="kpi-label">Lokal (avskrevet + strøm)</div><div class="kpi-value" style="font-size:26px; margin-top:6px;">${localMonth.toFixed(0)} kr</div></div>
    </div>
    <div class="alert-banner"><strong>Break-even:</strong> ${be ? `${be} måneder. ${+be <= life ? "Lokal maskinvare lønner seg innen levetiden." : "Sky-API er billigere ved dette volumet."}` : "Sky-API er billigere (strømkost overstiger API-kost)."}</div>
    <div style="font-size:12.5px; color:var(--text-muted);">Referansemodeller (${esc(DATA.as_of)}):<ul style="margin:6px 0 0; padding-left:18px;">${DATA.models.map((m) => `<li><strong>${esc(m.display_name)}</strong> (${esc(m.status)}): $${m.input_usd_per_1m} inn / $${m.output_usd_per_1m} ut per 1M tokens</li>`).join("")}</ul></div>`;
}

function setCourseToggle(free, cert) { COURSE_FILTERS.free = free; COURSE_FILTERS.cert = cert; render(); }

function setCourseStatus(id, status) {
  STATE.progress[id] = { status, percent: status === "fullført" ? 100 : status === "i gang" ? 50 : 0 };
  if (status === "fullført") {
    const c = allCourses().find((x) => x.id === id);
    if (c) awardPoints(`Kurs fullført: ${c.title}`, Math.min(60, Math.round(c.hours * (LEVEL_MULT[c.level] || 1))), `course:${id}`);
  }
  saveState(); render();
}

function handleAsk(e) {
  e.preventDefault();
  const q = document.getElementById("ask-q").value.trim();
  const guess = document.getElementById("ask-guess").value.trim();
  const hits = searchWikiLocal(q);
  let answer = "Vet ikke (MISSING). Wikien har ingen dekning for dette temaet ennå. Legg temaet i radarens innboks under.";
  if (hits.length) {
    const prefix = guess ? `Takk for gjetningen din («${guess}»). Sammenlign med wikien:\n\n` : "";
    answer = prefix + hits.map((h) => `• ${h.title} [${h.sources.join(", ")}]: ${h.plain.split("\n").find((l) => l && !l.startsWith("#")) || h.excerpt}`).join("\n\n");
  }
  LAST_ASK = { q, guess, hits, answer };
  render();
}

function addTopicToRadar(topic) {
  getRadarItems().unshift({ id: `r-${Date.now()}`, item_type: "artikkel", title: topic, provider: "Spør-innboks", url: "https://arxiv.org/", price: "Gratis", level: "middels", module: "M08", priority: "weekly", status: "ny", reason: "Lagt til fra Spør fordi wikien manglet dekning." });
  saveState(); location.hash = "#radar";
}

function submitDrill(e) {
  e.preventDefault();
  const batch = getNextDrillBatch();
  const fd = new FormData(e.target);
  const today = todayISO();
  LAST_DRILL_RESULTS = batch.map((d, idx) => {
    const user = String(fd.get(`d_${idx}`) || "").trim();
    const low = user.toLowerCase();
    const hits = (d.keywords || []).filter((k) => low.includes(k.toLowerCase())).length;
    const ok = Boolean(user) && hits >= Math.max(1, Math.min(2, (d.keywords || []).length));
    const prev = STATE.mastery[d.concept_id] || { score: 0, count: 0, idx: 0, days: [] };
    const days = prev.days.includes(today) ? prev.days : [...prev.days, today];
    let score = prev.count > 0 ? prev.score * 0.6 + (ok ? 0.4 : 0) : (ok ? 1.0 : 0.0);
    if (ok) score = Math.max(score, prev.count >= 1 ? 0.8 : 0.75);
    const nextIdx = ok ? Math.min(prev.idx + 1, INTERVALS.length - 1) : 0;
    const next_review = addDaysISO(INTERVALS[nextIdx]);
    STATE.mastery[d.concept_id] = { score: +score.toFixed(3), count: prev.count + 1, idx: nextIdx, days, next_review };
    if (!ok) STATE.errors.unshift({ date: today, question: d.question, robin: user || "(tomt)", correct: d.answer_key });
    return { question: d.question, user, answer_key: d.answer_key, source_id: d.source_id, ok, score, next_review };
  });
  saveState(); render();
}

function addCredential(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const c = { id: Date.now(), title: fd.get("title"), issuer: fd.get("issuer"), issued: fd.get("issued"), credential_id: fd.get("credential_id"), url: fd.get("url") };
  STATE.credentials.unshift(c);
  const kind = fd.get("kind");
  awardPoints(`Diplom registrert: ${c.title}`, kind === "ekspert" ? 300 : kind === "grunn" ? 150 : 40, `cred:${c.id}`);
  saveState(); render();
}

function importLinkedInCsvClient(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const lines = String(reader.result || "").split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return;
    const headers = lines[0].split(",").map((h) => h.replace(/^"|"$/g, "").trim());
    lines.slice(1).forEach((line) => {
      const cols = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim());
      const row = Object.fromEntries(headers.map((h, i) => [h, cols[i] || ""]));
      const title = row.Name || row.Title || "";
      const issuer = row.Authority || row.Issuer || "";
      if (!title) return;
      if (STATE.credentials.some((c) => c.title.toLowerCase() === title.toLowerCase() && c.issuer.toLowerCase() === issuer.toLowerCase())) return;
      STATE.credentials.unshift({ id: Date.now() + Math.random(), title, issuer, issued: row["Started On"] || "", credential_id: row["License Number"] || "", url: row.Url || "" });
    });
    saveState(); render();
  };
  reader.readAsText(file);
}

function decideRadar(id, decision) {
  const item = getRadarItems().find((r) => r.id === id);
  if (!item) return;
  item.status = decision;
  if (decision === "godkjent" && item.item_type === "kurs") {
    STATE.extra_courses.push({ id: `radar-${id}`, title: item.title, provider: item.provider, url: item.url, price: item.price || "Gratis", is_free: (item.price || "").toLowerCase().includes("gratis"), level: item.level || "middels", hours: 10, module: item.module || "M08", gives_certificate: false });
  }
  saveState(); render();
}

function exportBackup() {
  const blob = new Blob([JSON.stringify(STATE, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `laeringsmotor-backup-${todayISO()}.json`; a.click();
}

function importBackup(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try { STATE = JSON.parse(String(reader.result)); saveState(); render(); } catch (_) {}
  };
  reader.readAsText(file);
}

function render() {
  document.querySelectorAll("[data-nav]").forEach((el) => el.classList.toggle("active", el.dataset.nav === CURRENT_VIEW));
  const root = document.getElementById("app-root");
  const views = { home: renderHome, courses: renderCourses, modules: renderModules, ask: renderAsk, drill: renderDrill, credentials: renderCredentials, radar: renderRadar, calculator: renderCalculator };
  root.innerHTML = (views[CURRENT_VIEW] || renderHome)();
  if (CURRENT_VIEW === "calculator") recalc();
}

function syncHash() {
  const h = (location.hash || "#home").replace("#", "");
  CURRENT_VIEW = ["home", "courses", "modules", "ask", "drill", "credentials", "radar", "calculator"].includes(h) ? h : "home";
  document.getElementById("sidebar")?.classList.remove("open");
  if (DATA) render();
}

window.addEventListener("hashchange", syncHash);
fetch("data.json").then((r) => r.json()).then((d) => {
  DATA = d; STATE = loadState(); updateSidebarBadges(); syncHash();
});
