#!/usr/bin/env python3
"""PostToolUse hook: formaterer og sjekker Python-filer med ruff."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except json.JSONDecodeError:
        return 0

    tool_input = payload.get("tool_input") or {}
    target = tool_input.get("file_path") or tool_input.get("path") or ""
    if not target or not target.endswith(".py"):
        return 0

    path = Path(target)
    if not path.exists():
        return 0

    subprocess.run(["uv", "run", "ruff", "format", str(path)], check=False)
    subprocess.run(["uv", "run", "ruff", "check", "--fix", str(path)], check=False)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
