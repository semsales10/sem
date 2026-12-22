import type { Cam } from "../engine/project";
import { clamp01, smooth, type V3 } from "../engine/math";

/** Everything in the hero repeats with this period (seconds). */
export const LOOP = 60;
export const FPS = 30;
export const FRAMES = LOOP * FPS;
const TAU = Math.PI * 2;
export const mod = (x: number, m: number) => ((x % m) + m) % m;
/** 0→1 eased between a and b. */
export const win = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)));
/** Rise at a..a+fi, fall at b-fo..b. */
export const span = (t: number, a: number, b: number, fi = 0.4, fo = 0.4) => Math.min(win(t, a, a + fi), 1 - win(t, b - fo, b));
/** A sine with an integer number of cycles per loop, so it is exactly periodic. */
export const psin = (t: number, cycles: number, ph = 0) => Math.sin((t / LOOP) * cycles * TAU + ph);
export const lerpAngle = (a: number, b: number, k: number) => {
  let d = mod(b - a + Math.PI, TAU) - Math.PI;
  return a + d * k;
};

// ----------------------------------------------------------------------------- closed periodic camera spline
export type CamKey = { t: number; pos: V3; look: V3; fov: number };
/** Cubic Hermite through keys with Catmull-Rom tangents over non-uniform time; closed so t=LOOP equals t=0 in position and velocity. */
export const loopCam = (keys: CamKey[], t: number): Cam => {
  const n = keys.length;
  const tt = mod(t, LOOP);
  let i = n - 1;
  for (let k = 0; k < n; k++) if (keys[k].t <= tt) i = k;
  const at = (k: number) => {
    const kk = mod(k, n);
    const lap = Math.floor(k / n);
    return { ...keys[kk], t: keys[kk].t + lap * LOOP };
  };
  const p0 = at(i - 1);
  const p1 = at(i);
  const p2 = at(i + 1);
  const p3 = at(i + 2);
  const h = p2.t - p1.t;
  const u = (tt - p1.t) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  const f = (a: number, b: number, c: number, d: number) => {
    const m1 = ((c - a) / (p2.t - p0.t)) * h;
    const m2 = ((d - b) / (p3.t - p1.t)) * h;
    return h00 * b + h10 * m1 + h01 * c + h11 * m2;
  };
  const v = (g: (k: CamKey) => V3): V3 => [0, 1, 2].map((j) => f(g(p0)[j], g(p1)[j], g(p2)[j], g(p3)[j])) as V3;
  return { pos: v((k) => k.pos), look: v((k) => k.look), fov: f(p0.fov, p1.fov, p2.fov, p3.fov) };
};

// ----------------------------------------------------------------------------- walkers
const segs = (path: V3[], closed: boolean) => {
  const pts = closed ? [...path, path[0]] : path;
  const out = pts.slice(1).map((b, i) => ({ a: pts[i], b, len: Math.hypot(b[0] - pts[i][0], b[2] - pts[i][2]) }));
  return { out, total: out.reduce((s, x) => s + x.len, 0) };
};
const along = (S: ReturnType<typeof segs>, d: number) => {
  let r = d;
  for (const s of S.out) {
    if (r <= s.len || s === S.out[S.out.length - 1]) {
      const u = s.len > 0 ? Math.min(1, r / s.len) : 1;
      return { pos: [s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, s.a[2] + (s.b[2] - s.a[2]) * u] as V3, heading: Math.atan2(s.b[0] - s.a[0], s.b[2] - s.a[2]) };
    }
    r -= s.len;
  }
  return { pos: S.out[0].a, heading: 0 };
};
/**
 * Walk a closed path `laps` times per loop. The stride is adjusted so a lap holds a whole number of gait cycles,
 * which keeps the feet planted and the gait exactly periodic.
 */
