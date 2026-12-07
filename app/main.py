"""FastAPI-applikasjon for Læringsmotor (lokal på 127.0.0.1:8765)."""

from __future__ import annotations

import contextlib
import html
import json
import os
import re
import sys
from datetime import date
from pathlib import Path
from typing import Any
from urllib.parse import quote, urlparse

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from agent.tools import get_progress, list_courses, read_page, search_wiki
from app.db import ROOT_DIR, get_conn, init_db
from app.llm import complete_text, load_models_config
from app.seed import seed_all
from app.services import (
    award_points,
    build_linkedin_add_url,
    calculate_local_vs_api,
    get_plan_timeline,
    import_linkedin_csv,
    index_wiki_to_db,
    is_agent_loop_ready,
    parse_frontmatter,
    record_drill_result,
    update_course_progress,
)
from memory.adapter import LocalMemoryAdapter

load_dotenv(ROOT_DIR / ".env")

@contextlib.asynccontextmanager
async def lifespan(_app: FastAPI):
    seed_all()
    yield


app = FastAPI(title="Læringsmotor", version="1.0.0", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=str(ROOT_DIR / "app" / "static")), name="static")
templates = Jinja2Templates(directory=str(ROOT_DIR / "app" / "templates"))

LOOPBACK_SERVER_HOSTS = {"127.0.0.1", "localhost", "::1", "testserver"}
LOOPBACK_CLIENT_HOSTS = {"127.0.0.1", "localhost", "::1", "testclient"}


def _bound_non_loopback_host() -> str | None:
    """Sjekker om prosessen ble startet med --host utenfor loopback (f.eks. uvicorn --host 0.0.0.0)."""
    argv = sys.argv
    for idx, arg in enumerate(argv):
        if arg == "--host" and idx + 1 < len(argv):
            host = argv[idx + 1].strip()
            if host not in LOOPBACK_SERVER_HOSTS:
                return host
        elif arg.startswith("--host="):
            host = arg.split("=", 1)[1].strip()
            if host not in LOOPBACK_SERVER_HOSTS:
                return host
    return None


@app.middleware("http")
async def enforce_loopback_middleware(request: Request, call_next: Any) -> Any:
    """R4: Nekter skrivende ruter og /mcp når tjener eller klient ikke er loopback."""
    is_write = request.method.upper() not in ("GET", "HEAD", "OPTIONS")
    is_mcp = request.url.path.startswith("/mcp")
    if is_write or is_mcp:
        bad_bind = _bound_non_loopback_host()
        server = request.scope.get("server")
        server_host = str(server[0]) if server else ""
        client_host = str(request.client.host) if request.client else ""
        if (
            bad_bind is not None
            or server_host not in LOOPBACK_SERVER_HOSTS
            or client_host not in LOOPBACK_CLIENT_HOSTS
        ):
            return JSONResponse(
                status_code=403,
                content={
                    "detail": (
                        f"Blokkert (R4): skrivende ruter og /mcp tillates kun på loopback "
                        f"(bind={bad_bind or server_host}, klient={client_host})."
                    )
                },
            )
    return await call_next(request)

