#!/usr/bin/env python3
"""Henter råkilder uforanderlig til raw/ med sha256 og verifiserer arXiv-ID-er (R2, R5)."""

from __future__ import annotations

import hashlib
import re
import sys
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path
from typing import Any

import httpx
import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.db import ROOT_DIR

RAW_DIR = ROOT_DIR / "raw"
SOURCES_META = ROOT_DIR / "wiki" / "_meta" / "sources.md"


def verify_arxiv_paper(arxiv_id: str, expected_title: str) -> dict[str, Any]:
    """Verifiserer arXiv-ID mot arXivs API før ingest (kapittel 6)."""
    url = f"https://export.arxiv.org/api/query?id_list={arxiv_id}"
    try:
        resp = httpx.get(url, timeout=15.0, follow_redirects=True)
        resp.raise_for_status()
        root = ET.fromstring(resp.text)
        ns = {"atom": "http://www.w3.org/2005/Atom"}
        entry = root.find("atom:entry", ns)
        if entry is None:
            return {"arxiv_id": arxiv_id, "ok": False, "actual_title": "", "reason": "Ingen treff"}
        title_el = entry.find("atom:title", ns)
        actual = re.sub(r"\s+", " ", (title_el.text or "")).strip()
        exp_words = set(re.findall(r"[a-z0-9]+", expected_title.lower()))
        act_words = set(re.findall(r"[a-z0-9]+", actual.lower()))
        overlap = len(exp_words & act_words) / max(1, min(len(exp_words), len(act_words)))
        return {
            "arxiv_id": arxiv_id,
            "expected_title": expected_title,
            "actual_title": actual,
            "ok": overlap >= 0.5,
            "overlap": round(overlap, 2),
        }
    except Exception as exc:
        return {"arxiv_id": arxiv_id, "ok": False, "actual_title": "", "reason": str(exc)}


def next_source_id(raw_dir: Path | None = None, sources_meta: Path | None = None) -> str:
    """Finner neste ledige kilde-ID (S###) ved å lese både raw/ og wiki/_meta/sources.md."""
    r_dir = raw_dir or RAW_DIR
    s_meta = sources_meta or SOURCES_META
    nums: list[int] = []
    if r_dir.exists():
        for p in r_dir.glob("S[0-9][0-9][0-9]*"):
            m = re.match(r"S(\d+)", p.name)
            if m:
                nums.append(int(m.group(1)))
    if s_meta.exists():
        for m in re.finditer(r"^\|\s*S(\d+)\s*\|", s_meta.read_text(encoding="utf-8"), flags=re.MULTILINE):
            nums.append(int(m.group(1)))
    return f"S{(max(nums) + 1) if nums else 1:03d}"


def fetch_url_to_raw(url: str, source_id: str | None = None, title: str = "") -> dict[str, Any]:
    """Lagrer ny råkilde under raw/ med sha256. Overskriver aldri eksisterende raw/-fil (R2)."""
    from urllib.parse import urlparse

    parsed = urlparse(url.strip())
    if parsed.scheme.lower() not in ("http", "https") or not parsed.netloc:
        raise ValueError("Ugyldig URL: kun http:// og https:// tillates.")

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    sid = source_id or next_source_id()
    if not re.fullmatch(r"S\d{3,}", sid):
        raise ValueError(f"Ugyldig source_id: {sid!r} (må matche S###).")
    target = (RAW_DIR / f"{sid}.txt").resolve()
    if not target.is_relative_to(RAW_DIR.resolve()):
        raise ValueError("Ugyldig målsti utenfor raw/.")
    if target.exists():
        raise FileExistsError(f"R2: {target.name} finnes allerede og kan ikke endres.")

    resp = httpx.get(url, timeout=20.0, follow_redirects=True)
    resp.raise_for_status()
    digest = hashlib.sha256(resp.content).hexdigest()
    header = (
        f"source_id: {sid}\nurl: {url}\ntitle: {title}\n"
        f"fetched_at: {date.today().isoformat()}\nsha256: {digest}\n---\n"
    )
    target.write_text(header + resp.text[:40000], encoding="utf-8")

    SOURCES_META.parent.mkdir(parents=True, exist_ok=True)
    if not SOURCES_META.exists():
        SOURCES_META.write_text(
            "# Kildeoversikt\n\n| ID | Tittel | URL | SHA256 | Status | Dato |\n|---|---|---|---|---|---|\n",
            encoding="utf-8",
        )
    with SOURCES_META.open("a", encoding="utf-8") as fh:
        fh.write(
            f"| {sid} | {title or url} | {url} | `{digest[:12]}` | pending-ingest | {date.today().isoformat()} |\n"
        )
    return {"source_id": sid, "path": str(target), "sha256": digest}


def verify_all_seed_papers() -> list[dict[str, Any]]:
    data = yaml.safe_load((ROOT_DIR / "data" / "papers.seed.yaml").read_text(encoding="utf-8")) or {}
    results = []
    for paper in data.get("papers", []):
        res = verify_arxiv_paper(paper["arxiv_id"], paper["title"])
        res["source_id"] = paper["source_id"]
        res["module"] = paper["module"]
        results.append(res)
    return results


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--verify-arxiv":
        for row in verify_all_seed_papers():
            flag = "OK" if row["ok"] else "AVVIK"
            print(f"{row['source_id']} | {row['arxiv_id']} | {flag} | {row.get('actual_title') or row.get('reason')}")
    elif len(sys.argv) > 1:
        info = fetch_url_to_raw(sys.argv[1])
        print(f"Lagret {info['source_id']} -> {info['path']} (sha256={info['sha256'][:12]})")
    else:
        print("Bruk: python scripts/fetch_source.py <url> | --verify-arxiv")
