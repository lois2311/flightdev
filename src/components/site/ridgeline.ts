// Pure helpers for FooterRange: ordered dither, value noise and the ridge / volcano profiles.
// Adapted from the Ridgeline Dither Footer; rows grow downward, so a smaller row is a higher crest.

export const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

/** [r, g, b] → one opaque pixel for a little-endian Uint32 view of ImageData. */
export const pack = (rgb: number[]) => ((255 << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0]) >>> 0;

/** The classic 8×8 Bayer matrix, as thresholds in (0, 1). */
export const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map(v => (v + 0.5) / 64);

/** Palette index for a tone in [0, 1] across `n` colours at Bayer threshold `b`. */
export function dither(tone: number, n: number, b: number) {
  const t = tone < 0 ? 0 : tone > 1 ? 1 : tone;
  const v = Math.floor(t * (n - 1) + b);
  return v > n - 1 ? n - 1 : v;
}

export function hash(x: number, y: number, seed: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function noise(x: number, y: number, seed: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x: number, y: number, seed: number, octaves: number) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noise(x, y, seed + o * 31) * amp;
    norm += amp;
    x *= 2.03; y *= 2.03; amp *= 0.5;
  }
  return sum / norm;
}

export function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/**
 * Crest row of ridge `i` of `layers` (0 is the farthest) per column, inside the band [top, bottom].
 * Farther ridges sit higher with more, smaller peaks; nearer ones are lower and broader and climb
 * toward the edges so the range opens into a valley. Nothing climbs far above `top`.
 */
export function ridge(cols: number, top: number, bottom: number, i: number, layers: number, seed: number) {
  const k = i / (layers - 1), band = bottom - top, out = new Float32Array(cols);
  const base = top + band * (0.38 + 0.7 * Math.pow(k, 1.4));
  const amp = band * (0.2 + 0.26 * k);
  const freq = 6 - 3.8 * k;
  const flankL = band * 0.45 * k * k * k * (0.55 + 0.6 * hash(i, 11, seed));
  const flankR = band * 0.45 * k * k * k * (0.55 + 0.6 * hash(i, 13, seed));
  const tilt = (hash(i, 7, seed) - 0.5) * band * 0.3 * (0.4 + k);
  const s = seed * 13 + i * 101;
  for (let x = 0; x < cols; x++) {
    const u = x / cols;
    const r1 = 1 - Math.abs(noise(u * freq + i * 3.7, 0.5, s) * 2 - 1);
    const r2 = 1 - Math.abs(noise(u * freq * 2.3, 3.5, s + 1) * 2 - 1);
    const h = r1 * r1 * 0.62 + r2 * 0.24 + fbm(u * freq * 4.1, 9.5, s + 2, 3) * 0.14;
    const e = Math.min(1.2, Math.abs(u * 2 - 1));
    const y = base - h * amp + tilt * (u - 0.5) * 2 - (u < 0.5 ? flankL : flankR) * e * e * Math.sqrt(e);
    out[x] = y < top ? top - (top - y) * 0.2 : y;
  }
  return out;
}

/** A broad glaciated volcano (the Ruiz): flat summit at `peak`, flanks down to `base`. Infinity outside it. */
export function volcano(cols: number, cx: number, halfW: number, peak: number, base: number, seed: number) {
  const out = new Float32Array(cols).fill(Infinity);
  for (let x = 0; x < cols; x++) {
    const d = Math.abs(x - cx) / halfW;
    if (d >= 1) continue;
    const h = Math.min(1, Math.pow(1 - d, 1.7) / 0.92);
    const rough = (fbm(x * 0.06, 4.5, seed + 5, 3) - 0.5) * (base - peak) * 0.1 * (1 - h * 0.7);
    out[x] = base - (base - peak) * h + rough;
  }
  return out;
}

/** Point and tangent on the quadratic Bézier a → b → c at t. */
export function quad(a: number[], b: number[], c: number[], t: number) {
  const m = 1 - t;
  return [
    m * m * a[0] + 2 * m * t * b[0] + t * t * c[0],
    m * m * a[1] + 2 * m * t * b[1] + t * t * c[1],
    2 * m * (b[0] - a[0]) + 2 * t * (c[0] - b[0]),
    2 * m * (b[1] - a[1]) + 2 * t * (c[1] - b[1]),
  ];
}