MODULES_META = [
    ("M01", "Modellen innenfra", "Tokens, embeddings, attention og skaleringslover"),
    ("M02", "Resonnering", "Chain of Thought, self-consistency og faithfulness"),
    ("M03", "Tilpasning til et fagområde", "Instruks, RAG, LoRA, QLoRA og destillering"),
    ("M04", "Data som gir forsprang", "Egne data, eval-datasett, syntetiske data og lisens"),
    ("M05", "Åpne vekter mot lukkede API-er", "Lisens mot drift, TCO, ROI og break-even"),
    ("M06", "Modellstørrelse og kapasitet", "Kvantisering, KV-cache, PagedAttention og tok/s"),
    ("M07", "GPU og brikker", "HBM-båndbredde, FlashAttention og akseleratorer"),
    ("M08", "Agenten", "Løkke, verktøy, ReAct, MCP og kontekst"),
    ("M09", "Styring av agenten", "Instruksfiler, skills, deterministiske hooks og plugins"),
    ("M10", "Infrastruktur og sikkerhet", "API-gateway, prompt injection og guardrails"),
    ("M11", "Evals", "Testtilfeller, regresjon, SWE-bench og dommermodeller"),
    ("M12", "Abliterated og ufiltrerte modeller", "Konsept, nektelsesretning og virksomhetsrisiko (R10)"),
    ("M13", "Minne og kunnskap", "RAG mot LLM Wiki mot minnelag"),
    ("M14", "Økonomi og marked", "Tokenpriser, modellnivåer, caching og batch"),
    ("M15", "Regulering", "EU AI Act, GDPR og datalagring i Norden"),
]


def base_context(request: Request, active_nav: str) -> dict[str, Any]:
    init_db()
    prog = get_progress()
    conn = get_conn()
    try:
        radar_new = conn.execute(
            "SELECT COUNT(*) FROM radar_items WHERE status = 'ny'"
        ).fetchone()[0]
        cred_count = conn.execute("SELECT COUNT(*) FROM credentials").fetchone()[0]
    finally:
        conn.close()
    return {
        "request": request,
        "active_nav": active_nav,
        "progress": prog,
        "timeline": get_plan_timeline(),
        "radar_new": radar_new,
        "cred_count": cred_count,
        "agent_ready": is_agent_loop_ready(),
        "llm_provider": os.getenv("LLM_PROVIDER", "none"),
        "modules_meta": MODULES_META,
    }


def _safe_href(raw_url: str) -> str:
    """Tillater kun http/https og relative stier; blokkerer javascript:/data: URI-er."""
    cleaned = html.unescape(raw_url).strip()
    if cleaned.startswith(("/", "#")):
        return html.escape(cleaned, quote=True)
    parsed = urlparse(cleaned)
    if parsed.scheme.lower() in ("http", "https") and parsed.netloc:
        return html.escape(cleaned, quote=True)
    return "#"


def _resolve_wiki_link_id(href: str, wiki_root: Path | None = None, source_dir: Path | None = None) -> str:
    """Slår opp frontmatter-id for en intern .md-lenke, med fallback til filnavnstamme."""
    clean = html.unescape(href).split("#")[0]
    root = (wiki_root or (ROOT_DIR / "wiki")).resolve()
    candidates: list[Path] = []
    if source_dir is not None:
        candidates.append((source_dir / clean).resolve())
    candidates.append((root / clean).resolve())
    for cand in candidates:
        if cand.exists() and cand.is_file() and cand.is_relative_to(root):
            meta, _ = parse_frontmatter(cand.read_text(encoding="utf-8"))
            if meta.get("id"):
                return str(meta["id"])
    return Path(clean).stem


def simple_markdown_html(
    md_text: str,
    wiki_root: Path | None = None,
    source_dir: Path | None = None,
) -> str:
    """Enkel sikker HTML-rendering av markdown-wikisider uten ekstra avhengighet (R7)."""
    body = re.sub(r"^---\n.*?\n---\n?", "", md_text, flags=re.DOTALL).strip()
    html_lines: list[str] = []
    in_list = False
    for raw_line in body.splitlines():
        line = raw_line.strip()
        if not line:
            if in_list:
                html_lines.append("</ul>")
                in_list = False
            continue
        escaped = html.escape(line, quote=True)
        escaped = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", escaped)
        escaped = re.sub(r"`(.+?)`", r"<code>\1</code>", escaped)
        escaped = re.sub(
            r"\[([^\]]+)\]\(([^)]+)\)",
            lambda m: (
                f'<a href="/moduler/wiki/{quote(_resolve_wiki_link_id(m.group(2), wiki_root, source_dir), safe="")}">{m.group(1)}</a>'
                if html.unescape(m.group(2)).split("#")[0].endswith(".md")
                else f'<a href="{_safe_href(m.group(2))}" target="_blank" rel="noopener">{m.group(1)}</a>'
            ),
            escaped,
        )
        if escaped.startswith("### "):
            html_lines.append(f"<h3>{escaped[4:]}</h3>")
        elif escaped.startswith("## "):
            html_lines.append(f"<h2>{escaped[3:]}</h2>")
        elif escaped.startswith("# "):
            html_lines.append(f"<h1>{escaped[2:]}</h1>")
        elif escaped.startswith("- "):
            if not in_list:
                html_lines.append("<ul>")
                in_list = True
            html_lines.append(f"<li>{escaped[2:]}</li>")
        else:
            html_lines.append(f"<p>{escaped}</p>")
    if in_list:
        html_lines.append("</ul>")
    return "\n".join(html_lines)


