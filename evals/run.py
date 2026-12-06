#!/usr/bin/env python3
"""Kjører Robins eval-sett i evals/cases.yaml og lagrer før/etter-resultat i eval_runs."""

from __future__ import annotations

import json
import subprocess
import sys
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from agent.tools import get_tool_registry, search_wiki
from app.db import ROOT_DIR, get_conn, init_db
from app.services import award_points, is_agent_loop_ready


def get_git_commit() -> str:
    res = subprocess.run(
        ["git", "rev-parse", "--short", "HEAD"],
        capture_output=True,
        text=True,
        check=False,
    )
    return res.stdout.strip() or "uncommitted"


def answer_for_eval(question: str, db_path: Path | None = None) -> str:
    if is_agent_loop_ready():
        from agent.loop import run_agent_loop

        tools = get_tool_registry(db_path)
        res = run_agent_loop(
            question,
            tools=tools,
            model=lambda msgs, t: {"type": "final", "answer": "Agentmodus kjørt."},
            max_steps=4,
        )
        return str(res.get("answer", ""))

    hits = search_wiki(question, limit=3, db_path=db_path)
    if not hits:
        return "Vet ikke. Wikien mangler kilder for dette spørsmålet."
    parts = [f"{h['title']} ({h['sources']}): {h['excerpt']}" for h in hits]
    return "\n".join(parts)


def run_eval_suite(db_path: Path | None = None) -> dict[str, Any]:
    init_db(db_path)
    cases_path = ROOT_DIR / "evals" / "cases.yaml"
    raw = yaml.safe_load(cases_path.read_text(encoding="utf-8")) or {}
    active_cases = [c for c in raw.get("cases", []) if str(c.get("question", "")).strip()]

    results: list[dict[str, Any]] = []
    passed = 0
    for case in active_cases:
        answer = answer_for_eval(case["question"], db_path=db_path)
        ans_low = answer.lower()
        inc_ok = all(term.lower() in ans_low for term in (case.get("must_include") or []))
        cite_ok = all(cid.lower() in ans_low for cid in (case.get("must_cite") or []))
        ok = inc_ok and cite_ok
        if ok:
            passed += 1
        results.append(
            {
                "id": case["id"],
                "question": case["question"],
                "passed": ok,
                "include_ok": inc_ok,
                "cite_ok": cite_ok,
            }
        )
        award_points(
            f"Testtilfelle skrevet og kjørt: {case['id']}",
            10,
            f"eval_case:{case['id']}",
            db_path=db_path,
        )

    commit = get_git_commit()
    ran_at = datetime.now(UTC).isoformat(timespec="seconds")
    conn = get_conn(db_path)
    try:
        conn.execute(
            """INSERT INTO eval_runs (ran_at, git_commit, passed, total, details_json)
               VALUES (?, ?, ?, ?, ?)""",
            (ran_at, commit, passed, len(active_cases), json.dumps(results, ensure_ascii=False)),
        )
        conn.commit()
    finally:
        conn.close()

    return {
        "ran_at": ran_at,
        "git_commit": commit,
        "passed": passed,
        "total": len(active_cases),
        "results": results,
    }


if __name__ == "__main__":
    report = run_eval_suite()
    print(f"Eval-kjøring ({report['git_commit']}): {report['passed']}/{report['total']} bestått")
    for item in report["results"]:
        status = "OK" if item["passed"] else "FEIL"
        print(f"  [{status}] {item['id']}: {item['question']}")
