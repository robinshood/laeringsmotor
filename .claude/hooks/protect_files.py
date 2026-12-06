#!/usr/bin/env python3
"""PreToolUse hook: blokkerer endring i beskyttede filer (R1, R2, R4)."""

from __future__ import annotations

import json
import sys
from pathlib import Path

PROTECTED_EXACT = {"agent/loop.py", "evals/cases.yaml", ".env"}
PROTECTED_PREFIXES = ("raw/",)


def normalize(path_str: str) -> str:
    path = Path(path_str)
    try:
        rel = path.resolve().relative_to(Path.cwd().resolve())
        return rel.as_posix()
    except ValueError:
        return path_str.lstrip("./")


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except json.JSONDecodeError:
        return 0

    tool_input = payload.get("tool_input") or {}
    target = tool_input.get("file_path") or tool_input.get("path") or ""
    if not target:
        return 0

    rel = normalize(target)

    if rel in PROTECTED_EXACT and Path(rel).exists():
        rule = "R4" if rel == ".env" else "R1"
        sys.stderr.write(
            f"BLOKKERT ({rule}): '{rel}' er beskyttet og kan ikke endres av agenten. "
            "For agent/loop.py og evals/cases.yaml: gi Robin hint som spørsmål i stedet. "
            "For .env: la Robin redigere hemmeligheter lokalt.\n"
        )
        return 2

    if any(rel.startswith(prefix) for prefix in PROTECTED_PREFIXES) and Path(rel).exists():
        sys.stderr.write(
            f"BLOKKERT (R2): '{rel}' under raw/ er uforanderlig etter lagring. "
            "Bruk scripts/fetch_source.py for å legge til nye kilder med ny kilde-ID.\n"
        )
        return 2

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