@app.get("/", response_class=HTMLResponse)
def page_home(request: Request) -> HTMLResponse:
    ctx = base_context(request, "home")
    conn = get_conn()
    try:
        recent_points = [
            dict(r)
            for r in conn.execute(
                "SELECT created_at, event, points FROM points_ledger ORDER BY id DESC LIMIT 6"
            ).fetchall()
        ]
        recent_evals = [
            dict(r)
            for r in conn.execute(
                "SELECT ran_at, git_commit, passed, total FROM eval_runs ORDER BY id DESC LIMIT 5"
            ).fetchall()
        ]
    finally:
        conn.close()

    next_action = (
        "Fullfør dagens drillrunde for å øke modulnivået."
        if ctx["progress"]["due_drills"] > 0
        else "Bygg Robins agentløkke i agent/loop.py og kjør test_agent_smoke.py."
        if not ctx["agent_ready"]
        else "Kjør eval-settet i evals/run.py og logg neste kursøkt."
    )
    ctx.update(
        {
            "next_action": next_action,
            "recent_points": recent_points,
            "recent_evals": recent_evals,
        }
    )
    return templates.TemplateResponse(request, "home.html", ctx)


@app.get("/kurs", response_class=HTMLResponse)
def page_courses(
    request: Request,
    module: str = "",
    provider: str = "",
    free: str = "",
    cert: str = "",
    level: str = "",
    status: str = "",
    q: str = "",
) -> HTMLResponse:
    ctx = base_context(request, "courses")
    courses = list_courses()
    providers = sorted({c["provider"] for c in courses})
    filtered = []
    for c in courses:
        if module and c["module"] != module:
            continue
        if provider and c["provider"] != provider:
            continue
        if free == "ja" and not c["is_free"]:
            continue
        if cert == "ja" and not c["gives_certificate"]:
            continue
        if level and c["level"] != level:
            continue
        if status and c["status"] != status:
            continue
        if q and q.lower() not in (c["title"] + " " + c["provider"] + " " + c["module"]).lower():
            continue
        filtered.append(c)

    ctx.update(
        {
            "courses": filtered,
            "providers": providers,
            "filters": {
                "module": module,
                "provider": provider,
                "free": free,
                "cert": cert,
                "level": level,
                "status": status,
                "q": q,
            },
        }
    )
    return templates.TemplateResponse(request, "courses.html", ctx)


@app.post("/kurs/{course_id}/progress")
def post_course_progress(
    course_id: str,
    status: str = Form(...),
    percent: int = Form(0),
) -> RedirectResponse:
    update_course_progress(course_id, status, percent)
    return RedirectResponse("/kurs", status_code=303)


