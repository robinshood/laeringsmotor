#!/usr/bin/env python3
"""Bygger statisk GitHub Pages-utgave av Læringsmotor fra samme data, wiki og CSS."""

from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path
from typing import Any

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.db import ROOT_DIR
from app.main import MODULES_META, simple_markdown_html
from app.services import parse_frontmatter

SITE_SRC = ROOT_DIR / "site"
DIST_DIR = SITE_SRC / "dist"


def collect_wiki_pages() -> list[dict[str, Any]]:
    wiki_dir = ROOT_DIR / "wiki"
    pages: list[dict[str, Any]] = []
    for md_file in sorted(wiki_dir.rglob("*.md")):
        rel = md_file.relative_to(wiki_dir).as_posix()
        if rel.startswith("_meta/") or rel in ("index.md", "log.md"):
            continue
        raw = md_file.read_text(encoding="utf-8")
        meta, body = parse_frontmatter(raw)
        pages.append(
            {
                "id": str(meta.get("id") or md_file.stem),
                "title": str(meta.get("title") or md_file.stem),
                "type": str(meta.get("type") or "concept"),
                "module": str(meta.get("module") or "M01"),
                "sources": meta.get("sources") or [],
                "confidence": str(meta.get("confidence") or "high"),
                "as_of": str(meta.get("as_of") or ""),
                "updated": str(meta.get("updated") or ""),
                "path": f"wiki/{rel}",
                "excerpt": body.strip().splitlines()[0][:240] if body.strip() else "",
                "plain": body.strip(),
                "html": re.sub(
                    r'href="/moduler/wiki/([^"]+)"',
                    r'href="#modules" onclick="ACTIVE_WIKI_ID=\'\1\'; render(); return false;"',
                    simple_markdown_html(raw, wiki_root=wiki_dir, source_dir=md_file.parent),
                ),
            }
        )
    return pages


def build_static_site() -> Path:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    courses_cfg = yaml.safe_load((ROOT_DIR / "data" / "courses.seed.yaml").read_text(encoding="utf-8")) or {}
    drills_cfg = yaml.safe_load((ROOT_DIR / "data" / "drills.seed.yaml").read_text(encoding="utf-8")) or {}
    models_cfg = yaml.safe_load((ROOT_DIR / "data" / "models.yaml").read_text(encoding="utf-8")) or {}

    payload = {
        "as_of": courses_cfg.get("as_of", "2026-12-06"),
        "modules": [
            {"code": code, "name": name, "desc": desc}
            for code, name, desc in MODULES_META
        ],
        "courses": courses_cfg.get("courses", []),
        "drills": drills_cfg.get("drills", []),
        "wiki": collect_wiki_pages(),
        "models": models_cfg.get("models", []),
        "calculator_defaults": models_cfg.get("calculator_defaults", {}),
        "radar_seed": [
            {
                "id": "r1",
                "item_type": "kurs",
                "title": "MIT 6.S191 Introduction to Deep Learning (Vinterrunde)",
                "provider": "MIT",
                "url": "https://introtodeeplearning.com/",
                "price": "Gratis",
                "level": "grunnleggende",
                "module": "M01",
                "priority": "immediate",
                "status": "ny",
                "reason": "Gratis universitetskurs fra MIT med åpne forelesninger og laber.",
            },
            {
                "id": "r2",
                "item_type": "artikkel",
                "title": "Reasoning Models Don't Always Say What They Think (arXiv:2505.05410)",
                "provider": "arXiv cs.CL",
                "url": "https://arxiv.org/abs/2505.05410",
                "price": "Gratis",
                "level": "avansert",
                "module": "M02",
                "priority": "weekly",
                "status": "ny",
                "reason": "Viser hvordan resonneringsmodeller ikke alltid avslører faktisk beslutningsgrunnlag. Viktig for M02 og M11.",
            },
            {
                "id": "r3",
                "item_type": "brikkenyhet",
                "title": "HBM-båndbredde og inferensakseleratorer (NVIDIA, AMD, TSMC)",
                "provider": "Chip Newsrooms",
                "url": "https://nvidianews.nvidia.com/",
                "price": "Nyhet",
                "level": "middels",
                "module": "M07",
                "priority": "weekly",
                "status": "ny",
                "reason": "Ferskvare for M07 (GPU og brikker). Sjekk siste pressemeldinger.",
            },
        ],
    }

    shutil.copy2(ROOT_DIR / "app" / "static" / "styles.css", DIST_DIR / "styles.css")
    shutil.copy2(SITE_SRC / "index.html", DIST_DIR / "index.html")
    shutil.copy2(SITE_SRC / "app.js", DIST_DIR / "app.js")
    (DIST_DIR / "data.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (DIST_DIR / ".nojekyll").write_text("", encoding="utf-8")
    return DIST_DIR


if __name__ == "__main__":
    out = build_static_site()
    print(f"Statisk GitHub Pages-side bygget i {out}")
