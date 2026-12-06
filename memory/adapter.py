"""Adaptergrensesnitt for minnelaget: remember, recall, forget (kapittel 7)."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from typing import Any, Protocol

from app.db import ROOT_DIR, get_conn


class MemoryAdapter(Protocol):
    def remember(self, kind: str, content: str, metadata: dict[str, Any] | None = None) -> None: ...
    def recall(self, query: str, concept_ids: list[str] | None = None) -> dict[str, Any]: ...
    def forget(self, kind: str, target_id: str) -> bool: ...


class LocalMemoryAdapter:
    """Versjon 1 minneadapter: markdown-filer pluss SQLite (elevmodell og feilbank)."""

    def __init__(self, db_path: Path | None = None, memory_dir: Path | None = None) -> None:
        self.db_path = db_path
        self.memory_dir = memory_dir or (ROOT_DIR / "memory")
        self.profile_path = self.memory_dir / "profile.md"
        self.sessions_dir = self.memory_dir / "sessions"
        self.sessions_dir.mkdir(parents=True, exist_ok=True)

    def remember(self, kind: str, content: str, metadata: dict[str, Any] | None = None) -> None:
        meta = metadata or {}
        today = date.today().isoformat()
        if kind == "session":
            session_file = self.sessions_dir / f"{today}.md"
            header = f"# Økt {today}\n\n" if not session_file.exists() else ""
            with session_file.open("a", encoding="utf-8") as fh:
                fh.write(f"{header}- {content}\n")
        elif kind == "error":
            conn = get_conn(self.db_path)
            try:
                conn.execute(
                    """INSERT INTO errors (created_at, question, robin_answer, correct_answer, concept_id)
                       VALUES (?, ?, ?, ?, ?)""",
                    (
                        today,
                        meta.get("question", content),
                        meta.get("robin_answer", ""),
                        meta.get("correct_answer", ""),
                        meta.get("concept_id"),
                    ),
                )
                conn.commit()
            finally:
                conn.close()

    def recall(self, query: str, concept_ids: list[str] | None = None) -> dict[str, Any]:
        profile = (
            self.profile_path.read_text(encoding="utf-8") if self.profile_path.exists() else ""
        )
        conn = get_conn(self.db_path)
        try:
            mastery_rows: list[dict[str, Any]] = []
            if concept_ids:
                placeholders = ",".join("?" for _ in concept_ids)
                rows = conn.execute(
                    f"""SELECT c.id, c.title, c.module, COALESCE(m.score, 0.0) AS score,
                               COALESCE(m.drill_count, 0) AS drill_count, m.next_review
                        FROM concepts c
                        LEFT JOIN mastery m ON m.concept_id = c.id
                        WHERE c.id IN ({placeholders})""",
                    tuple(concept_ids),
                ).fetchall()
                mastery_rows = [dict(r) for r in rows]

            if concept_ids:
                placeholders = ",".join("?" for _ in concept_ids)
                err_rows = conn.execute(
                    f"""SELECT id, created_at, question, robin_answer, correct_answer, concept_id
                        FROM errors
                        WHERE concept_id IN ({placeholders})
                        ORDER BY id DESC LIMIT 3""",
                    tuple(concept_ids),
                ).fetchall()
            else:
                err_rows = conn.execute(
                    """SELECT id, created_at, question, robin_answer, correct_answer, concept_id
                       FROM errors ORDER BY id DESC LIMIT 3"""
                ).fetchall()

            recent_errors = [dict(r) for r in err_rows]
        finally:
            conn.close()

        recent_sessions = sorted(self.sessions_dir.glob("*.md"), reverse=True)[:2]
        episodic = [p.read_text(encoding="utf-8")[:600] for p in recent_sessions]

        return {
            "query": query,
            "profile": profile,
            "mastery": mastery_rows,
            "recent_errors": recent_errors,
            "episodic": episodic,
        }

    def forget(self, kind: str, target_id: str) -> bool:
        if kind == "error":
            conn = get_conn(self.db_path)
            try:
                cur = conn.execute("DELETE FROM errors WHERE id = ?", (int(target_id),))
                conn.commit()
                return cur.rowcount > 0
            finally:
                conn.close()
        if kind == "session":
            path = self.sessions_dir / f"{target_id}.md"
            if path.exists():
                path.unlink()
                return True
        return False