@app.get("/moduler", response_class=HTMLResponse)
def page_modules(request: Request) -> HTMLResponse:
    ctx = base_context(request, "modules")
    conn = get_conn()
    try:
        rows = conn.execute(
            """SELECT c.id, c.title, c.module, c.wiki_path,
                      COALESCE(m.score, 0.0) AS score,
                      COALESCE(m.drill_count, 0) AS drill_count,
                      m.next_review
               FROM concepts c
               LEFT JOIN mastery m ON m.concept_id = c.id
               ORDER BY c.module, c.title"""
        ).fetchall()
    finally:
        conn.close()
    by_mod: dict[str, list[dict[str, Any]]] = {}
    for r in rows:
        by_mod.setdefault(r["module"], []).append(dict(r))
    level_lookup = {m["module"]: m["level"] for m in ctx["progress"]["modules"]}
    ctx.update({"concepts_by_mod": by_mod, "level_lookup": level_lookup})
    return templates.TemplateResponse(request, "modules.html", ctx)


@app.get("/moduler/wiki/{page_id}", response_class=HTMLResponse)
def page_wiki_detail(request: Request, page_id: str) -> HTMLResponse:
    ctx = base_context(request, "modules")
    page = read_page(page_id)
    if page.get("found"):
        src_dir = (ROOT_DIR / page["path"]).parent
        html_body = simple_markdown_html(page["content"], source_dir=src_dir)
    else:
        html_body = "<p>Fant ikke siden.</p>"
    ctx.update({"page": page, "html_body": html_body, "page_id": page_id})
    return templates.TemplateResponse(request, "wiki_page.html", ctx)


@app.get("/spor", response_class=HTMLResponse)
def page_ask(request: Request) -> HTMLResponse:
    ctx = base_context(request, "ask")
    memory = LocalMemoryAdapter().recall("")
    ctx.update({"answer_block": None, "memory": memory, "question": "", "guess": "", "mode": "single"})
    return templates.TemplateResponse(request, "ask.html", ctx)


@app.post("/spor", response_class=HTMLResponse)
def post_ask(
    request: Request,
    question: str = Form(...),
    guess: str = Form(""),
    skip_guess: str = Form(""),
    mode: str = Form("single"),
) -> HTMLResponse:
    ctx = base_context(request, "ask")
    hits = search_wiki(question, limit=4)
    concept_ids = [h["page_id"] for h in hits]
    adapter = LocalMemoryAdapter()
    recalled = adapter.recall(question, concept_ids=concept_ids)

    if not hits:
        answer_text = (
            "Vet ikke (MISSING). Wikien har ingen dekning for dette temaet ennå. "
            "Du kan legge temaet i radarens innboks med knappen under."
        )
        llm_meta = {"provider": "local_wiki", "model": "wiki-offline", "cost_usd": 0.0, "duration_ms": 0}
    else:
        context_chunks = []
        for h in hits:
            page = read_page(h["path"])
            context_chunks.append(f"[{h['title']} | Kilder: {h['sources']}]\n{page.get('content', '')[:1200]}")
        wiki_context = "\n\n".join(context_chunks)
        fallback = (
            f"VERIFISERT fra lokal LLM-wiki ({', '.join(h['sources'] for h in hits[:2])}):\n\n"
            + "\n\n".join(f"• **{h['title']}** ({h['sources']}): {h['excerpt']}" for h in hits[:3])
        )
        if guess.strip() and not skip_guess:
            fallback = f"Takk for gjetningen din («{guess.strip()}»). Sammenlign med wikien:\n\n" + fallback

        sys_prompt = (
            "Du er Robins AI-tutor på norsk bokmål. Regler: forklar kort med ett konkret eksempel, "
            "oppgi kilde-ID bak hver påstand (VERIFISERT/DERIVED/ESTIMERT/MISSING), bruk aldri tankestrek, "
            "og si tydelig fra hvis brukerens gjetning er feil."
        )
        user_prompt = (
            f"Spørsmål: {question}\n"
            f"Robins gjetning: {guess or '(ingen)'}\n"
            f"Tidligere feil: {json.dumps(recalled['recent_errors'], ensure_ascii=False)}\n"
            f"Wikikilder:\n{wiki_context}"
        )
        if mode == "agent" and is_agent_loop_ready():
            from agent.loop import run_agent_loop
            from agent.tools import get_tool_registry

            res = run_agent_loop(
                question,
                tools=get_tool_registry(),
                model=lambda msgs, t: {"type": "final", "answer": fallback},
                max_steps=5,
            )
            answer_text = str(res.get("answer", fallback))
            llm_meta = {"provider": "agent_loop", "model": "robins-loop", "cost_usd": 0.0, "duration_ms": 0}
        else:
            llm_meta = complete_text(sys_prompt, user_prompt, purpose="ask", fallback_answer=fallback)
            answer_text = llm_meta["text"]

    adapter.remember("session", f"Spurte om: {question}")
    ctx.update(
        {
            "answer_block": {
                "text": answer_text,
                "hits": hits,
                "meta": llm_meta,
                "missing_topic": not bool(hits),
            },
            "memory": recalled,
            "question": question,
            "guess": guess,
            "mode": mode,
        }
    )
    return templates.TemplateResponse(request, "ask.html", ctx)