export const loopWalk = (path: V3[], laps: number, t: number, offset = 0, stride = 1.42) => {
  const S = segs(path, true);
  const d = mod((t / LOOP) * laps + offset, 1) * S.total;
  const cycles = Math.max(1, Math.round(S.total / stride));
  const r = along(S, d);
  // smooth heading at corners
  const a = along(S, mod(d - 0.5, S.total)).heading;
  const b = along(S, mod(d + 0.5, S.total)).heading;
  return { pos: r.pos, heading: lerpAngle(a, b, 0.5), phase: (d / S.total) * cycles * TAU, speed: (S.total * laps) / LOOP };
};
/** Straight wrapping line (both ends inside the gateway arcades). */
export const lineWalk = (from: V3, to: V3, laps: number, t: number, offset = 0, stride = 1.42) => {
  const len = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const u = mod((t / LOOP) * laps + offset, 1);
  const cycles = Math.max(1, Math.round(len / stride));
  return { pos: [from[0] + (to[0] - from[0]) * u, from[1], from[2] + (to[2] - from[2]) * u] as V3, heading: Math.atan2(to[0] - from[0], to[2] - from[2]), phase: u * cycles * TAU, dist: u * len, speed: (len * laps) / LOOP };
};

/** A choreographed route: keys at times; moves at constant speed between keys, eased at stops. Feet stay planted (phase from distance). */
export type RouteKey = { t: number; p: V3; h?: number };
export const route = (keys: RouteKey[], t: number, stride = 1.42) => {
  const tt = mod(t, LOOP);
  const posAt = (x: number): V3 => {
    if (x <= keys[0].t) return keys[0].p;
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (x <= b.t) {
        const u = (x - a.t) / Math.max(1e-6, b.t - a.t);
        const same = (x: RouteKey, y: RouteKey) => x.p[0] === y.p[0] && x.p[2] === y.p[2];
        const stopA = i === 0 || same(keys[i - 1], a);
        const stopB = i + 1 === keys.length - 1 || same(keys[i + 2], b);
        const r = 0.3;
        const c = 1 - r / 2;
        const fin = (x: number) => (x < r ? (x * x) / (2 * r * c) : (x - r / 2) / c);
        const w = stopA && stopB ? smooth(u) : stopA ? fin(u) : stopB ? 1 - fin(1 - u) : u;
        return [a.p[0] + (b.p[0] - a.p[0]) * w, a.p[1] + (b.p[1] - a.p[1]) * w, a.p[2] + (b.p[2] - a.p[2]) * w];
      }
    }
    return keys[keys.length - 1].p;
  };
  // cumulative distance by sampling (deterministic)
  const distAt = (x: number) => {
    let d = 0;
    let prev = posAt(keys[0].t);
    const steps = Math.ceil((x - keys[0].t) / 0.05);
    for (let i = 1; i <= steps; i++) {
      const q = posAt(Math.min(x, keys[0].t + i * 0.05));
      d += Math.hypot(q[0] - prev[0], q[2] - prev[2]);
      prev = q;
    }
    return d;
  };
  const pos = posAt(tt);
  const p0 = posAt(tt - 0.2);
  const p1 = posAt(tt + 0.2);
  const speed = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) / 0.4;
  // heading: direction of travel when moving, else the key's stated heading
  let hold = keys[0].h ?? 0;
  for (const k of keys) if (k.t <= tt && k.h !== undefined) hold = k.h;
  // turning on the spot between two stationary keys that both state a heading
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (tt >= a.t && tt < b.t && a.h !== undefined && b.h !== undefined && a.p[0] === b.p[0] && a.p[2] === b.p[2]) hold = lerpAngle(a.h, b.h, smooth((tt - a.t) / (b.t - a.t)));
  }
  const move = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
  const mv = clamp01(speed / 0.5);
  const heading = speed > 0.02 ? lerpAngle(hold, move, mv) : hold;
  const dist = distAt(tt);
  return { pos, heading, speed, moving: mv, dist, phase: (dist / stride) * TAU };
};
