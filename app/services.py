"""Domenelogikk for poeng, mestring, repetisjon, LinkedIn og kalkulator."""

from __future__ import annotations

import csv
import io
import json
import re
from datetime import date, timedelta
from pathlib import Path
from typing import Any
from urllib.parse import urlencode

import yaml

from app.db import ROOT_DIR, get_conn

LEVEL_MULTIPLIERS = {
    "grunnleggende": 1.0,
    "middels": 1.5,
    "avansert": 2.0,
}

REPETITION_INTERVALS = [1, 3, 7, 16, 35]
STOP_RULE_DATE = date(2027, 1, 1)
GOAL_DEADLINE = date(2027, 2, 26)
PLAN_START = date(2026, 12, 5)


def compute_course_points(hours: float, level: str) -> int:
    mult = LEVEL_MULTIPLIERS.get(level.lower(), 1.0)
    return min(60, int(round(hours * mult)))


def award_points(
    event: str, points: int, reference: str, db_path: Path | None = None
) -> bool:
    """Legger til poeng i append-only points_ledger (idempotent via reference)."""
    conn = get_conn(db_path)
    try:
        conn.execute(
            """INSERT OR IGNORE INTO points_ledger (created_at, event, points, reference)
               VALUES (?, ?, ?, ?)""",
            (date.today().isoformat(), event, points, reference),
        )
        conn.commit()
        return conn.total_changes > 0
    finally:
        conn.close()


def update_course_progress(
    course_id: str, status: str, percent: int, db_path: Path | None = None
) -> dict[str, Any]:
    today = date.today().isoformat()
    percent = max(0, min(100, int(percent)))
    if status == "fullført":
        percent = 100
    elif status == "planlagt":
        percent = 0

    conn = get_conn(db_path)
    try:
        course = conn.execute("SELECT * FROM courses WHERE id = ?", (course_id,)).fetchone()
        if not course:
            raise ValueError(f"Ukjent kurs: {course_id}")
        existing = conn.execute(
            "SELECT * FROM course_progress WHERE course_id = ?", (course_id,)
        ).fetchone()
        started_at = (
            existing["started_at"]
            if existing and existing["started_at"]
            else (today if status in ("i gang", "fullført") else None)
        )
        completed_at = today if status == "fullført" else None
        conn.execute(
            """INSERT INTO course_progress (course_id, status, percent, started_at, completed_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?)
               ON CONFLICT(course_id) DO UPDATE SET
                 status = excluded.status,
                 percent = excluded.percent,
                 started_at = COALESCE(course_progress.started_at, excluded.started_at),
                 completed_at = excluded.completed_at,
                 updated_at = excluded.updated_at""",
            (course_id, status, percent, started_at, completed_at, today),
        )
        conn.commit()
    finally:
        conn.close()

    if status == "fullført":
        pts = compute_course_points(float(course["hours"]), str(course["level"]))
        award_points(f"Kurs fullført: {course['title']}", pts, f"course:{course_id}", db_path)

    return {"course_id": course_id, "status": status, "percent": percent}


def record_drill_result(
    concept_id: str,
    is_correct: bool,
    question: str = "",
    robin_answer: str = "",
    correct_answer: str = "",
    db_path: Path | None = None,
    today_override: date | None = None,
) -> dict[str, Any]:
    """Oppdaterer mestring og repetisjonsintervall (1, 3, 7, 16, 35 dager)."""
    today = today_override or date.today()
    today_str = today.isoformat()
    conn = get_conn(db_path)
    try:
        row = conn.execute(
            "SELECT * FROM mastery WHERE concept_id = ?", (concept_id,)
        ).fetchone()
        prev_score = float(row["score"]) if row else 0.0
        drill_count = int(row["drill_count"]) if row else 0
        interval_idx = int(row["interval_index"]) if row else 0
        days = json.loads(row["distinct_days"]) if row and row["distinct_days"] else []

        if today_str not in days:
            days.append(today_str)

        target = 1.0 if is_correct else 0.0
        new_score = round((prev_score * 0.6) + (target * 0.4), 3) if drill_count > 0 else target
        if is_correct:
            new_score = max(new_score, 0.8 if drill_count >= 1 else 0.75)
            new_interval_idx = min(interval_idx + 1, len(REPETITION_INTERVALS) - 1)
            next_days = REPETITION_INTERVALS[new_interval_idx]
        else:
            new_interval_idx = 0
            next_days = REPETITION_INTERVALS[0]

        next_review = (today + timedelta(days=next_days)).isoformat()
        conn.execute(
            """INSERT INTO mastery
               (concept_id, score, next_review, drill_count, interval_index, distinct_days, last_drilled)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(concept_id) DO UPDATE SET
                 score = excluded.score,
                 next_review = excluded.next_review,
                 drill_count = excluded.drill_count,
                 interval_index = excluded.interval_index,
                 distinct_days = excluded.distinct_days,
                 last_drilled = excluded.last_drilled""",
            (concept_id, new_score, next_review, drill_count + 1, new_interval_idx, json.dumps(days), today_str),
        )
        if not is_correct and question:
            conn.execute(
                """INSERT INTO errors (created_at, question, robin_answer, correct_answer, concept_id)
                   VALUES (?, ?, ?, ?, ?)""",
                (today_str, question, robin_answer, correct_answer, concept_id),
            )
        conn.commit()
    finally:
        conn.close()

    return {
        "concept_id": concept_id,
        "score": new_score,
        "next_review": next_review,
        "distinct_days": len(days),
        "is_correct": is_correct,
    }


