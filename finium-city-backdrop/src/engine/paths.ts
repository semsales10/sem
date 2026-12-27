/**
 * PedestrianPath — compiles a declarative route into a periodic timeline (walks with acceleration and
 * deceleration, waits, crossings that respect the walk signal, sitting, reaching, entering and leaving buildings).
 * Sampling is a pure function of time, so every character loops seamlessly with no reset.
 */
import { walkSignal } from "./traffic";
import type { Hold } from "./rig";
import { clamp, LOOP, mod, type Pt } from "./util";

export type Step =
  | { walk: Pt; speed?: number }
  | { wait: number; pose?: "idle" | "phone" }
  | { cross: Pt; speed?: number }
  | { enter: string }
  | { exit: string; at: Pt }
  | { hide: number }
  | { sit: number; sip?: boolean }
  | { reach: number; event?: string }
  | { hold: Hold }
  | { face: 1 | -1 }
  | { teleport: Pt }
  | { board: number }; // absolute loop time at which the vehicle is ready to be boarded

type Seg = { t0: number; t1: number; kind: "walk" | "stand" | "sit" | "reach" | "in" | "out" | "hidden"; a: Pt; b: Pt; face: 1 | -1; hold: Hold; pose: "idle" | "phone"; sip?: boolean; d0: number; speed: number };
export type Sample = { x: number; y: number; face: 1 | -1; kind: Seg["kind"]; hold: Hold; pose: "idle" | "phone"; sip: boolean; dist: number; v: number; vmax: number; k: number; opacity: number; local: number };
export type Compiled = { period: number; phase: number; segs: Seg[]; events: { id: string; t: number; x: number; y: number }[]; doors: { id: string; t: number }[] };

const RAMP = 0.45;
/** Trapezoid speed profile: distance covered after τ seconds of a walk of duration D at cruise speed v. */
const trapDist = (tau: number, D: number, v: number) => {
  const r = Math.min(RAMP, D / 2);
  const vc = v; // cruise
  if (tau <= r) return (vc * tau * tau) / (2 * r);
  if (tau >= D - r) { const left = D - tau; return vc * (D - r) - (vc * left * left) / (2 * r); }
  return (vc * r) / 2 + vc * (tau - r);
};
const walkDuration = (len: number, v: number) => { const r = RAMP; return len / v + r; }; // ramps cost r seconds in total

