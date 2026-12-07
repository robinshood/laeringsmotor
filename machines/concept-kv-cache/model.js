// machines/concept-kv-cache/model.js
// Pure deterministic model function (no DOM, no time, no three.js).
// Weights formula: parameters * bits / 8 / 1e9 (derived from S008).

export const RANGE = {
  v: [1e9, 1e12],
  bits: [4, 8, 16],
  memoryGb: [4, 512],
};

function inRange(x, [lo, hi]) {
  return Number.isFinite(x) && x >= lo && x <= hi;
}

export function model(v, params) {
  if (!params || typeof params !== "object") {
    throw new RangeError("model: input out of range");
  }
  const { bits, memoryGb } = params;
  if (!inRange(v, RANGE.v) || !RANGE.bits.includes(bits) || !inRange(memoryGb, RANGE.memoryGb)) {
    throw new RangeError("model: input out of range");
  }

  const weightsGb = Number(((v * bits) / 8 / 1e9).toFixed(4));
  const headroomGb = Number((memoryGb - weightsGb).toFixed(4));
  const fits = weightsGb <= memoryGb;
  const fill = Number(Math.min(1, weightsGb / memoryGb).toFixed(4));

  return {
    weightsGb,
    headroomGb,
    fits,
    fill,
    readouts: [
      {
        id: "weights",
        label: "Model weights",
        value: weightsGb,
        unit: "GB",
        status: "derived",
        sources: ["S008"],
      },
      {
        id: "headroom",
        label: "Remaining VRAM for KV-cache",
        value: headroomGb,
        unit: "GB",
        status: "derived",
        sources: ["S008", "S014"],
      },
      {
        id: "fill",
        label: "VRAM utilization",
        value: Number((fill * 100).toFixed(1)),
        unit: "%",
        status: "derived",
        sources: ["S008"],
      },
    ],
  };
}
