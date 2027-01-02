import React from "react";

/**
 * InkLineVariation: the hand-drawn line engine for "Your Second Job".
 * Every line in the film is a filled brush stroke built from a centreline: variable width (pressure), tapered ends,
 * slight wobble, optional overshoot at corners. Deterministic: a stroke's look depends only on its seed and the
 * current "boil" variant (0–2), so line boil is a controlled switch between three drawings, never random noise.
 */
export type Pt = [number, number];

export const INK = "#262626", INK2 = "#555555", GREY_L = "#C9C9C5", GREY_M = "#969691", PAPER = "#F8F7F2";

// ------------------------------------------------------------------ seeded randomness
export const hash = (n: number) => { let t = (n * 2654435761) >>> 0; t ^= t >>> 15; t = Math.imul(t, 2246822507) >>> 0; t ^= t >>> 13; t = Math.imul(t, 3266489909) >>> 0; t ^= t >>> 16; return (t >>> 0) / 4294967296; };
export const rng = (seed: number) => { let s = Math.floor(seed * 9973) | 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Smooth 1-D value noise in [-1, 1]. */
export const noise = (seed: number, x: number) => {
  const i = Math.floor(x), f = x - i; const a = hash(seed * 1013 + i) * 2 - 1, b = hash(seed * 1013 + i + 1) * 2 - 1;
  const u = f * f * (3 - 2 * f); return a + (b - a) * u;
};

// ------------------------------------------------------------------ curves
/** Catmull-Rom through control points → dense polyline. */
export const smooth = (pts: Pt[], per = 8, closed = false): Pt[] => {
  if (pts.length < 3) return pts;
  const out: Pt[] = []; const n = pts.length;
  const P = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(closed ? pts[0] : pts[n - 1]);
  return out;
};
const resample = (pts: Pt[], step: number): Pt[] => {
  if (pts.length < 2) return pts;
  const out: Pt[] = [pts[0]]; let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const L = Math.hypot(bx - ax, by - ay); if (L < 1e-6) continue;
    let d = step - carry;
    while (d <= L) { out.push([ax + ((bx - ax) * d) / L, ay + ((by - ay) * d) / L]); d += step; }
    carry = L - (d - step);
  }
  const last = pts[pts.length - 1]; const pl = out[out.length - 1];
  if (Math.hypot(last[0] - pl[0], last[1] - pl[1]) > step * 0.3) out.push(last);
  return out;
};

export type StrokeOpts = { w?: number; seed?: number; jitter?: number; taper?: number; overshoot?: number; press?: number; step?: number; closed?: boolean; minW?: number };
/** Centreline → closed outline of a brush stroke (SVG path d). */
export const strokeD = (input: Pt[], o: StrokeOpts = {}): string => {
  const w = o.w ?? 2.2, seed = o.seed ?? 1, jit = o.jitter ?? 0.7, taper = o.taper ?? 0.22, press = o.press ?? 0.45;
  let pts = input;
  if (pts.length < 2) return "";
  if (o.overshoot) {
    const r = rng(seed + 3); const a = pts[0], b = pts[1], y = pts[pts.length - 1], z = pts[pts.length - 2];
    const ext = (p: Pt, q: Pt, d: number): Pt => { const L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + ((p[0] - q[0]) / L) * d, p[1] + ((p[1] - q[1]) / L) * d]; };
    pts = [ext(a, b, o.overshoot * (0.3 + r())), ...pts.slice(1, -1), ext(y, z, o.overshoot * (0.3 + r()))];
    if (input.length === 2) pts = [pts[0], pts[pts.length - 1]];
  }
  const P = resample(pts, o.step ?? 3.2); const n = P.length; if (n < 2) return "";
  const len: number[] = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = len[n - 1] || 1;
  const left: Pt[] = [], right: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = -ty, ny = tx; const s = len[i];
    const wob = noise(seed, s / 38) * jit + noise(seed + 11, s / 9) * jit * 0.25;
    const t = s / L; const tp = o.closed ? 1 : Math.min(1, t / taper, (1 - t) / taper);
    const ww = (w / 2) * Math.max(o.minW ?? 0.22, Math.pow(Math.max(0, tp), 0.55)) * (1 - press * 0.5 + press * 0.5 * (1 + noise(seed + 5, s / 55)));
    const cx = P[i][0] + nx * wob, cy = P[i][1] + ny * wob;
    left.push([cx + nx * ww, cy + ny * ww]); right.push([cx - nx * ww, cy - ny * ww]);
  }
  const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return `M${left.map(f).join("L")}L${right.reverse().map(f).join("L")}Z`;
};

/** Seeded polygon wobble for fills (so washes don't have ruler-straight edges). */
export const wobblePoly = (pts: Pt[], seed: number, amt = 1.2): Pt[] => {
  const P = resample([...pts, pts[0]], 6);
  return P.map((p, i) => [p[0] + noise(seed, i / 3) * amt, p[1] + noise(seed + 9, i / 3) * amt] as Pt);
};
export const polyD = (pts: Pt[]) => (pts.length ? `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z` : "");

// ------------------------------------------------------------------ primitives
export const Ink: React.FC<{ pts: Pt[]; o?: StrokeOpts; color?: string; opacity?: number }> = ({ pts, o, color = INK, opacity }) => <path d={strokeD(pts, o)} fill={color} opacity={opacity} />;

/** Paper texture + wash filter definitions, once per frame. */
export const InkDefs: React.FC = () => (
  <defs>
    <filter id="wash" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.15" result="ga" />
      <feComposite in="d" in2="ga" operator="in" />
    </filter>
    <filter id="paperGrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="2" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.34  0 0 0 0 0.30  0 0 0 0.09 0" />
    </filter>
    <filter id="paperFibre" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed="9" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.48  0 0 0 0 0.42  0 0 0 0.05 0" />
    </filter>
  </defs>
);
export const Paper: React.FC<{ W: number; H: number }> = ({ W, H }) => (
  <>
    <rect width={W} height={H} fill={PAPER} />
    <rect width={W} height={H} filter="url(#paperFibre)" />
  </>
);
export const Grain: React.FC<{ W: number; H: number }> = ({ W, H }) => <rect width={W} height={H} filter="url(#paperGrain)" style={{ mixBlendMode: "multiply" }} />;

/** Line boil: which of three drawings of every line is shown (switches every `hold` frames, in a fixed order). */
export const boilOf = (frame: number, hold = 4) => [0, 1, 2, 1][Math.floor(frame / hold) % 4];
