# Report: Layer 1a (`concept-kv-cache` pure model and ground truth)

Date: 2026-12-06.
Basis: `docs/handoff/laeringsmotor/OPPDRAG.md` (Layer 1a) and `.agents/skills/learning-machine/SKILL.md` (sections 2.2, 3, and 5).

## What Was Built

1. **`machines/concept-kv-cache/machine.json`:** Contract for `"Does the Model Fit?"` (`time: "none"`, driving variable `paramCount` in `[1e9, 1e12]` with default `27e9`, parameters `bits` in `[4, 8, 16]` and `memoryGb` in `[4, 512]`, rendering budget `calls: 40, tris: 50000`, `sources: ["S008", "S014"]`, `as_of: "2026-12-06"`).
2. **`machines/concept-kv-cache/model.js`:** Pure deterministic ES module (`RANGE`, `model(v, { bits, memoryGb })`) with zero DOM, timer, or Three.js dependencies. Computes `weightsGb`, `headroomGb`, `fits`, `fill`, and structured `readouts` carrying `status: "derived"` and source IDs. Throws `RangeError` on out-of-range inputs.
3. **`machines/concept-kv-cache/cases.json`:** Five hand-authored ground-truth cases (`27B @ 4-bit = 13.5 GB`, `27B @ 16-bit = 54 GB`, `7B @ 16-bit = 14 GB`, `70B @ 4-bit = 35 GB`, `8B @ 8-bit = 8 GB` boundary) plus five invalid-input boundary cases.
4. **`tests/test_lag1a.py`:** Validates `machine.json` bounds, tests all ground-truth rows against an independent Python twin, and executes `model.js` directly inside headless Chromium via `pytest-playwright` to verify `RANGE` parity, determinism, readout provenance, and `RangeError` handling.
5. **Owner decisions recorded:** Updated `AGENTS.md` to English + Dark Mode default, and installed `pytest-playwright` (dev) + Chromium (`playwright install chromium`), logged in `docs/DECISIONS.md` (R7).

## Verification Results

- `uv run pytest -q --ignore=tests/test_agent_smoke.py`: **18 passed** (including live Chromium execution of `model.js`).
- `uv run ruff check .`: **All checks passed!**
- `uv run pytest -q tests/test_agent_smoke.py`: **3 failed** (R1 intact).

## Measured Numbers

- Model test cases verified in both Python and Chromium: 5 valid + 5 invalid (`RangeError`).
- Draw calls / triangles / SSE latency: not applicable in Layer 1a (3D scene and `runtime.js` are built in Layer 1b).

## Deviations and Open Assumptions

- English title and labels are used in `machine.json` and `model.js` per the Owner's directive in `AGENTS.md`.
- All numeric outputs carry `status: "derived"` because `raw/` currently holds `S001.txt`, not `S008` or `S014`.
