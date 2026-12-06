#!/usr/bin/env python3
"""Lint-kontroll for LLM-wikien (kapittel 6): ren kontroll og rapportskriving."""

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
CITE_PATTERN = re.compile(r"\[S\d{3,}(?:,\s*S\d{3,})*\]|\[needs new evidence\]")


def _find_uncited_paragraphs(body: str) -> list[str]:
    uncited: list[str] = []
    for block in re.split(r"\n\s*\n", body.strip()):
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if not lines:
            continue
        if all(line.startswith(("#", "-", "|", ">", "```")) for line in lines):
            continue
        prose = " ".join(line for line in lines if not line.startswith("#"))
        if prose and not CITE_PATTERN.search(prose):
            uncited.append(prose[:80])
    return uncited


def check_wiki_lint(wiki_dir: Path | None = None, today: date | None = None) -> dict[str, Any]:
    """Ren lint-funksjon som kun returnerer funn uten å skrive til disk."""
    root = (wiki_dir or WIKI_DIR).resolve()
    now = today or date.today()
    index_path = root / "index.md"
    index_text = index_path.read_text(encoding="utf-8") if index_path.exists() else ""

    orphans: list[str] = []
    missing_sources: list[str] = []
    uncited_paragraphs: list[str] = []
    broken_links: list[str] = []
    stale_pages: list[str] = []
    checked = 0

    for page in sorted(root.rglob("*.md")):
        rel = page.relative_to(root).as_posix()
        if rel.startswith("_meta/") or rel in ("index.md", "log.md"):
            continue
        checked += 1
        text = page.read_text(encoding="utf-8")
        meta, body = parse_frontmatter(text)

        if rel not in index_text and page.stem not in index_text:
            orphans.append(rel)

        sources = meta.get("sources") or []
        has_needs_evidence = "[needs new evidence]" in body
        if not sources and not has_needs_evidence:
            missing_sources.append(rel)

        for snippet in _find_uncited_paragraphs(body):
            uncited_paragraphs.append(f"{rel}: {snippet}")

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

    ok = not (orphans or missing_sources or uncited_paragraphs or broken_links or stale_pages)
    return {
        "checked": checked,
        "date": now.isoformat(),
        "orphans": orphans,
        "missing_sources": missing_sources,
        "uncited_paragraphs": uncited_paragraphs,
        "broken_links": broken_links,
        "stale_pages": stale_pages,
        "ok": ok,
    }


def write_lint_report(report: dict[str, Any], wiki_dir: Path | None = None) -> Path:
    """Skriver lint-rapport til <wiki_dir>/_meta/open-questions.md."""
    root = (wiki_dir or WIKI_DIR).resolve()
    out_path = root / "_meta" / "open-questions.md"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "# Åpne spørsmål og lint-rapport",
        "",
        f"Sist kjørt: {report['date']}. Sider sjekket: {report['checked']}.",
        "",
        "## Funn",
        f"- Foreldreløse sider: {len(report['orphans'])}",
        f"- Sider uten kilde-ID (R3): {len(report['missing_sources'])}",
        f"- Avsnitt uten kilde-ID eller [needs new evidence] (R3): {len(report['uncited_paragraphs'])}",
        f"- Døde interne lenker: {len(report['broken_links'])}",
        f"- Utdatert ferskvare (> 60 dager, R6): {len(report['stale_pages'])}",
        "",
        "## Åpent fagspørsmål (M03)",
        "- MISSING: Tilbyr Google tilpasning av Gemini 4 Neon, eller må man finjustere en åpen modell?",
        "",
    ]
    for label, key in [
        ("Foreldreløse sider", "orphans"),
        ("Mangler kilde-ID", "missing_sources"),
        ("Avsnitt uten kildehenvisning", "uncited_paragraphs"),
        ("Døde lenker", "broken_links"),
        ("Utdatert ferskvare", "stale_pages"),
    ]:
        items = report[key]
        if items:
            lines.append(f"### {label}")
            lines.extend(f"- {item}" for item in items)
            lines.append("")

    out_path.write_text("\n".join(lines), encoding="utf-8")
    return out_path


def run_wiki_lint(wiki_dir: Path | None = None, today: date | None = None) -> dict[str, Any]:
    report = check_wiki_lint(wiki_dir=wiki_dir, today=today)
    write_lint_report(report, wiki_dir=wiki_dir)
    return report


if __name__ == "__main__":
    res = run_wiki_lint()
    print(
        f"Lint ferdig: {res['checked']} sider | foreldreløse={len(res['orphans'])} | "
        f"uten kilde={len(res['missing_sources'])} | usiterte avsnitt={len(res['uncited_paragraphs'])} | "
        f"døde lenker={len(res['broken_links'])} | utdatert={len(res['stale_pages'])}"
    )