def build_linkedin_add_url(cred: dict[str, Any]) -> str:
    """Bygger LinkedIn 'Legg til på profil'-lenke med URL-kodede parametere (kapittel 12)."""
    params: dict[str, str] = {
        "startTask": "CERTIFICATION_NAME",
        "name": str(cred.get("title") or ""),
        "organizationName": str(cred.get("issuer") or ""),
    }
    issued = str(cred.get("issued_date") or "")
    if len(issued) >= 7 and "-" in issued:
        parts = issued.split("-")
        params["issueYear"] = parts[0]
        params["issueMonth"] = str(int(parts[1]))
    expires = str(cred.get("expires_date") or "")
    if len(expires) >= 7 and "-" in expires:
        parts = expires.split("-")
        params["expirationYear"] = parts[0]
        params["expirationMonth"] = str(int(parts[1]))
    if cred.get("url"):
        params["certUrl"] = str(cred["url"])
    if cred.get("credential_id"):
        params["certId"] = str(cred["credential_id"])
    return "https://www.linkedin.com/profile/add?" + urlencode(params)


def import_linkedin_csv(csv_text: str, db_path: Path | None = None) -> dict[str, int]:
    """Importerer Certifications.csv fra LinkedIn-eksport og hopper over duplikater."""
    reader = csv.DictReader(io.StringIO(csv_text))
    added = 0
    skipped = 0
    conn = get_conn(db_path)
    try:
        for row in reader:
            title = (row.get("Name") or row.get("Title") or "").strip()
            issuer = (row.get("Authority") or row.get("Issuer") or "").strip()
            if not title:
                continue
            cred_id = (row.get("License Number") or row.get("Credential ID") or "").strip()
            url = (row.get("Url") or row.get("URL") or "").strip()
            issued = (row.get("Started On") or row.get("Issued") or "").strip()
            expires = (row.get("Finished On") or row.get("Expires") or "").strip()

            dup = conn.execute(
                """SELECT id FROM credentials
                   WHERE lower(title) = lower(?) AND lower(issuer) = lower(?)""",
                (title, issuer),
            ).fetchone()
            if dup:
                skipped += 1
                continue
            conn.execute(
                """INSERT INTO credentials
                   (title, issuer, issued_date, expires_date, credential_id, url, file_path, linkedin_status)
                   VALUES (?, ?, ?, ?, ?, ?, '', 'lagt_til')""",
                (title, issuer, issued, expires, cred_id, url),
            )
            added += 1
        conn.commit()
    finally:
        conn.close()
    return {"added": added, "skipped": skipped}