@app.post("/spor/til-radar")
def post_ask_to_radar(topic: str = Form(...)) -> RedirectResponse:
    conn = get_conn()
    try:
        conn.execute(
            """INSERT INTO radar_items
               (item_type, title, provider, url, price, level, module, found_at, status, reason, priority)
               VALUES ('artikkel', ?, 'Spør-innboks', 'https://arxiv.org/', 'Gratis', 'middels', 'M08', ?, 'ny',
                       'Lagt til fordi wikien manglet dekning.', 'weekly')""",
            (topic[:140], date.today().isoformat()),
        )
        conn.commit()
    finally:
        conn.close()
    return RedirectResponse("/radar", status_code=303)


@app.post("/spor/logg-feil")
def post_ask_log_error(
    question: str = Form(...),
    guess: str = Form(...),
    correct_answer: str = Form(...),
) -> RedirectResponse:
    LocalMemoryAdapter().remember(
        "error",
        question,
        {"question": question, "robin_answer": guess, "correct_answer": correct_answer[:400]},
    )
    return RedirectResponse("/drill", status_code=303)


@app.post("/spor/lagre-sammenligning")
def post_ask_save_comparison(
    title: str = Form(...),
    body: str = Form(...),
    sources: str = Form(""),
) -> RedirectResponse:
    cite_re = re.compile(r"\[S\d{3,}(?:,\s*S\d{3,})*\]|\[needs new evidence\]")
    env_wiki = os.getenv("LAERINGSMOTOR_WIKI_DIR")
    w_root = Path(env_wiki) if env_wiki else (ROOT_DIR / "wiki")
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:48] or "sammenligning"
    comp_dir = w_root / "comparisons"
    comp_dir.mkdir(parents=True, exist_ok=True)
    comp_path = comp_dir / f"{slug}.md"
    if comp_path.exists():
        raise HTTPException(status_code=409, detail=f"Sammenligning '{slug}.md' finnes allerede.")

    src_list = [s.strip() for s in re.split(r"[,\s]+", sources) if re.match(r"^S\d{3,}$", s.strip())]
    blocks: list[str] = []
    for block in re.split(r"\n\s*\n", body.strip()):
        b = block.strip()
        if not b:
            continue
        lines = [line.strip() for line in b.splitlines() if line.strip()]
        if not all(line.startswith(("#", "-", "|", ">", "```")) for line in lines) and not cite_re.search(b):
            b = f"{b} [needs new evidence]"
        blocks.append(b)
    safe_body = "\n\n".join(blocks) if blocks else "[needs new evidence]"
    if not src_list and "[needs new evidence]" not in safe_body:
        safe_body = f"{safe_body}\n\n[needs new evidence]"

    safe_title = re.sub(r"[\r\n]+", " ", title).strip()[:120] or "Sammenligning"
    yaml_title = json.dumps(safe_title, ensure_ascii=False)
    today = date.today().isoformat()
    src_yaml = ", ".join(src_list)
    comp_path.write_text(
        f"---\nid: comparison-{slug}\ntitle: {yaml_title}\ntype: comparison\nmodule: M13\n"
        f"sources: [{src_yaml}]\nconfidence: medium\nprereqs: []\n"
        f"exam_domains: []\nupdated: {today}\n---\n\n# {safe_title}\n\n{safe_body}\n",
        encoding="utf-8",
    )
    index_file = w_root / "index.md"
    label = f" ({src_yaml})" if src_yaml else " ([needs new evidence])"
    entry = f"- [{safe_title}](comparisons/{slug}.md){label}\n"
    if index_file.exists() and f"comparisons/{slug}.md" not in index_file.read_text(encoding="utf-8"):
        with index_file.open("a", encoding="utf-8") as fh:
            fh.write(entry)
    log_file = w_root / "log.md"
    with log_file.open("a", encoding="utf-8") as fh:
        fh.write(f"- {today}: Lagret sammenligning `comparisons/{slug}.md` fra Spør.\n")
    index_wiki_to_db(wiki_root=w_root)
    return RedirectResponse(f"/moduler/wiki/comparison-{slug}", status_code=303)


