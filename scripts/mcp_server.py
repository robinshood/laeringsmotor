#!/usr/bin/env python3
"""Lokal MCP-server over stdio (JSON-RPC 2.0) som eksponerer search_wiki, get_progress og log_error."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from agent.tools import get_progress, log_error, search_wiki
from app.db import init_db

TOOLS_SPEC = [
    {
        "name": "search_wiki",
        "description": "Søk i Læringsmotors lokale LLM-wiki etter begreper og kilder.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Søkeord eller spørsmål"},
                "limit": {"type": "integer", "default": 5},
            },
            "required": ["query"],
        },
    },
    {
        "name": "get_progress",
        "description": "Hent Robins poeng, fullførte kurs, feilbankantall og nivå per modul.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "log_error",
        "description": "Registrer en misforståelse eller feil i Robins feilbank.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "question": {"type": "string"},
                "robin_answer": {"type": "string"},
                "correct_answer": {"type": "string"},
                "concept_id": {"type": "string"},
            },
            "required": ["question", "robin_answer", "correct_answer"],
        },
    },
]


def handle_request(req: dict[str, Any]) -> dict[str, Any] | None:
    req_id = req.get("id")
    method = req.get("method", "")
    params = req.get("params") or {}

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "laeringsmotor-mcp", "version": "1.0.0"},
            },
        }
    if method == "notifications/initialized":
        return None
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS_SPEC}}
    if method == "tools/call":
        name = params.get("name")
        args = params.get("arguments") or {}
        if name == "search_wiki":
            data = search_wiki(query=args["query"], limit=int(args.get("limit", 5)))
        elif name == "get_progress":
            data = get_progress()
        elif name == "log_error":
            data = log_error(
                question=args["question"],
                robin_answer=args["robin_answer"],
                correct_answer=args["correct_answer"],
                concept_id=args.get("concept_id"),
            )
        else:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32601, "message": f"Ukjent verktøy: {name}"},
            }
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "content": [{"type": "text", "text": json.dumps(data, ensure_ascii=False, indent=2)}]
            },
        }
    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "error": {"code": -32601, "message": f"Ukjent metode: {method}"},
    }


def main() -> None:
    init_db()
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req = json.loads(line)
        resp = handle_request(req)
        if resp is not None:
            sys.stdout.write(json.dumps(resp, ensure_ascii=False) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()