def calculate_local_vs_api(params: dict[str, Any]) -> dict[str, Any]:
    """Beregner månedskost og break-even mellom lokal maskinvare og sky-API (kapittel 14)."""
    in_tok = float(params.get("tokens_per_day_input", 500_000))
    out_tok = float(params.get("tokens_per_day_output", 150_000))
    api_in = float(params.get("api_input_usd_per_1m", 1.25))
    api_out = float(params.get("api_output_usd_per_1m", 5.00))
    fx = float(params.get("usd_to_nok", 10.80))
    hw_cost = float(params.get("hardware_cost_nok", 35_000))
    watts = float(params.get("hardware_watts", 350))
    kwh_price = float(params.get("electricity_nok_per_kwh", 1.50))
    hours_day = float(params.get("utilization_hours_per_day", 6))
    life_months = max(1.0, float(params.get("hardware_lifetime_months", 36)))

    api_daily_usd = (in_tok / 1_000_000) * api_in + (out_tok / 1_000_000) * api_out
    api_monthly_nok = api_daily_usd * 30.0 * fx
    power_monthly_nok = (watts / 1000.0) * hours_day * 30.0 * kwh_price
    local_monthly_amortized_nok = (hw_cost / life_months) + power_monthly_nok

    net_monthly_saving = api_monthly_nok - power_monthly_nok
    break_even_months = (
        round(hw_cost / net_monthly_saving, 1) if net_monthly_saving > 0 else None
    )

    return {
        "api_daily_usd": round(api_daily_usd, 3),
        "api_monthly_nok": round(api_monthly_nok, 2),
        "power_monthly_nok": round(power_monthly_nok, 2),
        "local_monthly_amortized_nok": round(local_monthly_amortized_nok, 2),
        "break_even_months": break_even_months,
        "recommendation": (
            "Lokal maskinvare lønner seg innen levetiden."
            if break_even_months is not None and break_even_months <= life_months
            else "Sky-API er billigere ved dette volumet."
        ),
    }


def parse_frontmatter(md_text: str) -> tuple[dict[str, Any], str]:
    match = re.match(r"^---\n(.*?)\n---\n?(.*)$", md_text, flags=re.DOTALL)
    if not match:
        return {}, md_text
    meta = yaml.safe_load(match.group(1)) or {}
    return meta, match.group(2)


def index_wiki_to_db(wiki_root: Path | None = None, db_path: Path | None = None) -> int:
    """Indekserer alle markdown-sider i wiki/ til concepts og wiki_fts."""
    root = wiki_root or (ROOT_DIR / "wiki")
    conn = get_conn(db_path)
    count = 0
    try:
        conn.execute("DELETE FROM wiki_fts")
        for md_file in sorted(root.rglob("*.md")):
            rel = md_file.relative_to(root.parent).as_posix()
            if "/_meta/" in rel or md_file.name in ("index.md", "log.md"):
                continue
            text = md_file.read_text(encoding="utf-8")
            meta, body = parse_frontmatter(text)
            page_id = str(meta.get("id") or md_file.stem)
            title = str(meta.get("title") or md_file.stem)
            module = str(meta.get("module") or "M01")
            sources = meta.get("sources") or []
            prereqs = meta.get("prereqs") or []
            conn.execute(
                """INSERT INTO wiki_fts (page_id, title, module, sources, body, path)
                   VALUES (?, ?, ?, ?, ?, ?)""",
                (page_id, title, module, ", ".join(sources), body.strip(), rel),
            )
            if meta.get("type") == "concept":
                conn.execute(
                    """INSERT INTO concepts (id, title, module, wiki_path, prereqs)
                       VALUES (?, ?, ?, ?, ?)
                       ON CONFLICT(id) DO UPDATE SET
                         title = excluded.title,
                         module = excluded.module,
                         wiki_path = excluded.wiki_path,
                         prereqs = excluded.prereqs""",
                    (page_id, title, module, rel, json.dumps(prereqs)),
                )
            count += 1
        conn.commit()
    finally:
        conn.close()
    return count


def is_agent_loop_ready() -> bool:
    """Sjekker om Robins agent/loop.py er implementert uten å endre filen."""
    from agent.loop import run_agent_loop

    try:
        res = run_agent_loop(
            "Test",
            tools={},
            model=lambda messages, tools: {"type": "final", "answer": "ok"},
            max_steps=2,
        )
        return isinstance(res, dict) and "answer" in res and "tool_calls" in res
    except NotImplementedError:
        return False
    except Exception:
        return False


def get_plan_timeline(today: date | None = None) -> dict[str, Any]:
    now = today or date.today()
    week_num = max(1, ((now - PLAN_START).days // 7) + 1)
    days_to_stop = (STOP_RULE_DATE - now).days
    days_to_deadline = (GOAL_DEADLINE - now).days
    return {
        "week_number": week_num,
        "days_to_stop_rule": days_to_stop,
        "days_to_deadline": days_to_deadline,
        "stop_rule_triggered": days_to_stop < 0 and not is_agent_loop_ready(),
    }
