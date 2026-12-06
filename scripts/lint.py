#!/usr/bin/env python3
"""Lint-kontroll for LLM-wikien (kapittel 6): foreldreløse sider, kilder, lenker og ferskvare."""

from __future__ import annotations

import re
import sys
from datetime import date
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.db import ROOT_DIR
from app.services import parse_frontmatter

WIKI_DIR = ROOT_DIR / "wiki"
OPEN_QUESTIONS = WIKI_DIR / "_meta" / "open-questions.md"


def run_wiki_lint(wiki_dir: Path | None = None, today: date | None = None) -> dict[str, Any]:
    root = wiki_dir or WIKI_DIR
    now = today or date.today()
    index_text = (root / "index.md").read_text(encoding="utf-8") if (root / "index.md").exists() else ""

    orphans: list[str] = []
    missing_sources: list[str] = []
    broken_links: list[str] = []
    stale_pages: list[str] = []
    checked = 0

    all_pages = sorted(root.rglob("*.md"))
    for page in all_pages:
        rel = page.relative_to(root).as_posix()
        if rel.startswith("_meta/") or rel in ("index.md", "log.md"):
            continue
        checked += 1
        text = page.read_text(encoding="utf-8")
        meta, body = parse_frontmatter(text)

        if rel not in index_text and page.stem not in index_text:
            orphans.append(rel)

        sources = meta.get("sources") or []
        if not sources:
            missing_sources.append(rel)

        as_of = meta.get("as_of")
        if as_of:
            try:
                dt = date.fromisoformat(str(as_of))
                if (now - dt).days > 60:
                    stale_pages.append(f"{rel} (as_of={as_of})")
            except ValueError:
                stale_pages.append(f"{rel} (ugyldig as_of={as_of})")

        for link in re.findall(r"\[[^\]]+\]\(([^)]+)\)", body):
            if link.startswith(("http://", "https://", "#", "mailto:")):
                continue
            target = (page.parent / link.split("#")[0]).resolve()
            if not target.exists():
                broken_links.append(f"{rel} -> {link}")

    OPEN_QUESTIONS.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "# Åpne spørsmål og lint-rapport",
        "",
        f"Sist kjørt: {now.isoformat()}. Sider sjekket: {checked}.",
        "",
        "## Funn",
        f"- Foreldreløse sider: {len(orphans)}",
        f"- Sider uten kilde-ID (R3): {len(missing_sources)}",
        f"- Døde interne lenker: {len(broken_links)}",
        f"- Utdatert ferskvare (> 60 dager, R6): {len(stale_pages)}",
        "",
        "## Åpent fagspørsmål (M03)",
        "- MISSING: Tilbyr Google tilpasning av Gemini 4 Neon, eller må man finjustere en åpen modell?",
        "",
    ]
    for label, items in [
        ("Foreldreløse sider", orphans),
        ("Mangler kilde-ID", missing_sources),
        ("Døde lenker", broken_links),
        ("Utdatert ferskvare", stale_pages),
    ]:
        if items:
            lines.append(f"### {label}")
            lines.extend(f"- {item}" for item in items)
            lines.append("")

    OPEN_QUESTIONS.write_text("\n".join(lines), encoding="utf-8")
    return {
        "checked": checked,
        "orphans": orphans,
        "missing_sources": missing_sources,
        "broken_links": broken_links,
        "stale_pages": stale_pages,
        "ok": not (orphans or missing_sources or broken_links or stale_pages),
    }


if __name__ == "__main__":
    res = run_wiki_lint()
    print(
        f"Lint ferdig: {res['checked']} sider | foreldreløse={len(res['orphans'])} | "
        f"uten kilde={len(res['missing_sources'])} | døde lenker={len(res['broken_links'])} | "
        f"utdatert={len(res['stale_pages'])}"
    )
