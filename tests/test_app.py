"""Enhets- og integrasjonstester for Læringsmotor (Fase 0 til 6)."""

from __future__ import annotations

import json
import subprocess
import sys
from datetime import date, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from agent.tools import get_progress, list_courses, log_error, read_page, search_wiki
from app.main import app
from app.seed import seed_all
from app.services import (
    build_linkedin_add_url,
    calculate_local_vs_api,
    compute_course_points,
    import_linkedin_csv,
    record_drill_result,
    update_course_progress,
)
from memory.adapter import LocalMemoryAdapter
from scripts.lint import run_wiki_lint
from scripts.mcp_server import handle_request


@pytest.fixture()
def temp_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    db_file = tmp_path / "test.db"
    monkeypatch.setenv("LAERINGSMOTOR_DB", str(db_file))
    seed_all(db_file)
    return db_file


def test_all_pages_return_200(temp_db: Path) -> None:
    client = TestClient(app)
    for route in ["/", "/kurs", "/moduler", "/spor", "/drill", "/diplomer", "/radar", "/kalkulator"]:
        resp = client.get(route)
        assert resp.status_code == 200, f"{route} returnerte {resp.status_code}"


def test_agent_tools_work(temp_db: Path) -> None:
    courses = list_courses(module="M08", free_only=True, db_path=temp_db)
    assert len(courses) >= 2
    prog = get_progress(db_path=temp_db)
    assert prog["courses_total"] >= 20
    hits = search_wiki("agentløkke", db_path=temp_db)
    assert len(hits) >= 1
    page = read_page("concept-agent-loop")
    assert page["found"] is True
    err = log_error("Hva er ReAct?", "Vet ikke", "Resonnering og handling", "concept-agent-loop", db_path=temp_db)
    assert err["logged"] is True


def test_points_and_level_separation(temp_db: Path) -> None:
    assert compute_course_points(40, "avansert") == 60
    assert compute_course_points(10, "middels") == 15

    update_course_progress("harvard-cs50-ai", "fullført", 100, db_path=temp_db)
    prog1 = get_progress(db_path=temp_db)
    assert prog1["points"] == 40
    m01_before = next(m["level"] for m in prog1["modules"] if m["module"] == "M01")
    assert m01_before == 0

    day1 = date(2026, 12, 6)
    day2 = day1 + timedelta(days=2)
    record_drill_result("concept-attention", True, db_path=temp_db, today_override=day1)
    assert next(m["level"] for m in get_progress(db_path=temp_db)["modules"] if m["module"] == "M01") == 0
    record_drill_result("concept-attention", True, db_path=temp_db, today_override=day2)
    assert next(m["level"] for m in get_progress(db_path=temp_db)["modules"] if m["module"] == "M01") == 100


def test_memory_adapter_roundtrip(temp_db: Path, tmp_path: Path) -> None:
    mem = LocalMemoryAdapter(db_path=temp_db, memory_dir=tmp_path / "mem")
    mem.remember("session", "Testet minnelag")
    mem.remember("error", "Feil", {"question": "Q1", "robin_answer": "A", "correct_answer": "B", "concept_id": "concept-mcp"})
    recalled = mem.recall("MCP", concept_ids=["concept-mcp"])
    assert len(recalled["recent_errors"]) == 1
    assert len(recalled["episodic"]) == 1


def test_linkedin_url_and_csv_import(temp_db: Path) -> None:
    url = build_linkedin_add_url(
        {
            "title": "CS50 AI",
            "issuer": "Harvard",
            "issued_date": "2026-12",
            "credential_id": "CERT-42",
            "url": "https://cs50.harvard.edu/ai/",
        }
    )
    assert url.startswith("https://www.linkedin.com/profile/add?")
    assert "startTask=CERTIFICATION_NAME" in url
    assert "certId=CERT-42" in url

    csv_data = "Name,Authority,Url,License Number,Started On,Finished On\nCS50 AI,Harvard,https://cs50.harvard.edu/ai/,123,2026-12,\n"
    first = import_linkedin_csv(csv_data, db_path=temp_db)
    second = import_linkedin_csv(csv_data, db_path=temp_db)
    assert first == {"added": 1, "skipped": 0}
    assert second == {"added": 0, "skipped": 1}


def test_calculator_and_wiki_lint_and_mcp(temp_db: Path, tmp_path: Path) -> None:
    calc = calculate_local_vs_api(
        {
            "tokens_per_day_input": 2_000_000,
            "tokens_per_day_output": 600_000,
            "api_input_usd_per_1m": 3.0,
            "api_output_usd_per_1m": 15.0,
            "usd_to_nok": 10.8,
            "hardware_cost_nok": 35_000,
            "hardware_watts": 350,
            "electricity_nok_per_kwh": 1.5,
            "utilization_hours_per_day": 8,
            "hardware_lifetime_months": 36,
        }
    )
    assert calc["break_even_months"] is not None and calc["break_even_months"] < 36

    temp_wiki = tmp_path / "wiki"
    (temp_wiki / "concepts").mkdir(parents=True)
    (temp_wiki / "index.md").write_text("- [Test](concepts/test.md)\n", encoding="utf-8")
    (temp_wiki / "concepts" / "test.md").write_text(
        "---\nid: concept-test\ntitle: Test\ntype: concept\nmodule: M01\nsources: [S001]\n---\n\n# Test\n\nPåstand med kilde [S001].\n",
        encoding="utf-8",
    )
    lint_res = run_wiki_lint(wiki_dir=temp_wiki)
    assert lint_res["ok"] is True
    assert (temp_wiki / "_meta" / "open-questions.md").exists()

    mcp_list = handle_request({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
    names = {t["name"] for t in mcp_list["result"]["tools"]}
    assert names == {"search_wiki", "get_progress", "log_error"}


def test_claude_hooks_validate_and_protect() -> None:
    settings = json.loads(Path(".claude/settings.json").read_text(encoding="utf-8"))
    assert "PreToolUse" in settings["hooks"]
    assert "PostToolUse" in settings["hooks"]
    assert "Stop" in settings["hooks"]

    proc = subprocess.run(
        [sys.executable, ".claude/hooks/protect_files.py"],
        input=json.dumps({"tool_input": {"file_path": "agent/loop.py"}}),
        text=True,
        capture_output=True,
        check=False,
    )
    assert proc.returncode == 2
    assert "BLOKKERT (R1)" in proc.stderr
