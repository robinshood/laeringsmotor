"""Dedikerte tester for alle ni rettingene i Lag 0 (docs/handoff/laeringsmotor/OPPDRAG.md)."""

from __future__ import annotations

import os
import re
import socket
import sqlite3
import subprocess
import sys
import threading
import time
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from agent.tools import read_page, search_wiki
from app.db import ROOT_DIR, SCHEMA_SQL, get_conn, init_db
from app.main import app, simple_markdown_html
from scripts.fetch_source import next_source_id
from scripts.lint import check_wiki_lint, write_lint_report


def test_lag0_1_read_page_by_frontmatter_id() -> None:
    comp = read_page("comparison-memory-layers")
    assert comp["found"] is True
    assert comp["path"].endswith("rag-vs-llm-wiki-vs-memory.md")

    src = read_page("source-s001")
    assert src["found"] is True
    assert src["path"].endswith("source-summaries/s001.md")


def test_lag0_2_save_comparison_no_default_source_no_overwrite_and_fts(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    db_file = tmp_path / "lag0.db"
    wiki_dir = tmp_path / "wiki"
    wiki_dir.mkdir()
    (wiki_dir / "index.md").write_text("# Index\n\n", encoding="utf-8")
    (wiki_dir / "log.md").write_text("# Log\n\n", encoding="utf-8")

    monkeypatch.setenv("LAERINGSMOTOR_DB", str(db_file))
    monkeypatch.setenv("LAERINGSMOTOR_WIKI_DIR", str(wiki_dir))
    init_db(db_file)

    client = TestClient(app)
    resp1 = client.post(
        "/spor/lagre-sammenligning",
        data={
            "title": "Unik Testsammenligning",
            "body": "Dette er en påstand uten oppgitt kilde.",
            "sources": "",
        },
        follow_redirects=False,
    )
    assert resp1.status_code == 303
    saved = wiki_dir / "comparisons" / "unik-testsammenligning.md"
    assert saved.exists()
    content = saved.read_text(encoding="utf-8")
    assert "S022" not in content
    assert "sources: []" in content
    assert "[needs new evidence]" in content

    # Indeksert i FTS og godkjent av ren lint
    hits = search_wiki("Testsammenligning", db_path=db_file)
    assert any(h["page_id"] == "comparison-unik-testsammenligning" for h in hits)
    lint = check_wiki_lint(wiki_dir=wiki_dir)
    assert lint["ok"] is True

    # Nekter overskriving ved duplikat slug
    resp2 = client.post(
        "/spor/lagre-sammenligning",
        data={"title": "Unik Testsammenligning", "body": "Overskriving", "sources": ""},
    )
    assert resp2.status_code == 409


def test_lag0_3_pure_lint_and_paragraph_citations(tmp_path: Path) -> None:
    real_report = ROOT_DIR / "wiki" / "_meta" / "open-questions.md"
    before_mtime = real_report.stat().st_mtime if real_report.exists() else None

    w = tmp_path / "wiki"
    (w / "concepts").mkdir(parents=True)
    (w / "index.md").write_text("- [A](concepts/a.md)\n- [B](concepts/b.md)\n", encoding="utf-8")
    (w / "concepts" / "a.md").write_text(
        "---\nid: concept-a\ntitle: A\ntype: concept\nmodule: M01\nsources: []\n---\n\n# A\n\nUbekreftet påstand [needs new evidence].\n",
        encoding="utf-8",
    )
    (w / "concepts" / "b.md").write_text(
        "---\nid: concept-b\ntitle: B\ntype: concept\nmodule: M01\nsources: [S001]\n---\n\n# B\n\nAvsnitt uten kildehenvisning i teksten.\n",
        encoding="utf-8",
    )

    report = check_wiki_lint(wiki_dir=w)
    assert not (w / "_meta" / "open-questions.md").exists()
    if before_mtime is not None:
        assert real_report.stat().st_mtime == before_mtime
    assert report["missing_sources"] == []
    assert len(report["uncited_paragraphs"]) == 1
    assert "concepts/b.md" in report["uncited_paragraphs"][0]

    written = write_lint_report(report, wiki_dir=w)
    assert written == (w / "_meta" / "open-questions.md").resolve()
    assert written.exists()


def test_lag0_4_next_source_id_and_sources_table() -> None:
    nxt = next_source_id()
    assert int(nxt[1:]) >= 28

    lines = [
        line.strip()
        for line in (ROOT_DIR / "wiki" / "_meta" / "sources.md").read_text(encoding="utf-8").splitlines()
        if line.strip().startswith("|")
    ]
    header_cols = len([c for c in lines[0].split("|") if c.strip()])
    assert header_cols == 6
    seen_ids: set[str] = set()
    for row in lines[2:]:
        cols = [c.strip() for c in row.split("|") if c.strip()]
        assert len(cols) == header_cols, f"Ulikt kolonneantall i rad: {row}"
        sid = cols[0]
        assert re.match(r"^S\d{3,}$", sid)
        assert sid not in seen_ids, f"Duplikat kilde-ID i sources.md: {sid}"
        seen_ids.add(sid)


def test_lag0_5_markdown_links_resolve_to_frontmatter_id() -> None:
    md = "Se [Sammenligning](../comparisons/rag-vs-llm-wiki-vs-memory.md) for detaljer [S022]."
    html = simple_markdown_html(
        md,
        wiki_root=ROOT_DIR / "wiki",
        source_dir=ROOT_DIR / "wiki" / "concepts",
    )
    assert 'href="/moduler/wiki/comparison-memory-layers"' in html
    assert "rag-vs-llm-wiki-vs-memory" not in html


def test_lag0_6_sqlite_wal_busy_timeout_and_concurrent_writers(tmp_path: Path) -> None:
    db_file = tmp_path / "wal_test.db"
    init_db(db_file)
    conn = get_conn(db_file)
    try:
        mode = str(conn.execute("PRAGMA journal_mode;").fetchone()[0]).lower()
        timeout = int(conn.execute("PRAGMA busy_timeout;").fetchone()[0])
        assert mode == "wal"
        assert timeout >= 5000
    finally:
        conn.close()

    errors_seen: list[Exception] = []

    def writer(worker_id: int) -> None:
        try:
            c = get_conn(db_file)
            try:
                for i in range(25):
                    c.execute(
                        "INSERT INTO errors (created_at, question, robin_answer, correct_answer, concept_id) VALUES (?, ?, ?, ?, ?)",
                        ("2026-12-06", f"Q-{worker_id}-{i}", "A", "B", "concept-mcp"),
                    )
                    c.commit()
            finally:
                c.close()
        except Exception as exc:
            errors_seen.append(exc)

    t1 = threading.Thread(target=writer, args=(1,))
    t2 = threading.Thread(target=writer, args=(2,))
    t1.start()
    t2.start()
    t1.join()
    t2.join()
    assert not errors_seen
    check = get_conn(db_file)
    try:
        assert check.execute("SELECT COUNT(*) FROM errors").fetchone()[0] == 50
    finally:
        check.close()


def test_lag0_7_sqlite_user_version_migration(tmp_path: Path) -> None:
    db_file = tmp_path / "legacy.db"
    raw_conn = sqlite3.connect(str(db_file))
    raw_conn.executescript(SCHEMA_SQL)
    raw_conn.execute(
        "INSERT INTO errors (created_at, question, robin_answer, correct_answer, concept_id) VALUES ('2026-12-06', 'Gammel feil', 'X', 'Y', 'concept-mcp')"
    )
    raw_conn.execute("PRAGMA user_version = 0;")
    raw_conn.commit()
    raw_conn.close()

    version = init_db(db_file)
    assert version >= 1
    conn = get_conn(db_file)
    try:
        assert int(conn.execute("PRAGMA user_version;").fetchone()[0]) >= 1
        row = conn.execute("SELECT question FROM errors WHERE question = 'Gammel feil'").fetchone()
        assert row is not None
    finally:
        conn.close()


def test_lag0_8_loopback_enforced_start_sh_and_uvicorn(tmp_path: Path) -> None:
    # 1. start.sh nekter LAERINGSMOTOR_HOST=0.0.0.0
    env = dict(os.environ)
    env["LAERINGSMOTOR_HOST"] = "0.0.0.0"
    proc_sh = subprocess.run(
        ["bash", str(ROOT_DIR / "start.sh"), "--no-browser"],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert proc_sh.returncode != 0
    assert "loopback" in proc_sh.stderr.lower()

    # 2. Uvicorn startet direkte med --host 0.0.0.0 blokkerer skrivende POST med 403
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]

    srv_env = dict(os.environ)
    srv_env["LAERINGSMOTOR_DB"] = str(tmp_path / "srv.db")
    srv = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", str(port)],
        cwd=str(ROOT_DIR),
        env=srv_env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        with httpx.Client(trust_env=False, timeout=1.5) as http_client:
            deadline = time.time() + 10.0
            ready = False
            while time.time() < deadline:
                try:
                    r = http_client.get(f"http://127.0.0.1:{port}/")
                    if r.status_code == 200:
                        ready = True
                        break
                except Exception:
                    time.sleep(0.2)
            assert ready, "Uvicorn startet ikke tidsnok"

            r_post = http_client.post(
                f"http://127.0.0.1:{port}/spor/til-radar",
                data={"topic": "Skal blokkeres"},
            )
            assert r_post.status_code == 403
    finally:
        srv.terminate()
        srv.wait(timeout=5)


def test_lag0_9_learning_machine_skill_mirrors_identical() -> None:
    agents_dir = ROOT_DIR / ".agents" / "skills" / "learning-machine"
    claude_dir = ROOT_DIR / ".claude" / "skills" / "learning-machine"
    for fname in ("SKILL.md", "referanse-motor.webp"):
        f_a = agents_dir / fname
        f_c = claude_dir / fname
        assert f_a.exists(), f"Mangler {f_a}"
        assert f_c.exists(), f"Mangler {f_c}"
        assert f_a.read_bytes() == f_c.read_bytes(), f"{fname} er ulik mellom .agents/ og .claude/"
