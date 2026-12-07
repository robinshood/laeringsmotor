export interface ArtSeed {
  blobX: number;
  blobY: number;
  blobR: number;
  nodes: { x: number; y: number; r: number; opacity: number }[];
  edges: { x1: number; y1: number; x2: number; y2: number; opacity: number }[];
}

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateNetworkArt(slug: string, width = 387, height = 218): ArtSeed {
  const rand = mulberry32(hashSlug(slug));
  const blobX = Math.round(width * (0.56 + rand() * 0.36));
  const blobY = Math.round(height * (0.18 + rand() * 0.64));
  const blobR = Math.round(Math.min(width, height) * (0.62 + rand() * 0.28));

  const nodeCount = 10;
  const nodes: ArtSeed["nodes"] = [];
  for (let i = 0; i < nodeCount; i += 1) {
    const x = Math.round(width * (0.38 + rand() * 0.58));
    const y = Math.round(height * (0.1 + rand() * 0.8));
    const r = Number((1.6 + rand() * 2.2).toFixed(1));
    const opacity = Number((0.35 + rand() * 0.25).toFixed(2));
    nodes.push({ x, y, r, opacity });
  }

  const edges: ArtSeed["edges"] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < Math.min(width, height) * 0.55) {
        edges.push({
          x1: nodes[i].x,
          y1: nodes[i].y,
          x2: nodes[j].x,
          y2: nodes[j].y,
          opacity: Number((0.3 + rand() * 0.22).toFixed(2)),
        });
      }
    }
  }

  return { blobX, blobY, blobR, nodes, edges };
}
