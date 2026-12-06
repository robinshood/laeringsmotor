"""Initialiserer database og laster startdata (kurs, wiki, drillspørsmål og start-radar)."""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import yaml

from app.db import ROOT_DIR, get_conn, init_db
from app.services import index_wiki_to_db


def seed_courses(db_path: Path | None = None) -> int:
    seed_file = ROOT_DIR / "data" / "courses.seed.yaml"
    data = yaml.safe_load(seed_file.read_text(encoding="utf-8")) or {}
    courses = data.get("courses", [])
    conn = get_conn(db_path)
    try:
        for c in courses:
            conn.execute(
                """INSERT INTO courses
                   (id, title, provider, url, price, is_free, level, hours, module,
                    gives_certificate, source, notes, as_of)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(id) DO UPDATE SET
                     title = excluded.title,
                     provider = excluded.provider,
                     url = excluded.url,
                     price = excluded.price,
                     is_free = excluded.is_free,
                     level = excluded.level,
                     hours = excluded.hours,
                     module = excluded.module,
                     gives_certificate = excluded.gives_certificate,
                     source = excluded.source,
                     notes = excluded.notes,
                     as_of = excluded.as_of""",
                (
                    c["id"],
                    c["title"],
                    c["provider"],
                    c["url"],
                    c["price"],
                    1 if c.get("is_free") else 0,
                    c["level"],
                    float(c.get("hours", 0)),
                    c["module"],
                    1 if c.get("gives_certificate") else 0,
                    c["source"],
                    c.get("notes", ""),
                    c["as_of"],
                ),
            )
        conn.commit()
    finally:
        conn.close()
    return len(courses)


def seed_drills(db_path: Path | None = None) -> int:
    drills_file = ROOT_DIR / "data" / "drills.seed.yaml"
    if not drills_file.exists():
        return 0
    data = yaml.safe_load(drills_file.read_text(encoding="utf-8")) or {}
    items = data.get("drills", [])
    conn = get_conn(db_path)
    added = 0
    try:
        existing = conn.execute("SELECT COUNT(*) FROM drill_items").fetchone()[0]
        if existing > 0:
            return existing
        for item in items:
            exists_concept = conn.execute(
                "SELECT 1 FROM concepts WHERE id = ?", (item["concept_id"],)
            ).fetchone()
            if not exists_concept:
                continue
            conn.execute(
                """INSERT INTO drill_items (question, answer_key, keywords, concept_id, source_id)
                   VALUES (?, ?, ?, ?, ?)""",
                (
                    item["question"],
                    item["answer_key"],
                    json.dumps(item.get("keywords", [])),
                    item["concept_id"],
                    item["source_id"],
                ),
            )
            added += 1
        conn.commit()
    finally:
        conn.close()
    return added


def seed_initial_radar(db_path: Path | None = None) -> None:
    conn = get_conn(db_path)
    try:
        count = conn.execute("SELECT COUNT(*) FROM radar_items").fetchone()[0]
        if count > 0:
            return
        today = date.today().isoformat()
        defaults = [
            (
                "kurs",
                "MIT 6.S191 Introduction to Deep Learning (Vinterrunde)",
                "MIT",
                "https://introtodeeplearning.com/",
                "Gratis",
                "grunnleggende",
                "M01",
                today,
                "ny",
                "Gratis universitetskurs fra MIT med åpne forelesninger og laber.",
                "immediate",
            ),
            (
                "artikkel",
                "Reasoning Models Don't Always Say What They Think (arXiv:2505.05410)",
                "arXiv cs.CL",
                "https://arxiv.org/abs/2505.05410",
                "Gratis",
                "avansert",
                "M02",
                today,
                "ny",
                "Viser hvordan resonneringsmodeller ikke alltid avslører faktisk beslutningsgrunnlag i tankerekken. Viktig for evaluering av pålitelighet i M02 og M11.",
                "weekly",
            ),
            (
                "brikkenyhet",
                "Oversikt: HBM-båndbredde og inferensakseleratorer fra NVIDIA, AMD og TSMC",
                "Chip Newsrooms",
                "https://nvidianews.nvidia.com/",
                "Nyhet",
                "middels",
                "M07",
                today,
                "ny",
                "Ferskvare for M07 (GPU og brikker). Sjekk siste pressemeldinger i ukens oppsummering.",
                "weekly",
            ),
        ]
        conn.executemany(
            """INSERT INTO radar_items
               (item_type, title, provider, url, price, level, module, found_at, status, reason, priority)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            defaults,
        )
        conn.commit()
    finally:
        conn.close()


def seed_all(db_path: Path | None = None) -> dict[str, int]:
    init_db(db_path)
    n_courses = seed_courses(db_path)
    n_wiki = index_wiki_to_db(db_path=db_path)
    n_drills = seed_drills(db_path)
    seed_initial_radar(db_path)
    return {"courses": n_courses, "wiki_pages": n_wiki, "drills": n_drills}


if __name__ == "__main__":
    summary = seed_all()
    print(f"Database initialisert: {summary}")
