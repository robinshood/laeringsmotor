"""Verktøyene som agentløkken i agent/loop.py og MCP-serveren kan kalle."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from typing import Any

from app.db import ROOT_DIR, get_conn


def list_courses(
    module: str | None = None,
    free_only: bool = False,
    db_path: Path | None = None,
) -> list[dict[str, Any]]:
    """Returnerer kurs fra kurskatalogen, med valgfri filtrering på modul og gratis."""
    conn = get_conn(db_path)
    try:
        clauses: list[str] = []
        params: list[Any] = []
        if module:
            clauses.append("c.module = ?")
            params.append(module.upper())
        if free_only:
            clauses.append("c.is_free = 1")
        where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        rows = conn.execute(
            f"""SELECT c.id, c.title, c.provider, c.url, c.price, c.is_free, c.level,
                       c.hours, c.module, c.gives_certificate,
                       COALESCE(p.status, 'planlagt') AS status,
                       COALESCE(p.percent, 0) AS percent
                FROM courses c
                LEFT JOIN course_progress p ON p.course_id = c.id
                {where}
                ORDER BY c.module, c.title""",
            tuple(params),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_progress(db_path: Path | None = None) -> dict[str, Any]:
    """Returnerer Robins poeng, kursfremdrift, feilbankantall og mestring per modul."""
    conn = get_conn(db_path)
    try:
        points = conn.execute("SELECT COALESCE(SUM(points), 0) FROM points_ledger").fetchone()[0]
        courses_done = conn.execute(
            "SELECT COUNT(*) FROM course_progress WHERE status = 'fullført'"
        ).fetchone()[0]
        courses_total = conn.execute("SELECT COUNT(*) FROM courses").fetchone()[0]
        errors_count = conn.execute("SELECT COUNT(*) FROM errors").fetchone()[0]
        due_drills = conn.execute(
            "SELECT COUNT(*) FROM mastery WHERE next_review IS NULL OR next_review <= ?",
            (date.today().isoformat(),),
        ).fetchone()[0]

        mod_rows = conn.execute(
            """SELECT c.module, COUNT(c.id) AS total_concepts,
                      SUM(CASE WHEN COALESCE(m.score, 0) >= 0.8
                                AND json_array_length(COALESCE(m.distinct_days, '[]')) >= 2
                               THEN 1 ELSE 0 END) AS mastered_concepts
               FROM concepts c
               LEFT JOIN mastery m ON m.concept_id = c.id
               GROUP BY c.module
               ORDER BY c.module"""
        ).fetchall()
        modules = [
            {
                "module": r["module"],
                "total_concepts": r["total_concepts"],
                "mastered_concepts": r["mastered_concepts"],
                "level": round((r["mastered_concepts"] / r["total_concepts"]) * 100)
                if r["total_concepts"]
                else 0,
            }
            for r in mod_rows
        ]
        return {
            "points": int(points),
            "courses_completed": int(courses_done),
            "courses_total": int(courses_total),
            "errors_count": int(errors_count),
            "due_drills": int(due_drills),
            "modules": modules,
        }
    finally:
        conn.close()


def search_wiki(query: str, limit: int = 5, db_path: Path | None = None) -> list[dict[str, Any]]:
    """Fulltekstsøk i LLM-wikien via SQLite FTS5."""
    clean = " ".join(tok for tok in query.replace('"', " ").split() if tok.strip())
    if not clean:
        return []
    conn = get_conn(db_path)
    try:
        fts_query = " OR ".join(f'"{tok}"' for tok in clean.split()[:8])
        rows = conn.execute(
            """SELECT page_id, title, module, sources, path,
                      snippet(wiki_fts, 4, '[', ']', '...', 24) AS excerpt
               FROM wiki_fts
               WHERE wiki_fts MATCH ?
               ORDER BY rank
               LIMIT ?""",
            (fts_query, limit),
        ).fetchall()
        return [dict(r) for r in rows]
    except Exception:
        like = f"%{clean}%"
        rows = conn.execute(
            """SELECT page_id, title, module, sources, path,
                      substr(body, 1, 220) AS excerpt
               FROM wiki_fts
               WHERE title LIKE ? OR body LIKE ?
               LIMIT ?""",
            (like, like, limit),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def read_page(path_or_id: str, wiki_root: Path | None = None) -> dict[str, Any]:
    """Leser en side i wiki/ trygt innenfor wiki-mappen. Slår opp på frontmatter-id først."""
    import re

    base = (wiki_root or (ROOT_DIR / "wiki")).resolve()
    query = path_or_id.strip()
    candidate: Path | None = None

    # 1. Slå opp på eksakt frontmatter-id først
    for md_file in sorted(base.rglob("*.md")):
        rel_str = md_file.relative_to(base).as_posix()
        if rel_str.startswith("_meta/") or md_file.name in ("index.md", "log.md"):
            continue
        text = md_file.read_text(encoding="utf-8")
        m = re.match(r"^---\n(.*?)\n---", text, flags=re.DOTALL)
        if m:
            id_match = re.search(r"^id:\s*[\"']?([^\s\"']+)[\"']?\s*$", m.group(1), flags=re.MULTILINE)
            if id_match and id_match.group(1) == query:
                candidate = md_file.resolve()
                break

    # 2. Fallback til relativ sti eller filnavnstamme
    if candidate is None:
        direct = (base / query.removeprefix("wiki/")).resolve()
        if direct.exists() and direct.is_file():
            candidate = direct
        else:
            stem_matches = [p for p in sorted(base.rglob("*.md")) if p.stem == query]
            if stem_matches:
                candidate = stem_matches[0].resolve()

    if candidate is None:
        return {"found": False, "error": f"Fant ikke wikiside for '{path_or_id}'."}
    if not str(candidate).startswith(str(base)):
        return {"found": False, "error": "Ugyldig sti utenfor wiki/."}
    return {
        "found": True,
        "path": candidate.relative_to(base.parent).as_posix(),
        "content": candidate.read_text(encoding="utf-8"),
    }


def log_error(
    question: str,
    robin_answer: str,
    correct_answer: str,
    concept_id: str | None = None,
    db_path: Path | None = None,
) -> dict[str, Any]:
    """Lagrer en ny oppføring i feilbanken."""
    conn = get_conn(db_path)
    try:
        today = date.today().isoformat()
        cur = conn.execute(
            """INSERT INTO errors (created_at, question, robin_answer, correct_answer, concept_id)
               VALUES (?, ?, ?, ?, ?)""",
            (today, question, robin_answer, correct_answer, concept_id),
        )
        conn.commit()
        return {"logged": True, "id": cur.lastrowid, "created_at": today}
    finally:
        conn.close()


def get_tool_registry(db_path: Path | None = None) -> dict[str, Any]:
    return {
        "list_courses": lambda module=None, free_only=False: list_courses(
            module=module, free_only=free_only, db_path=db_path
        ),
        "get_progress": lambda: get_progress(db_path=db_path),
        "search_wiki": lambda query, limit=5: search_wiki(query=query, limit=limit, db_path=db_path),
        "read_page": lambda path_or_id: read_page(path_or_id=path_or_id),
        "log_error": lambda question, robin_answer, correct_answer, concept_id=None: log_error(
            question=question,
            robin_answer=robin_answer,
            correct_answer=correct_answer,
            concept_id=concept_id,
            db_path=db_path,
        ),
    }
