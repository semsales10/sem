/** Shared deterministic helpers. Everything in the city is a pure function of time t ∈ [0, LOOP). */
export const LOOP = 60; // seconds of underlying choreography; every periodic motion divides it, so there is no visible reset
export const W = 1920, H = 1080;
export const SVGNS = "http://www.w3.org/2000/svg";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const mod = (x: number, m: number) => ((x % m) + m) % m;
/** 0..1 window: rises over `fade` after a, falls over `fade` before b (wrap-aware on the loop). */
export const windowed = (t: number, a: number, b: number, fade = 0.3) => {
  const d = mod(t - a, LOOP), len = mod(b - a, LOOP);
  if (d > len) return 0;
  return Math.min(smooth(d / fade), smooth((len - d) / fade));
};
/** Seeded PRNG (mulberry32) for deterministic variation. */
export const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const wave = (t: number, period: number, phase = 0) => Math.sin(((t / period) + phase) * Math.PI * 2);

export const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element): SVGElementTagNameMap[K] => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
};
/** Write an attribute only when it changes (avoids layout churn). */
export const setA = (e: Element, k: string, v: string) => { if ((e as any)["__" + k] !== v) { (e as any)["__" + k] = v; e.setAttribute(k, v); } };
export const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

/** Colour helpers. */
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) * k, 0, 255), g = clamp(((n >> 8) & 255) * k, 0, 255), b = clamp((n & 255) * k, 0, 255);
  return "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
};
export const mix = (a: string, b: string, t: number) => {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const c = (s: number) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, t));
  return "#" + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
};

export const C = {
  porcelain: "#F8F7FB", lavSoft: "#E9E3F6", lav: "#9179CB", lavDeep: "#6F58AE", charcoal: "#292436", slate: "#817B8C",
  cream: "#F3EBDD", terracotta: "#C98B6B", sage: "#A9BBA0", sageDeep: "#7E9877", navy: "#46506B", paleBlue: "#CFDDEA",
  stone: "#DDD6CA", tan: "#CDB38F", glass: "#D7E2EC", glassDeep: "#AFC1D2", road: "#C9C6CC", roadDark: "#B9B5BD", white: "#FFFFFF",
  warm: "#F6E7CF", interior: "#EFE3D2",
};

/** Polyline sampling for signals and routes. */
export type Pt = [number, number];
export const polyLength = (pts: Pt[]) => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };
export const polyAt = (pts: Pt[], u: number): Pt => {
  const total = polyLength(pts); let d = clamp(u) * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg || i === pts.length - 1) { const k = seg ? d / seg : 0; return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }
    d -= seg;
  }
  return pts[pts.length - 1];
};
export const polyD = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join(" ");