@app.get("/drill", response_class=HTMLResponse)
def page_drill(request: Request) -> HTMLResponse:
    ctx = base_context(request, "drill")
    conn = get_conn()
    try:
        items = [
            dict(r)
            for r in conn.execute(
                """SELECT d.id, d.question, d.answer_key, d.keywords, d.concept_id, d.source_id,
                          c.title AS concept_title, c.module,
                          COALESCE(m.score, 0.0) AS score, m.next_review
                   FROM drill_items d
                   JOIN concepts c ON c.id = d.concept_id
                   LEFT JOIN mastery m ON m.concept_id = d.concept_id
                   ORDER BY CASE WHEN m.next_review IS NULL OR m.next_review <= ? THEN 0 ELSE 1 END,
                            COALESCE(m.score, 0.0) ASC
                   LIMIT 5""",
                (date.today().isoformat(),),
            ).fetchall()
        ]
        errors = [
            dict(r)
            for r in conn.execute(
                "SELECT id, created_at, question, robin_answer, correct_answer, concept_id FROM errors ORDER BY id DESC LIMIT 10"
            ).fetchall()
        ]
    finally:
        conn.close()
    ctx.update({"drills": items, "errors": errors, "results": None})
    return templates.TemplateResponse(request, "drill.html", ctx)


@app.post("/drill/submit", response_class=HTMLResponse)
async def post_drill_submit(request: Request) -> HTMLResponse:
    form = await request.form()
    conn = get_conn()
    try:
        all_items = {
            str(r["id"]): dict(r)
            for r in conn.execute("SELECT * FROM drill_items").fetchall()
        }
    finally:
        conn.close()

    results = []
    for key, val in form.items():
        if not key.startswith("ans_"):
            continue
        item_id = key.removeprefix("ans_")
        item = all_items.get(item_id)
        if not item:
            continue
        ans = str(val).strip()
        keywords = json.loads(item["keywords"] or "[]")
        ans_low = ans.lower()
        hits = sum(1 for kw in keywords if kw.lower() in ans_low)
        is_correct = bool(ans) and (hits >= max(1, min(2, len(keywords))))
        upd = record_drill_result(
            concept_id=item["concept_id"],
            is_correct=is_correct,
            question=item["question"],
            robin_answer=ans or "(tomt svar)",
            correct_answer=item["answer_key"],
        )
        results.append(
            {
                "question": item["question"],
                "robin_answer": ans,
                "answer_key": item["answer_key"],
                "source_id": item["source_id"],
                "is_correct": is_correct,
                "score": upd["score"],
                "next_review": upd["next_review"],
            }
        )

    ctx = base_context(request, "drill")
    conn = get_conn()
    try:
        errors = [
            dict(r)
            for r in conn.execute(
                "SELECT id, created_at, question, robin_answer, correct_answer, concept_id FROM errors ORDER BY id DESC LIMIT 10"
            ).fetchall()
        ]
    finally:
        conn.close()
    ctx.update({"drills": [], "errors": errors, "results": results})
    return templates.TemplateResponse(request, "drill.html", ctx)


