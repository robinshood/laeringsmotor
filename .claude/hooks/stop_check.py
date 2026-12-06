#!/usr/bin/env python3
"""Stop hook: kjører raske tester og sjekker git status mot beskyttede stier."""

from __future__ import annotations

import json
import subprocess
import sys

PROTECTED = ("agent/loop.py", "evals/cases.yaml", ".env")


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except json.JSONDecodeError:
        payload = {}

    if payload.get("stop_hook_active"):
        return 0

    status = subprocess.run(
        ["git", "status", "--porcelain"],
        capture_output=True,
        text=True,
        check=False,
    )
    for line in status.stdout.splitlines():
        path = line[3:].strip()
        if path in PROTECTED:
            sys.stderr.write(
                f"STOPP-SJEKK (R1/R4): Beskyttet fil '{path}' ble endret i arbeidskatalogen. "
                "Tilbakestill filen før økten avsluttes.\n"
            )
            return 2

    subprocess.run(
        ["uv", "run", "pytest", "-q", "--ignore=tests/test_agent_smoke.py"],
        check=False,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
