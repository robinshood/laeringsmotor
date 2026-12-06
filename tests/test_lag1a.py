"""Lag 1a tests: machine.json, cases.json, Python twin, and browser execution of model.js."""

from __future__ import annotations

import json
import math
from typing import Any

from playwright.sync_api import sync_playwright

from app.db import ROOT_DIR

MACHINE_DIR = ROOT_DIR / "machines" / "concept-kv-cache"


def python_kv_cache_weights_model(v: float, bits: int, memory_gb: float) -> dict[str, Any]:
    weights_gb = round((v * bits) / 8.0 / 1e9, 4)
    headroom_gb = round(memory_gb - weights_gb, 4)
    fits = weights_gb <= memory_gb
    fill = round(min(1.0, weights_gb / memory_gb), 4)
    return {
        "weightsGb": weights_gb,
        "headroomGb": headroom_gb,
        "fits": fits,
        "fill": fill,
    }


def test_lag1a_machine_json_and_python_twin_match_cases() -> None:
    cfg = json.loads((MACHINE_DIR / "machine.json").read_text(encoding="utf-8"))
    cases_doc = json.loads((MACHINE_DIR / "cases.json").read_text(encoding="utf-8"))

    assert cfg["id"] == "concept-kv-cache"
    assert cfg["concept_id"] == "concept-kv-cache"
    assert cfg["time"] == "none"
    assert len(cfg["sources"]) >= 1
    assert cfg["as_of"]

    # Default values must lie within declared bounds
    lo, hi = cfg["driving"]["range"]
    assert lo <= cfg["driving"]["default"] <= hi
    assert cfg["params"]["bits"]["default"] in cfg["params"]["bits"]["values"]
    m_lo, m_hi = cfg["params"]["memoryGb"]["range"]
    assert m_lo <= cfg["params"]["memoryGb"]["default"] <= m_hi

    for case in cases_doc["cases"]:
        assert case["status"] in ("verified", "derived", "estimate", "model")
        assert len(case["sources"]) >= 1
        inp = case["input"]
        out = python_kv_cache_weights_model(
            inp["v"], inp["params"]["bits"], inp["params"]["memoryGb"]
        )
        for key, expected_val in case["expected"].items():
            if isinstance(expected_val, float):
                assert math.isclose(out[key], expected_val, abs_tol=1e-4), f"{case['name']} {key}"
            else:
                assert out[key] == expected_val, f"{case['name']} {key}"


def test_lag1a_model_js_runs_in_browser_and_matches_cases() -> None:
    cfg = json.loads((MACHINE_DIR / "machine.json").read_text(encoding="utf-8"))
    cases_doc = json.loads((MACHINE_DIR / "cases.json").read_text(encoding="utf-8"))
    model_src = (MACHINE_DIR / "model.js").read_text(encoding="utf-8")

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.set_content("<!doctype html><html><body></body></html>")
        result = page.evaluate(
            """async ({ modelSrc, cfg, casesDoc }) => {
                const blob = new Blob([modelSrc], { type: 'text/javascript' });
                const url = URL.createObjectURL(blob);
                const mod = await import(url);
                URL.revokeObjectURL(url);

                const rangeMatches =
                  JSON.stringify(mod.RANGE.v) === JSON.stringify(cfg.driving.range) &&
                  JSON.stringify(mod.RANGE.bits) === JSON.stringify(cfg.params.bits.values) &&
                  JSON.stringify(mod.RANGE.memoryGb) === JSON.stringify(cfg.params.memoryGb.range);

                const caseResults = casesDoc.cases.map((c) => {
                  const r1 = mod.model(c.input.v, c.input.params);
                  const r2 = mod.model(c.input.v, c.input.params);
                  return {
                    name: c.name,
                    deterministic: JSON.stringify(r1) === JSON.stringify(r2),
                    r1,
                    expected: c.expected,
                  };
                });

                const invalidResults = casesDoc.invalid_inputs.map((inv) => {
                  let threwRangeError = false;
                  try {
                    mod.model(inv.v, inv.params);
                  } catch (e) {
                    threwRangeError = e instanceof RangeError;
                  }
                  return { name: inv.name, threwRangeError };
                });

                return { rangeMatches, caseResults, invalidResults };
            }""",
            {"modelSrc": model_src, "cfg": cfg, "casesDoc": cases_doc},
        )
        browser.close()

    assert result["rangeMatches"] is True
    for row in result["caseResults"]:
        assert row["deterministic"] is True
        r1 = row["r1"]
        for key, exp in row["expected"].items():
            if isinstance(exp, float):
                assert math.isclose(r1[key], exp, abs_tol=1e-4), f"{row['name']} {key}"
            else:
                assert r1[key] == exp, f"{row['name']} {key}"
        assert all(ro["status"] in ("verified", "derived", "estimate", "model") for ro in r1["readouts"])
        assert all(len(ro["sources"]) >= 1 for ro in r1["readouts"])

    for inv in result["invalidResults"]:
        assert inv["threwRangeError"] is True, f"{inv['name']} did not throw RangeError"
