"""SQLite-databaselag med FTS5 for Læringsmotor."""

from __future__ import annotations

import os
import sqlite3
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB_PATH = ROOT_DIR / "data" / "laeringsmotor.db"
SCHEMA_VERSION = 1
BUSY_TIMEOUT_MS = 10000


def get_db_path() -> Path:
    env_path = os.getenv("LAERINGSMOTOR_DB")
    return Path(env_path) if env_path else DEFAULT_DB_PATH


def get_conn(db_path: Path | None = None) -> sqlite3.Connection:
    path = db_path or get_db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), timeout=BUSY_TIMEOUT_MS / 1000.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute(f"PRAGMA busy_timeout = {BUSY_TIMEOUT_MS};")
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    provider TEXT NOT NULL,
    url TEXT NOT NULL,
    price TEXT NOT NULL,
    is_free INTEGER NOT NULL DEFAULT 1,
    level TEXT NOT NULL,
    hours REAL NOT NULL DEFAULT 0,
    module TEXT NOT NULL,
    gives_certificate INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL,
    notes TEXT DEFAULT '',
    as_of TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS course_progress (
    course_id TEXT PRIMARY KEY REFERENCES courses(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'planlagt',
    percent INTEGER NOT NULL DEFAULT 0,
    started_at TEXT,
    completed_at TEXT,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS concepts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    module TEXT NOT NULL,
    wiki_path TEXT NOT NULL,
    prereqs TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS mastery (
    concept_id TEXT PRIMARY KEY REFERENCES concepts(id) ON DELETE CASCADE,
    score REAL NOT NULL DEFAULT 0.0,
    next_review TEXT,
    drill_count INTEGER NOT NULL DEFAULT 0,
    interval_index INTEGER NOT NULL DEFAULT 0,
    distinct_days TEXT NOT NULL DEFAULT '[]',
    last_drilled TEXT
);

CREATE TABLE IF NOT EXISTS drill_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer_key TEXT NOT NULL,
    keywords TEXT NOT NULL DEFAULT '[]',
    concept_id TEXT NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
    source_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS errors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    question TEXT NOT NULL,
    robin_answer TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    concept_id TEXT
);

CREATE TABLE IF NOT EXISTS credentials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    issuer TEXT NOT NULL,
    issued_date TEXT,
    expires_date TEXT,
    credential_id TEXT DEFAULT '',
    url TEXT DEFAULT '',
    file_path TEXT DEFAULT '',
    linkedin_status TEXT NOT NULL DEFAULT 'ikke_lagt_til'
);

CREATE TABLE IF NOT EXISTS radar_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_type TEXT NOT NULL,
    title TEXT NOT NULL,
    provider TEXT DEFAULT '',
    url TEXT NOT NULL,
    price TEXT DEFAULT '',
    level TEXT DEFAULT 'middels',
    module TEXT DEFAULT 'M08',
    found_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ny',
    reason TEXT DEFAULT '',
    priority TEXT NOT NULL DEFAULT 'weekly'
);

CREATE TABLE IF NOT EXISTS points_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    event TEXT NOT NULL,
    points INTEGER NOT NULL,
    reference TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS eval_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ran_at TEXT NOT NULL,
    git_commit TEXT NOT NULL,
    passed INTEGER NOT NULL,
    total INTEGER NOT NULL,
    details_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS llm_calls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    called_at TEXT NOT NULL,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    tokens_in INTEGER NOT NULL DEFAULT 0,
    tokens_out INTEGER NOT NULL DEFAULT 0,
    cost_usd REAL NOT NULL DEFAULT 0.0,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    purpose TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS radar_hashes (
    source_id TEXT PRIMARY KEY,
    last_hash TEXT NOT NULL,
    checked_at TEXT NOT NULL
);

CREATE VIRTUAL TABLE IF NOT EXISTS wiki_fts USING fts5(
    page_id,
    title,
    module,
    sources,
    body,
    path
);
"""


def _apply_migrations(conn: sqlite3.Connection) -> int:
    """Enkel migrasjonskjører basert på PRAGMA user_version uten datatap."""
    current = int(conn.execute("PRAGMA user_version;").fetchone()[0])
    if current < 1:
        conn.executescript(SCHEMA_SQL)
        conn.execute("PRAGMA user_version = 1;")
        current = 1
    return current


def init_db(db_path: Path | None = None) -> int:
    conn = get_conn(db_path)
    try:
        version = _apply_migrations(conn)
        conn.commit()
        return version
    finally:
        conn.close()
