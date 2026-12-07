#!/usr/bin/env python3
"""Discover and rank real, high-engagement free YouTube videos via yt-dlp.

Generates `northlight/content/videos.ts` covering all 15 AI curriculum modules
(M01-M15) and the 4 certification tracks (cca-f, ms-ab-100, ms-ab-620, ms-ab-731).
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import math
import os
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import yt_dlp

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT = ROOT_DIR / "northlight" / "content" / "videos.ts"
AS_OF_DATE = "2026-12-06"

YOUTUBE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
FORBIDDEN_TERM_RE = re.compile(r"coursera", re.IGNORECASE)

# Search plan per curriculum module and certification track.
SEARCH_SPECS: list[dict[str, Any]] = [
    {
        "key": "M01",
        "modules": ["M01"],
        "certifications": [],
        "limit": 3,
        "must_match": r"(transformer|gpt|llm|token|attention|embedding)",
        "queries": [
            "Andrej Karpathy Let's build GPT from scratch",
            "3Blue1Brown Attention in transformers visually explained",
            "Andrej Karpathy Deep Dive into LLMs",
        ],
        "why_template": "Visual and code-level walkthrough of tokens, embeddings, and transformer self-attention mechanics for M01.",
    },
    {
        "key": "M02",
        "modules": ["M02"],
        "certifications": ["cca-f"],
        "limit": 3,
        "must_match": r"(reason|chain of thought|test.?time|thinking|lrm)",
        "queries": [
            "how reasoning models work test time compute explained",
            "Stanford LLM Reasoning lecture",
            "chain of thought prompting reasoning LLM explained",
        ],
        "why_template": "Explains chain-of-thought reasoning, test-time compute, and how reasoning models differ from standard LLMs for M02.",
    },
    {
        "key": "M03-RAG",
        "modules": ["M03"],
        "certifications": [],
        "limit": 2,
        "must_match": r"(rag|retrieval|fine.?tun)",
        "queries": [
            "RAG vs fine tuning explained IBM Technology",
            "What is Retrieval-Augmented Generation RAG IBM",
        ],
        "why_template": "Compares prompting, retrieval-augmented generation, and fine-tuning trade-offs for domain adaptation in M03.",
    },
    {
        "key": "M03-LORA",
        "modules": ["M03"],
        "certifications": [],
        "limit": 1,
        "must_match": r"(lora|qlora|low.?rank|peft)",
        "queries": [
            "LoRA QLoRA fine tuning explained IBM Technology",
            "LoRA Low-Rank Adaptation of Large Language Models explained",
        ],
        "why_template": "Explains parameter-efficient fine-tuning with LoRA and QLoRA for adapting open-weight models in M03.",
    },
    {
        "key": "M04",
        "modules": ["M04"],
        "certifications": [],
        "limit": 2,
        "must_match": r"(synthetic data|training data|dataset|data curation|data quality)",
        "queries": [
            "What is Synthetic Data IBM Technology",
            "LLM training data curation dataset quality explained",
        ],
        "why_template": "Covers proprietary datasets, synthetic data generation, and data quality strategies for M04.",
    },
    {
        "key": "M05",
        "modules": ["M05"],
        "certifications": [],
        "limit": 2,
        "must_match": r"(open.?source|open.?weight|self.?host|api|h100|local llm)",
        "queries": [
            "Should You Use Open Source Large Language Models IBM",
            "self hosting LLM vs API cost H100",
        ],
        "why_template": "Breaks down open-weight models versus hosted APIs across licensing, self-hosting, and break-even ROI for M05.",
    },
    {
        "key": "M06",
        "modules": ["M06"],
        "certifications": [],
        "limit": 3,
        "must_match": r"(quantiz|kv.?cache|pagedattention|vram|vllm|memory)",
        "queries": [
            "LLM quantization explained GGUF INT4 VRAM",
            "KV cache PagedAttention vLLM inference explained",
        ],
        "why_template": "Walks through model memory sizing, quantization, KV-cache overhead, and high-throughput inference for M06.",
    },
    {
        "key": "M07-GPU",
        "modules": ["M07"],
        "certifications": [],
        "limit": 2,
        "must_match": r"(gpu|graphics card|cuda|nvidia|hbm|tensor core|chip)",
        "queries": [
            "How do Graphics Cards Work Branch Education",
            "Why GPUs are great for AI deep learning explained",
        ],
        "why_template": "Explains GPU parallelism, HBM memory bandwidth, and why AI accelerators outperform CPUs for M07.",
    },
    {
        "key": "M07-FLASH",
        "modules": ["M07"],
        "certifications": [],
        "limit": 1,
        "must_match": r"(flash.?attention|hbm|sram|kernel)",
        "queries": [
            "FlashAttention Tri Dao Stanford MLSys",
            "FlashAttention explained memory hierarchy GPU",
        ],
        "why_template": "Deep dive into IO-aware FlashAttention and GPU SRAM/HBM memory hierarchy optimization for M07.",
    },
    {
        "key": "M08-AGENT",
        "modules": ["M08"],
        "certifications": ["cca-f", "ms-ab-100"],
        "limit": 2,
        "must_match": r"(agent|react|tool.?use|mcp|model context protocol)",
        "queries": [
            "What are AI Agents IBM Technology",
            "AI agents ReAct tool calling loop explained",
        ],
        "why_template": "Explains the core agent loop, ReAct reasoning, and tool calling that separate agents from single LLM calls for M08.",
    },
    {
        "key": "M08-MCP",
        "modules": ["M08"],
        "certifications": ["cca-f", "ms-ab-100"],
        "limit": 2,
        "must_match": r"(mcp|model context protocol)",
        "queries": [
            "The Model Context Protocol MCP Anthropic",
            "How Model Context Protocol MCP actually works",
        ],
        "why_template": "Explains the Model Context Protocol (MCP) standard for connecting AI agents to external tools and data sources for M08.",
    },
    {
        "key": "M09",
        "modules": ["M09"],
        "certifications": ["cca-f"],
        "limit": 3,
        "must_match": r"(claude code|hook|skill|instruction|claude\.md|agent)",
        "queries": [
            "Claude Code best practices Anthropic",
            "Hooks in Claude Code",
            "Claude Code advanced guide skills hooks CLAUDE.md",
        ],
        "why_template": "Demonstrates instruction files, reusable skills, deterministic hooks, and permission controls for M09.",
    },
    {
        "key": "M10",
        "modules": ["M10"],
        "certifications": ["ms-ab-620"],
        "limit": 3,
        "must_match": r"(prompt injection|owasp|security|guardrail|attack|defense)",
        "queries": [
            "OWASP Top 10 LLM vulnerabilities IBM Technology",
            "What Is a Prompt Injection Attack IBM Technology",
            "LLM guardrails security defense enterprise",
        ],
        "why_template": "Covers prompt injection attacks, OWASP LLM risks, runtime guardrails, and enterprise AI security for M10.",
    },
    {
        "key": "M11",
        "modules": ["M11"],
        "certifications": ["ms-ab-731"],
        "limit": 3,
        "must_match": r"(eval|judge|benchmark|testing|metric)",
        "queries": [
            "Stanford CME295 LLM Evaluation",
            "LLM as a Judge IBM Technology",
            "How to Systematically Setup LLM Evals",
        ],
        "why_template": "Explains evaluation harnesses, regression testing, LLM-as-a-judge tradeoffs, and benchmark design for M11.",
    },
    {
        "key": "M12",
        "modules": ["M12"],
        "certifications": [],
        "limit": 2,
        "must_match": r"(interpretability|alignment|safety|refusal|guardrail|risk)",
        "queries": [
            "Anthropic Interpretability Understanding how AI models think",
            "AI Alignment safety guardrails explained IBM Technology",
            "mechanistic interpretability refusal AI safety",
        ],
        "why_template": "Conceptual overview of mechanistic interpretability, model alignment, and enterprise safety risks for M12.",
    },
    {
        "key": "M13",
        "modules": ["M13"],
        "certifications": ["cca-f"],
        "limit": 3,
        "must_match": r"(context|memory|rag|window)",
        "queries": [
            "Context Engineering for AI Agents IBM Technology",
            "AI Agent Memory explained long term short term",
            "What is a Context Window IBM Technology",
        ],
        "why_template": "Explores context engineering, failure modes, and hierarchical memory architectures for M13.",
    },
    {
        "key": "M14",
        "modules": ["M14"],
        "certifications": [],
        "limit": 2,
        "must_match": r"(cach|cost|pricing|token|economics|inference|roi|budget)",
        "queries": [
            "Prompt Caching explained LLM cost reduction",
            "LLM inference cost optimization token pricing explained",
            "AI ROI enterprise cost token economics IBM Technology",
        ],
        "why_template": "Analyzes prompt caching, token pricing, inference cost optimization, and AI unit economics for M14.",
    },
    {
        "key": "M15",
        "modules": ["M15"],
        "certifications": [],
        "limit": 2,
        "must_match": r"(eu ai act|gdpr|regulat|compliance|governance)",
        "queries": [
            "EU AI Act explained risk tiers compliance",
            "GDPR and AI compliance explained",
        ],
        "why_template": "Summarizes EU AI Act risk tiers, GDPR compliance requirements, and enterprise AI governance for M15.",
    },
    # Dedicated certification track searches
    {
        "key": "CERT-CCA-F",
        "modules": ["M08", "M09"],
        "certifications": ["cca-f"],
        "limit": 2,
        "must_match": r"(anthropic|claude|skill|mcp|agent)",
        "queries": [
            "Don't Build Agents Build Skills Instead Anthropic",
            "Building Effective Agents Anthropic",
        ],
        "why_template": "Directly supports Claude Certified Architect Foundations (CCA-F) topics covering agent design, skills, and MCP.",
    },
    {
        "key": "CERT-MS-AB-100",
        "modules": ["M08"],
        "certifications": ["ms-ab-100"],
        "limit": 2,
        "must_match": r"(copilot|microsoft|ab-100|agent)",
        "queries": [
            "How to Use Microsoft Copilot Studio Tutorial",
            "Microsoft AB-100 AI agentic business solutions",
        ],
        "why_template": "Supports Microsoft AB-100 preparation with hands-on Copilot Studio and enterprise agent architecture.",
    },
    {
        "key": "CERT-MS-AB-620",
        "modules": ["M10"],
        "certifications": ["ms-ab-620"],
        "limit": 2,
        "must_match": r"(azure|purview|copilot|microsoft|foundry|security|governance)",
        "queries": [
            "Introducing Azure AI Foundry Microsoft Mechanics",
            "Microsoft Purview protections for Copilot Microsoft Mechanics",
        ],
        "why_template": "Supports Microsoft AB-620 preparation on Azure AI Foundry security, Microsoft Purview, and AI governance.",
    },
    {
        "key": "CERT-MS-AB-731",
        "modules": ["M11"],
        "certifications": ["ms-ab-731"],
        "limit": 2,
        "must_match": r"(ab-731|azure ai|evaluation|foundry|transformation)",
        "queries": [
            "AI Transformation Leader AB-731 Full Course",
            "Azure AI Foundry Evaluation tutorial testing LLM",
        ],
        "why_template": "Supports Microsoft AB-731 preparation on AI transformation leadership and Azure AI evaluation workflows.",
    },
]

# Keywords to reject off-topic, spam, or unsafe content (R10 for M12).
BLOCKED_TITLE_PATTERNS = [
    re.compile(r"\bjailbreak\b", re.IGNORECASE),
    re.compile(r"\buncensor(?:ed|ing)?\s+how\s+to\b", re.IGNORECASE),
    re.compile(r"\bremove\s+censorship\b", re.IGNORECASE),
    re.compile(r"\bhow\s+to\s+abliterate\b", re.IGNORECASE),
    re.compile(r"\b#shorts\b", re.IGNORECASE),
    re.compile(r"coursera", re.IGNORECASE),
    re.compile(r"\$\d+[mk]\s+solo\s+ai\s+business", re.IGNORECASE),
]


@dataclass
class VideoCandidate:
    youtube_id: str
    url: str
    title: str
    channel: str
    views: int
    duration_sec: int
    duration_label: str
    description: str
    modules: list[str] = field(default_factory=list)
    certifications: list[str] = field(default_factory=list)
    why_recommended: str = ""
    score: float = 0.0


def clean_prose(text: str) -> str:
    """Remove em-dashes, en-dashes, and excess whitespace."""
    cleaned = text.replace("\u2014", " - ").replace("\u2013", " - ").replace("\u2212", "-")
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def format_duration(seconds: int) -> str:
    """Format seconds into M:SS or H:MM:SS."""
    total = max(0, int(seconds))
    hours, rem = divmod(total, 3600)
    minutes, secs = divmod(rem, 60)
    if hours > 0:
        return f"{hours}:{minutes:02d}:{secs:02d}"
    return f"{minutes}:{secs:02d}"


def is_likely_english(text: str) -> bool:
    """Heuristic check ensuring title is primarily English Latin characters."""
    if not text:
        return False
    letters = [ch for ch in text if ch.isalpha()]
    if not letters:
        return False
    ascii_letters = sum(1 for ch in letters if ord(ch) < 128)
    return (ascii_letters / len(letters)) >= 0.85


def score_candidate(views: int, duration_sec: int, channel: str) -> float:
    """Rank videos by views with preference for substantial educational explainers."""
    if views <= 0:
        return 0.0
    base = math.log10(max(views, 10))
    if 360 <= duration_sec <= 5400:
        dur_bonus = 0.45
    elif 180 <= duration_sec < 360:
        dur_bonus = 0.1
    elif 5400 < duration_sec <= 14400:
        dur_bonus = 0.25
    else:
        dur_bonus = -1.0

    top_channels = {
        "3blue1brown",
        "andrej karpathy",
        "ibm technology",
        "ibm technology and red hat",
        "anthropic",
        "claude",
        "stanford online",
        "stanford mlsys seminars",
        "mit opencourseware",
        "deeplearningai",
        "hugging face",
        "statquest with josh starmer",
        "computerphile",
        "branch education",
        "microsoft",
        "microsoft mechanics",
        "microsoft developer",
        "microsoft azure",
        "bytebytego",
        "umar jamil",
        "ai engineer",
        "matt pocock",
        "google cloud tech",
        "dave ebbelaar",
    }
    ch_bonus = 0.35 if channel.strip().lower() in top_channels else 0.0
    return base + dur_bonus + ch_bonus


def search_youtube(query: str, max_results: int = 6) -> list[dict[str, Any]]:
    """Run a real yt-dlp flat search and return raw entry dicts."""
    ydl_opts: dict[str, Any] = {
        "extract_flat": True,
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "ignoreerrors": True,
    }
    if os.environ.get("SSL_CERT_FILE"):
        ydl_opts["compat_opts"] = {"no-certifi"}

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(f"ytsearch{max_results}:{query}", download=False)
    if not info:
        return []
    return [e for e in (info.get("entries") or []) if isinstance(e, dict)]


def parse_entry(entry: dict[str, Any]) -> VideoCandidate | None:
    """Validate and normalize a single yt-dlp search entry."""
    vid = str(entry.get("id") or "").strip()
    if not YOUTUBE_ID_RE.match(vid):
        return None

    title = clean_prose(str(entry.get("title") or ""))
    channel = clean_prose(str(entry.get("channel") or entry.get("uploader") or ""))
    description = clean_prose(str(entry.get("description") or ""))
    views = int(entry.get("view_count") or 0)
    duration_sec = int(entry.get("duration") or 0)

    if not title or not channel:
        return None
    if not is_likely_english(title):
        return None
    if views < 1500:
        return None
    if duration_sec < 180 or duration_sec > 16200:
        return None

    combined = f"{title} {channel} {description}"
    for pat in BLOCKED_TITLE_PATTERNS:
        if pat.search(combined):
            return None

    return VideoCandidate(
        youtube_id=vid,
        url=f"https://www.youtube.com/watch?v={vid}",
        title=title,
        channel=channel,
        views=views,
        duration_sec=duration_sec,
        duration_label=format_duration(duration_sec),
        description=description,
        score=score_candidate(views, duration_sec, channel),
    )


def curate_all(max_results_per_query: int = 6, workers: int = 5) -> list[VideoCandidate]:
    """Run all topic searches, deduplicate, rank, and select top videos."""
    unique_queries: list[str] = []
    for spec in SEARCH_SPECS:
        for q in spec["queries"]:
            if q not in unique_queries:
                unique_queries.append(q)

    query_results: dict[str, list[dict[str, Any]]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        future_map = {
            pool.submit(search_youtube, q, max_results_per_query): q
            for q in unique_queries
        }
        for fut in concurrent.futures.as_completed(future_map):
            q = future_map[fut]
            try:
                query_results[q] = fut.result()
            except Exception as exc:
                print(f"[warn] query failed: {q!r}: {exc}", file=sys.stderr)
                query_results[q] = []

    selected_by_id: dict[str, VideoCandidate] = {}
    ordered_ids: list[str] = []

    for spec in SEARCH_SPECS:
        must_re = re.compile(spec["must_match"], re.IGNORECASE) if spec.get("must_match") else None
        pool_by_id: dict[str, VideoCandidate] = {}
        for q in spec["queries"]:
            for entry in query_results.get(q, []):
                cand = parse_entry(entry)
                if cand is None:
                    continue
                if must_re and not must_re.search(f"{cand.title} {cand.channel}"):
                    continue
                if cand.youtube_id not in pool_by_id or cand.score > pool_by_id[cand.youtube_id].score:
                    pool_by_id[cand.youtube_id] = cand

        ranked = sorted(
            pool_by_id.values(),
            key=lambda c: (c.score, c.views),
            reverse=True,
        )

        picked = 0
        for cand in ranked:
            if picked >= spec["limit"]:
                break
            if cand.youtube_id in selected_by_id:
                existing = selected_by_id[cand.youtube_id]
                for m in spec["modules"]:
                    if m not in existing.modules:
                        existing.modules.append(m)
                for cert in spec["certifications"]:
                    if cert not in existing.certifications:
                        existing.certifications.append(cert)
                continue

            cand.modules = list(spec["modules"])
            cand.certifications = list(spec["certifications"])
            cand.why_recommended = clean_prose(spec["why_template"])
            selected_by_id[cand.youtube_id] = cand
            ordered_ids.append(cand.youtube_id)
            picked += 1

    return [selected_by_id[vid] for vid in ordered_ids]


def render_typescript(videos: list[VideoCandidate]) -> str:
    """Render strictly typed `northlight/content/videos.ts`."""
    lines: list[str] = [
        "// Generated by scripts/curate_youtube.py using real yt-dlp YouTube metadata.",
        "// Do not invent video IDs or URLs; re-run `uv run python scripts/curate_youtube.py` to refresh.",
        "",
        "export interface CuratedVideo {",
        "  id: string;",
        "  youtubeId: string;",
        "  url: string;",
        "  title: string;",
        "  channel: string;",
        "  views: number;",
        "  durationSec: number;",
        "  durationLabel: string;",
        "  modules: string[];",
        "  certifications: string[];",
        "  whyRecommended: string;",
        "  asOf: string;",
        "}",
        "",
        "export const CURATED_VIDEOS: CuratedVideo[] = [",
    ]

    for idx, v in enumerate(videos, start=1):
        vid_slug = f"yt-{v.modules[0].lower()}-{idx:02d}" if v.modules else f"yt-cert-{idx:02d}"
        title = clean_prose(v.title)
        channel = clean_prose(v.channel)
        why = clean_prose(v.why_recommended)
        if FORBIDDEN_TERM_RE.search(f"{title} {channel} {why}"):
            continue
        lines.extend(
            [
                "  {",
                f"    id: {json.dumps(vid_slug)},",
                f"    youtubeId: {json.dumps(v.youtube_id)},",
                f"    url: {json.dumps(v.url)},",
                f"    title: {json.dumps(title)},",
                f"    channel: {json.dumps(channel)},",
                f"    views: {v.views},",
                f"    durationSec: {v.duration_sec},",
                f"    durationLabel: {json.dumps(v.duration_label)},",
                f"    modules: {json.dumps(sorted(v.modules))},",
                f"    certifications: {json.dumps(sorted(v.certifications))},",
                f"    whyRecommended: {json.dumps(why)},",
                f"    asOf: {json.dumps(AS_OF_DATE)},",
                "  },",
            ]
        )

    lines.append("];")
    lines.append("")
    content = "\n".join(lines)
    assert "\u2014" not in content, "Em-dash detected in generated TypeScript"
    assert "\u2013" not in content, "En-dash detected in generated TypeScript"
    assert not FORBIDDEN_TERM_RE.search(content), "Forbidden term detected in generated TypeScript"
    return content


def main() -> int:
    parser = argparse.ArgumentParser(description="Curate free YouTube AI learning videos via yt-dlp.")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Target TypeScript file path.")
    parser.add_argument("--max-results", type=int, default=6, help="Max yt-dlp results per search query.")
    parser.add_argument("--workers", type=int, default=5, help="Concurrent yt-dlp search workers.")
    parser.add_argument("--dry-run", action="store_true", help="Print summary JSON without writing file.")
    args = parser.parse_args()

    videos = curate_all(max_results_per_query=args.max_results, workers=args.workers)
    if len(videos) < 30:
        print(f"[error] Only curated {len(videos)} videos (minimum 30 required).", file=sys.stderr)
        return 1

    module_counts: dict[str, int] = {f"M{i:02d}": 0 for i in range(1, 16)}
    cert_counts: dict[str, int] = {"cca-f": 0, "ms-ab-100": 0, "ms-ab-620": 0, "ms-ab-731": 0}
    for v in videos:
        for m in v.modules:
            if m in module_counts:
                module_counts[m] += 1
        for c in v.certifications:
            if c in cert_counts:
                cert_counts[c] += 1

    missing_modules = [m for m, cnt in module_counts.items() if cnt < 2]
    if missing_modules:
        print(f"[warn] Modules with fewer than 2 videos: {missing_modules}", file=sys.stderr)

    if args.dry_run:
        print(
            json.dumps(
                {
                    "total": len(videos),
                    "modules": module_counts,
                    "certifications": cert_counts,
                    "videos": [
                        {
                            "youtubeId": v.youtube_id,
                            "title": v.title,
                            "channel": v.channel,
                            "views": v.views,
                            "durationLabel": v.duration_label,
                            "modules": v.modules,
                            "certifications": v.certifications,
                        }
                        for v in videos
                    ],
                },
                indent=2,
            )
        )
        return 0

    ts_source = render_typescript(videos)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(ts_source, encoding="utf-8")
    print(f"Wrote {len(videos)} curated YouTube videos to {args.output}")
    print(f"Module coverage: {json.dumps(module_counts)}")
    print(f"Certification coverage: {json.dumps(cert_counts)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