export const compile = (steps: Step[], period: number, phase: number, start: Pt, speed0 = 70): Compiled => {
  const segs: Seg[] = []; const events: Compiled["events"] = []; const doors: Compiled["doors"] = [];
  let t = 0, p: Pt = start, face: 1 | -1 = 1, hold: Hold = "none", dist = 0, visible = true;
  const push = (s: Omit<Seg, "face" | "hold" | "d0"> & { face?: 1 | -1 }) => { segs.push({ face, hold, d0: dist, ...s } as Seg); };
  const walkTo = (b: Pt, v: number) => {
    const len = Math.hypot(b[0] - p[0], b[1] - p[1]);
    if (len < 0.5) return;
    if (Math.abs(b[0] - p[0]) > 2) face = b[0] > p[0] ? 1 : -1;
    const D = walkDuration(len, v);
    push({ t0: t, t1: t + D, kind: "walk", a: p, b, pose: "idle", speed: len / (D - Math.min(RAMP, D / 2)) });
    t += D; dist += len; p = b;
  };
  for (const s of steps) {
    if ("walk" in s) walkTo(s.walk, s.speed ?? speed0);
    else if ("wait" in s) { push({ t0: t, t1: t + s.wait, kind: "stand", a: p, b: p, pose: s.pose ?? "idle", speed: 0 }); t += s.wait; }
    else if ("cross" in s) {
      const len = Math.hypot(s.cross[0] - p[0], s.cross[1] - p[1]);
      const v = s.speed ?? speed0, need = walkDuration(len, v);
      let abs = mod(phase + t, LOOP), waitT = 0;
      for (let i = 0; i < 400 && !(walkSignal(abs) && walkSignal(abs + need * 0.6)); i++) { abs = mod(abs + 0.1, LOOP); waitT += 0.1; }
      if (waitT > 0) { push({ t0: t, t1: t + waitT, kind: "stand", a: p, b: p, pose: "idle", speed: 0 }); t += waitT; }
      walkTo(s.cross, v);
    }
    else if ("enter" in s) { doors.push({ id: s.enter, t: mod(phase + t, LOOP) }); push({ t0: t, t1: t + 0.6, kind: "out", a: p, b: [p[0], p[1] - 3], pose: "idle", speed: 0 }); t += 0.6; visible = false; }
    else if ("exit" in s) { p = s.at; doors.push({ id: s.exit, t: mod(phase + t, LOOP) }); push({ t0: t, t1: t + 0.6, kind: "in", a: [p[0], p[1] - 3], b: p, pose: "idle", speed: 0 }); t += 0.6; visible = true; }
    else if ("hide" in s) { push({ t0: t, t1: t + s.hide, kind: "hidden", a: p, b: p, pose: "idle", speed: 0 }); t += s.hide; }
    else if ("sit" in s) { push({ t0: t, t1: t + s.sit, kind: "sit", a: p, b: p, pose: "idle", sip: s.sip, speed: 0 }); t += s.sit; }
    else if ("reach" in s) { if (s.event) events.push({ id: s.event, t: mod(phase + t + s.reach * 0.55, LOOP), x: p[0], y: p[1] }); push({ t0: t, t1: t + s.reach, kind: "reach", a: p, b: p, pose: "idle", speed: 0 }); t += s.reach; }
    else if ("hold" in s) hold = s.hold;
    else if ("face" in s) face = s.face;
    else if ("teleport" in s) p = s.teleport;
    else if ("board" in s) {
      const waitT = mod(s.board - (phase + t), LOOP);
      push({ t0: t, t1: t + waitT, kind: "stand", a: p, b: p, pose: "phone", speed: 0 }); t += waitT;
      push({ t0: t, t1: t + 0.6, kind: "out", a: p, b: p, pose: "idle", speed: 0 }); t += 0.6; visible = false;
    }
  }
  if (t > period + 1e-6) throw new Error(`route needs ${t.toFixed(1)} s but its period is ${period} s`);
  // the remainder of the period is spent out of sight; routes start and end out of sight (offscreen or indoors)
  push({ t0: t, t1: period, kind: "hidden", a: p, b: p, pose: "idle", speed: 0 });
  void visible;
  return { period, phase, segs, events, doors };
};

export const sample = (c: Compiled, tAbs: number): Sample => {
  const local = mod(tAbs - c.phase, c.period);
  let s = c.segs[c.segs.length - 1];
  for (const x of c.segs) if (local >= x.t0 && local < x.t1) { s = x; break; }
  const tau = local - s.t0, D = Math.max(1e-3, s.t1 - s.t0);
  let x = s.a[0], y = s.a[1], dist = s.d0, v = 0, opacity = 1, k = 0;
  if (s.kind === "walk") {
    const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    const d = clamp(trapDist(tau, D, s.speed), 0, len);
    const u = len ? d / len : 1;
    x = s.a[0] + (s.b[0] - s.a[0]) * u; y = s.a[1] + (s.b[1] - s.a[1]) * u; dist = s.d0 + d;
    const r = Math.min(RAMP, D / 2);
    v = s.speed * Math.min(1, tau / r, (D - tau) / r);
  } else if (s.kind === "in" || s.kind === "out") {
    const u = clamp(tau / D);
    x = s.a[0] + (s.b[0] - s.a[0]) * u; y = s.a[1] + (s.b[1] - s.a[1]) * u;
    opacity = s.kind === "in" ? u : 1 - u;
  } else if (s.kind === "hidden") opacity = 0;
  else if (s.kind === "reach") k = Math.sin(clamp(tau / D) * Math.PI);
  return { x, y, face: s.face, kind: s.kind, hold: s.hold, pose: s.pose, sip: !!s.sip, dist, v, vmax: s.speed || 70, k, opacity, local };
};
