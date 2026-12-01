export type RenderTier = "8bit" | "16bit";
export type RenderMode = "auto" | RenderTier;

export interface TierConfig {
  id: RenderTier;
  label: string;
  pw: number;
  ph: number;
  cellW: number;
  cellH: number;
  fontPx: number;
  cellBorder: number;
  cellInner: number;
  particleScale: number;
}

/**
 * Dual ASCII render tiers (matched ~1.59:1 widescreen aspect so the whole studio fits cleanly above the fold):
 * - "8bit":  96x54 grid (5,184 cells, 864x540) tuned for mobile & low-power devices.
 * - "16bit": 136x76 grid (10,336 cells, 1088x684) for crisp desktop detail within one viewport.
 */
export const RENDER_TIERS: Record<RenderTier, TierConfig> = {
  "8bit": {
    id: "8bit",
    label: "8b",
    pw: 96,
    ph: 54,
    cellW: 9,
    cellH: 10,
    fontPx: 9,
    cellBorder: 0.14,
    cellInner: 0.3,
    particleScale: 0.72,
  },
  "16bit": {
    id: "16bit",
    label: "16b",
    pw: 136,
    ph: 76,
    cellW: 8,
    cellH: 9,
    fontPx: 8,
    cellBorder: 0.12,
    cellInner: 0.25,
    particleScale: 1.0,
  },
};

export function detectAutoRenderTier(): RenderTier {
  if (typeof window === "undefined") return "16bit";
  const isMobileViewport = window.innerWidth < 768;
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency ?? 8 : 8;
  const saveData =
    typeof navigator !== "undefined" &&
    Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);
  const coarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;

  if (isMobileViewport || saveData || (coarsePointer && cores <= 4) || cores <= 2) {
    return "8bit";
  }
  return "16bit";
}

export const RAMP = " .,:;+*xX#%@";
export const RAMP_LEN = RAMP.length;

export const TEX_SIZE = 128;
export const TEX_MASK = TEX_SIZE - 1;

export type RGB = [number, number, number];

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

export function blend3(w: number[], c0: RGB, c1: RGB, c2: RGB, out: RGB): RGB {
  out[0] = w[0] * c0[0] + w[1] * c1[0] + w[2] * c2[0];
  out[1] = w[0] * c0[1] + w[1] * c1[1] + w[2] * c2[1];
  out[2] = w[0] * c0[2] + w[1] * c1[2] + w[2] * c2[2];
  return out;
}

export function createRNG(seed: number): () => number {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildFBMTexture(
  seed: number,
  baseFreq: number,
  octaves: number,
  persistence: number,
): Float32Array {
  const rng = createRNG(seed);
  const out = new Float32Array(TEX_SIZE * TEX_SIZE);
  let amp = 1.0;
  let ampSum = 0.0;
  let freq = baseFreq;

  for (let o = 0; o < octaves; o++) {
    const gridN = Math.max(2, Math.min(TEX_SIZE, Math.round(freq)));
    const grid = new Float32Array(gridN * gridN);
    for (let i = 0; i < grid.length; i++) grid[i] = rng();

    for (let y = 0; y < TEX_SIZE; y++) {
      const fy = (y / TEX_SIZE) * gridN;
      const y0 = Math.floor(fy) % gridN;
      const y1 = (y0 + 1) % gridN;
      const ty = fy - Math.floor(fy);
      const sy = ty * ty * (3 - 2 * ty);

      for (let x = 0; x < TEX_SIZE; x++) {
        const fx = (x / TEX_SIZE) * gridN;
        const x0 = Math.floor(fx) % gridN;
        const x1 = (x0 + 1) % gridN;
        const tx = fx - Math.floor(fx);
        const sx = tx * tx * (3 - 2 * tx);

        const v00 = grid[y0 * gridN + x0];
        const v10 = grid[y0 * gridN + x1];
        const v01 = grid[y1 * gridN + x0];
        const v11 = grid[y1 * gridN + x1];

        const vx0 = v00 + (v10 - v00) * sx;
        const vx1 = v01 + (v11 - v01) * sx;
        out[y * TEX_SIZE + x] += (vx0 + (vx1 - vx0) * sy) * amp;
      }
    }
    ampSum += amp;
    amp *= persistence;
    freq *= 2;
  }

  let mn = 1e9;
  let mx = -1e9;
  for (let i = 0; i < out.length; i++) {
    const v = out[i] / ampSum;
    out[i] = v;
    if (v < mn) mn = v;
    if (v > mx) mx = v;
  }
  const inv = 1 / Math.max(1e-5, mx - mn);
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - mn) * inv;
  return out;
}

export function sampleTex(tex: Float32Array, u: number, v: number): number {
  let fx = u % TEX_SIZE;
  if (fx < 0) fx += TEX_SIZE;
  let fy = v % TEX_SIZE;
  if (fy < 0) fy += TEX_SIZE;

  const x0 = fx | 0;
  const y0 = fy | 0;
  const x1 = (x0 + 1) & TEX_MASK;
  const y1 = (y0 + 1) & TEX_MASK;
  const tx = fx - x0;
  const ty = fy - y0;

  const r0 = y0 * TEX_SIZE;
  const r1 = y1 * TEX_SIZE;
  const a = tex[r0 + x0] + (tex[r0 + x1] - tex[r0 + x0]) * tx;
  const b = tex[r1 + x0] + (tex[r1 + x1] - tex[r1 + x0]) * tx;
  return a + (b - a) * ty;
}

/** Precomputed 256-entry gamma curve to avoid Math.pow in the inner blitter loop. */
export const GAMMA_LUT = (() => {
  const lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    lut[i] = Math.pow(i / 255, 0.72);
  }
  return lut;
})();