@app.get("/diplomer", response_class=HTMLResponse)
def page_credentials(request: Request, msg: str = "") -> HTMLResponse:
    ctx = base_context(request, "credentials")
    conn = get_conn()
    try:
        rows = [
            dict(r)
            for r in conn.execute("SELECT * FROM credentials ORDER BY id DESC").fetchall()
        ]
    finally:
        conn.close()
    for row in rows:
        row["linkedin_url"] = build_linkedin_add_url(row)

    certs_track = [
        {"name": "CCA-F (Anthropic)", "status": "Avventer partnerstatus", "modules": "M08, M09, M02, M13"},
        {"name": "Microsoft AB-100", "status": "Planlagt", "modules": "M08"},
        {"name": "Microsoft AB-620", "status": "Planlagt", "modules": "M10"},
        {"name": "Microsoft AB-731", "status": "Planlagt", "modules": "M11"},
    ]
    ctx.update({"credentials": rows, "certs_track": certs_track, "msg": msg})
    return templates.TemplateResponse(request, "credentials.html", ctx)


@app.post("/diplomer/add")
async def post_credential_add(
    title: str = Form(...),
    issuer: str = Form(...),
    issued_date: str = Form(""),
    expires_date: str = Form(""),
    credential_id: str = Form(""),
    url: str = Form(""),
    kind: str = Form("kursbevis"),
    file: UploadFile | None = File(None),
) -> RedirectResponse:
    saved_path = ""
    if file and file.filename:
        max_bytes = 10 * 1024 * 1024
        payload = await file.read(max_bytes + 1)
        if len(payload) > max_bytes:
            raise HTTPException(status_code=413, detail="Filen er for stor (maks 10 MB).")
        safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", Path(file.filename).name).lstrip(".")
        if not safe_name:
            safe_name = f"diplom-{date.today().isoformat()}.bin"
        dest_dir = (ROOT_DIR / "credentials").resolve()
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest = (dest_dir / safe_name).resolve()
        if not dest.is_relative_to(dest_dir):
            raise HTTPException(status_code=400, detail="Ugyldig filnavn.")
        dest.write_bytes(payload)
        saved_path = f"credentials/{safe_name}"

    conn = get_conn()
    try:
        cur = conn.execute(
            """INSERT INTO credentials
               (title, issuer, issued_date, expires_date, credential_id, url, file_path, linkedin_status)
               VALUES (?, ?, ?, ?, ?, ?, ?, 'ikke_lagt_til')""",
            (title, issuer, issued_date, expires_date, credential_id, url, saved_path),
        )
        cid = cur.lastrowid
        conn.commit()
    finally:
        conn.close()

    pts = 300 if kind == "ekspert" else 150 if kind == "grunn" else 40
    award_points(f"Diplom registrert: {title}", pts, f"credential:{cid}")
    return RedirectResponse("/diplomer?msg=Diplom+lagret", status_code=303)


@app.post("/diplomer/import-csv")
async def post_credential_csv(csv_file: UploadFile = File(...)) -> RedirectResponse:
    max_bytes = 2 * 1024 * 1024
    raw_bytes = await csv_file.read(max_bytes + 1)
    if len(raw_bytes) > max_bytes:
        raise HTTPException(status_code=413, detail="CSV-filen er for stor (maks 2 MB).")
    raw = raw_bytes.decode("utf-8", errors="ignore")
    res = import_linkedin_csv(raw)
    return RedirectResponse(
        f"/diplomer?msg=Importert+{res['added']}+nye+(hoppet+over+{res['skipped']}+duplikater)",
        status_code=303,
    )


