import { clamp01, smooth, track1, track3, type V3 } from "../engine/math";
import type { Cam } from "../engine/project";

export type CK = { t: number; pos: V3; look: V3; fov: number };
/** Keyframed camera. `ease` remaps shot time so the move starts and lands softly. */
export const camTrack = (keys: CK[], t: number, ease = false): Cam => {
  const t0 = keys[0].t;
  const t1 = keys[keys.length - 1].t;
  const tt = ease ? t0 + (t1 - t0) * smooth((t - t0) / (t1 - t0)) : t;
  return {
    pos: track3(keys.map((k) => ({ t: k.t, v: k.pos })), tt),
    look: track3(keys.map((k) => ({ t: k.t, v: k.look })), tt),
    fov: track1(keys.map((k) => ({ t: k.t, v: k.fov })), tt),
  };
};

/** Walk along a polyline at constant speed. Returns position, heading (faces +Z at 0), gait phase and progress. */
export const walker = (path: V3[], speed: number, t: number, stride = 1.42) => {
  const segs = path.slice(1).map((p, i) => {
    const a = path[i];
    return { a, b: p, len: Math.hypot(p[0] - a[0], p[2] - a[2]) };
  });
  const total = segs.reduce((s, x) => s + x.len, 0);
  let d = Math.max(0, Math.min(total, speed * t));
  const dist = d;
  for (const s of segs) {
    if (d <= s.len || s === segs[segs.length - 1]) {
      const u = s.len > 0 ? Math.min(1, d / s.len) : 1;
      const pos: V3 = [s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, s.a[2] + (s.b[2] - s.a[2]) * u];
      const heading = Math.atan2(s.b[0] - s.a[0], s.b[2] - s.a[2]);
      return { pos, heading, phase: (dist / stride) * Math.PI * 2, done: dist >= total - 1e-3, dist, total };
    }
    d -= s.len;
  }
  const last = path[path.length - 1];
  return { pos: last, heading: 0, phase: 0, done: true, dist, total };
};

/** 0→1 between a and b (seconds), clamped, eased. */
export const win = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)));
/** Fade in at a, hold, fade out at b. */
export const span = (t: number, a: number, b: number, fi = 0.35, fo = 0.35) => Math.min(win(t, a, a + fi), 1 - win(t, b - fo, b));
