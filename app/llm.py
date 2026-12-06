"""Tynt LLM-leverandørlag med kostnadslogging til llm_calls (kapittel 3)."""

from __future__ import annotations

import os
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import httpx
import yaml

from app.db import ROOT_DIR, get_conn


def load_models_config() -> dict[str, Any]:
    path = ROOT_DIR / "data" / "models.yaml"
    if not path.exists():
        return {"models": [], "calculator_defaults": {}}
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def estimate_cost_usd(model_id: str, tokens_in: int, tokens_out: int) -> float:
    cfg = load_models_config()
    for m in cfg.get("models", []):
        if m.get("id") == model_id:
            cost_in = (tokens_in / 1_000_000) * float(m.get("input_usd_per_1m", 0.0))
            cost_out = (tokens_out / 1_000_000) * float(m.get("output_usd_per_1m", 0.0))
            return round(cost_in + cost_out, 6)
    return 0.0


def log_llm_call(
    provider: str,
    model: str,
    tokens_in: int,
    tokens_out: int,
    duration_ms: int,
    purpose: str,
    db_path: Path | None = None,
) -> dict[str, Any]:
    cost = estimate_cost_usd(model, tokens_in, tokens_out)
    called_at = datetime.now(UTC).isoformat(timespec="seconds")
    conn = get_conn(db_path)
    try:
        conn.execute(
            """INSERT INTO llm_calls
               (called_at, provider, model, tokens_in, tokens_out, cost_usd, duration_ms, purpose)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (called_at, provider, model, tokens_in, tokens_out, cost, duration_ms, purpose),
        )
        conn.commit()
    finally:
        conn.close()
    return {
        "provider": provider,
        "model": model,
        "tokens_in": tokens_in,
        "tokens_out": tokens_out,
        "cost_usd": cost,
        "duration_ms": duration_ms,
        "purpose": purpose,
    }


def complete_text(
    system_prompt: str,
    user_prompt: str,
    purpose: str = "ask",
    fallback_answer: str = "",
    db_path: Path | None = None,
) -> dict[str, Any]:
    """Kaller konfigurert LLM-leverandør, eller faller tilbake til lokalt wikibasert svar."""
    provider = os.getenv("LLM_PROVIDER", "none").strip().lower()
    model = os.getenv("LLM_MODEL", "").strip()
    t0 = time.perf_counter()

    if provider == "anthropic" and os.getenv("ANTHROPIC_API_KEY"):
        model = model or "claude-sonnet-4-6"
        resp = httpx.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": os.environ["ANTHROPIC_API_KEY"],
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": model,
                "max_tokens": 900,
                "system": system_prompt,
                "messages": [{"role": "user", "content": user_prompt}],
            },
            timeout=30.0,
        )
        resp.raise_for_status()
        data = resp.json()
        text = "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")
        usage = data.get("usage", {})
        dur = int((time.perf_counter() - t0) * 1000)
        meta = log_llm_call(
            "anthropic", model, usage.get("input_tokens", 0), usage.get("output_tokens", 0), dur, purpose, db_path
        )
        return {"text": text, **meta}

    if provider == "google" and os.getenv("GOOGLE_API_KEY"):
        model = model or "gemini-4-neon"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        resp = httpx.post(
            url,
            params={"key": os.environ["GOOGLE_API_KEY"]},
            json={
                "system_instruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            },
            timeout=30.0,
        )
        resp.raise_for_status()
        data = resp.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        usage = data.get("usageMetadata", {})
        dur = int((time.perf_counter() - t0) * 1000)
        meta = log_llm_call(
            "google",
            model,
            usage.get("promptTokenCount", 0),
            usage.get("candidatesTokenCount", 0),
            dur,
            purpose,
            db_path,
        )
        return {"text": text, **meta}

    if provider == "openai_compat" and os.getenv("OPENAI_COMPAT_BASE_URL"):
        model = model or "local-qwen-3b-q4"
        base = os.environ["OPENAI_COMPAT_BASE_URL"].rstrip("/")
        headers = {"content-type": "application/json"}
        if os.getenv("OPENAI_COMPAT_API_KEY"):
            headers["authorization"] = f"Bearer {os.environ['OPENAI_COMPAT_API_KEY']}"
        resp = httpx.post(
            f"{base}/chat/completions",
            headers=headers,
            json={
                "model": model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            },
            timeout=45.0,
        )
        resp.raise_for_status()
        data = resp.json()
        text = data["choices"][0]["message"]["content"]
        usage = data.get("usage", {})
        dur = int((time.perf_counter() - t0) * 1000)
        meta = log_llm_call(
            "openai_compat",
            model,
            usage.get("prompt_tokens", 0),
            usage.get("completion_tokens", 0),
            dur,
            purpose,
            db_path,
        )
        return {"text": text, **meta}

    dur = int((time.perf_counter() - t0) * 1000)
    tokens_in = max(1, len(user_prompt.split()))
    tokens_out = max(1, len(fallback_answer.split()))
    meta = log_llm_call("local_wiki", "wiki-offline", tokens_in, tokens_out, dur, purpose, db_path)
    return {"text": fallback_answer, **meta}