@app.get("/radar", response_class=HTMLResponse)
def page_radar(request: Request) -> HTMLResponse:
    ctx = base_context(request, "radar")
    conn = get_conn()
    try:
        items = [
            dict(r)
            for r in conn.execute(
                "SELECT * FROM radar_items ORDER BY CASE status WHEN 'ny' THEN 0 WHEN 'godkjent' THEN 1 ELSE 2 END, id DESC"
            ).fetchall()
        ]
        cost_rows = [
            dict(r)
            for r in conn.execute(
                """SELECT provider, model, COUNT(*) AS calls,
                          SUM(tokens_in) AS tokens_in, SUM(tokens_out) AS tokens_out,
                          ROUND(SUM(cost_usd), 5) AS total_cost_usd
                   FROM llm_calls
                   GROUP BY provider, model
                   ORDER BY calls DESC"""
            ).fetchall()
        ]
    finally:
        conn.close()
    weekly = [i for i in items if i["priority"] == "weekly" and i["status"] == "ny"][:5]
    ctx.update({"radar_items": items, "weekly_digest": weekly, "cost_rows": cost_rows})
    return templates.TemplateResponse(request, "radar.html", ctx)


@app.post("/radar/{item_id}/decide")
def post_radar_decide(item_id: int, decision: str = Form(...)) -> RedirectResponse:
    conn = get_conn()
    try:
        item = conn.execute("SELECT * FROM radar_items WHERE id = ?", (item_id,)).fetchone()
        if item and decision in ("godkjent", "avvist"):
            conn.execute("UPDATE radar_items SET status = ? WHERE id = ?", (decision, item_id))
            if decision == "godkjent" and item["item_type"] == "kurs":
                slug = re.sub(r"[^a-z0-9]+", "-", item["title"].lower()).strip("-")[:48]
                conn.execute(
                    """INSERT OR IGNORE INTO courses
                       (id, title, provider, url, price, is_free, level, hours, module,
                        gives_certificate, source, notes, as_of)
                       VALUES (?, ?, ?, ?, ?, ?, ?, 10, ?, 0, 'Radar', ?, ?)""",
                    (
                        f"radar-{slug}",
                        item["title"],
                        item["provider"] or "Radar",
                        item["url"],
                        item["price"] or "Gratis",
                        1 if "gratis" in (item["price"] or "").lower() else 0,
                        item["level"] or "middels",
                        item["module"] or "M08",
                        item["reason"] or "",
                        date.today().isoformat(),
                    ),
                )
            conn.commit()
    finally:
        conn.close()
    return RedirectResponse("/radar", status_code=303)


@app.get("/kalkulator", response_class=HTMLResponse)
def page_calculator(request: Request) -> HTMLResponse:
    ctx = base_context(request, "calculator")
    cfg = load_models_config()
    defaults = cfg.get("calculator_defaults", {})
    result = calculate_local_vs_api(defaults)
    ctx.update({"params": defaults, "result": result, "models": cfg.get("models", [])})
    return templates.TemplateResponse(request, "calculator.html", ctx)


@app.post("/kalkulator", response_class=HTMLResponse)
async def post_calculator(request: Request) -> HTMLResponse:
    ctx = base_context(request, "calculator")
    cfg = load_models_config()
    defaults = dict(cfg.get("calculator_defaults", {}))
    form = await request.form()
    for key in defaults:
        if key in form and key not in ("as_of", "source"):
            with contextlib.suppress(ValueError):
                defaults[key] = float(form[key])
    result = calculate_local_vs_api(defaults)
    ctx.update({"params": defaults, "result": result, "models": cfg.get("models", [])})
    return templates.TemplateResponse(request, "calculator.html", ctx)
