/**
 * PedestrianController core: declarative routes compiled into periodic timelines.
 * Walks use a trapezoid speed profile (acceleration and deceleration), headings turn smoothly, crossings wait
 * for each intersection's walk phase, scheduled crossings and boardings wait for an absolute loop time.
 * Sampling is a pure function of time, so every character loops with no reset.
 */
import { clamp01, LOOP, mod } from "./core";
import { nextWalk, walkWindow } from "./signals";

export type P2 = [number, number];
export type Act = "idle" | "phone" | "talk" | "wait" | "read" | "sip" | "reach" | "pay" | "watch" | "water" | "scan" | "serve" | "look" | "type" | "receive" | "handover" | "lead" | "led" | "wave" | "eat" | "stock" | "door";
export type Hold = "none" | "cup" | "bag" | "shopbag" | "box" | "phone" | "tray" | "can" | "basket" | "umbrella";
export type Step =
  | { walk: P2 | P2[]; speed?: number }
  | { cross: P2; dir: "x" | "z"; speed?: number }              // wait for the junction's walk phase
  | { until: number; act?: Act; face?: number }              // stand until absolute loop time
  | { wait: number; act?: Act; face?: number; seed?: number }
  | { sit: number; act?: Act; face: number; seat?: number; still?: boolean }
  | { sitUntil: number; act?: Act; face: number; seat?: number }
  | { reach: number; act?: Act; face?: number; event?: string }
  | { hold: Hold }
  | { teleport: P2 }
  | { hide: number }
  | { door: string }
  | { mark: string };                                          // records an event at the current time (no duration)

type SegKind = "walk" | "stand" | "sit" | "reach" | "hidden";
export type Seg = { t0: number; t1: number; kind: SegKind; a: P2; b: P2; h0: number; h1: number; act: Act; hold: Hold; d0: number; speed: number; seat: number; seed: number; sitIn: boolean; sitOut: boolean };
export type Sample = { x: number; z: number; h: number; kind: SegKind; act: Act; hold: Hold; dist: number; v: number; vmax: number; k: number; local: number; seat: number; sitK: number; seed: number; tau: number; dur: number };
export type Compiled = { phase: number; segs: Seg[]; events: { id: string; t: number; x: number; z: number }[]; doors: { id: string; t: number }[]; length: number; anchors: { t: number; wait: number }[] };

const RAMP = 0.55;
export let STRICT = true;
export const setStrict = (v: boolean) => { STRICT = v; };
export const OVERLONG: number[] = [];
const trapDist = (tau: number, D: number, v: number) => {
  const r = Math.min(RAMP, D / 2);
  if (tau <= r) return (v * tau * tau) / (2 * r);
  if (tau >= D - r) { const left = D - tau; return v * (D - r) - (v * left * left) / (2 * r); }
  return (v * r) / 2 + v * (tau - r);
};
const walkDur = (len: number, v: number) => len / v + Math.min(RAMP, len / v);
const angleTo = (a: P2, b: P2) => Math.atan2(b[0] - a[0], b[1] - a[1]); // Figure heading: direction (sin h, cos h)
export const lerpAngle = (a: number, b: number, k: number) => a + (mod(b - a + Math.PI, 2 * Math.PI) - Math.PI) * k;

export type RouteOpts = { phase?: number; speed?: number; start: P2; startHidden?: boolean; endStand?: boolean; heading?: number; untilZero?: boolean; noThrow?: boolean };
export const compile = (steps: Step[], o: RouteOpts): Compiled => {
  const phase = o.phase ?? 0;
  const v0 = o.speed ?? 1.35;
  const segs: Seg[] = [];
  const events: Compiled["events"] = [];
  const doors: Compiled["doors"] = [];
  const anchors: Compiled["anchors"] = [];
  let t = 0, p: P2 = o.start, h = o.heading ?? 0, hold: Hold = "none", dist = 0, hidden = !!o.startHidden;
  const abs = () => mod(phase + t, LOOP);
  const push = (s: Partial<Seg> & { t1: number; kind: SegKind }) => {
    segs.push({ t0: t, a: p, b: p, h0: h, h1: h, act: "idle", hold, d0: dist, speed: 0, seat: 0, seed: 0, sitIn: false, sitOut: false, ...s } as Seg);
  };
  const stand = (dur: number, act: Act = "idle", face?: number, seed = 0) => {
    if (dur <= 0) return;
    const h1 = face ?? h;
    push({ t1: t + dur, kind: hidden ? "hidden" : "stand", act, h1, seed });
    t += dur; h = h1;
  };
  const walkTo = (b: P2, v: number) => {
    const len = Math.hypot(b[0] - p[0], b[1] - p[1]);
    if (len < 0.05) return;
    const D = walkDur(len, v);
    const h1 = angleTo(p, b);
    push({ t1: t + D, kind: hidden ? "hidden" : "walk", b, h1, speed: len / (D - Math.min(RAMP, D / 2)) });
    t += D; dist += len; p = b; h = h1;
  };
  for (const s of steps) {
    if ("walk" in s) { const pts = (Array.isArray(s.walk[0]) ? s.walk : [s.walk]) as P2[]; for (const q of pts) walkTo(q, s.speed ?? v0); }
    else if ("cross" in s) {
      const v = s.speed ?? v0, len = Math.hypot(s.cross[0] - p[0], s.cross[1] - p[1]), need = walkDur(len, v);
      const [w0, w1] = walkWindow(s.dir);
      const c = mod(abs(), 30);
      const ok = c >= w0 && c < w1 + 2.5 - need * 0.6;
      if (!ok) { const nt = nextWalk(abs(), s.dir) + 0.3; stand(nt - abs(), "wait", angleTo(p, s.cross)); }
      walkTo(s.cross, v);
    }
    else if ("until" in s) { const w = o.untilZero ? 0 : mod(s.until - abs(), LOOP); anchors.push({ t, wait: w }); stand(w, s.act ?? "wait", s.face); }
    else if ("wait" in s) stand(s.wait, s.act ?? "idle", s.face, s.seed ?? 0);
    else if ("sit" in s) {
      const h1 = s.face;
      push({ t1: t + s.sit, kind: hidden ? "hidden" : "sit", act: s.act ?? "idle", h1, h0: s.still ? h1 : h, seat: s.seat ?? 0.46, sitIn: !s.still, sitOut: !s.still });
      t += s.sit; h = h1;
    }
    else if ("sitUntil" in s) {
      const w = o.untilZero ? 0 : mod(s.sitUntil - abs(), LOOP);
      anchors.push({ t, wait: w });
      const h1 = s.face;
      push({ t1: t + w, kind: hidden ? "hidden" : "sit", act: s.act ?? "idle", h1, seat: s.seat ?? 0.46, sitIn: true, sitOut: true });
      t += w; h = h1;
    }
    else if ("reach" in s) {
      if (s.event) events.push({ id: s.event, t: mod(abs() + s.reach * 0.5, LOOP), x: p[0], z: p[1] });
      const h1 = s.face ?? h;
      push({ t1: t + s.reach, kind: hidden ? "hidden" : "reach", act: s.act ?? "reach", h1 });
      t += s.reach; h = h1;
    }
    else if ("hold" in s) hold = s.hold;
    else if ("teleport" in s) { p = s.teleport; }
    else if ("hide" in s) { hidden = true; if (s.hide > 0) { push({ t1: t + s.hide, kind: "hidden" }); t += s.hide; } }
    else if ("door" in s) { doors.push({ id: s.door, t: abs() }); hidden = false; }
    else if ("mark" in s) events.push({ id: s.mark, t: abs(), x: p[0], z: p[1] });
  }
  if (t > LOOP + 1e-6 && !o.noThrow) { if (STRICT) throw new Error(`route needs ${t.toFixed(1)} s (> ${LOOP})`); OVERLONG.push(t); }
  if (t < LOOP) push({ t1: LOOP, kind: o.endStand && !hidden ? "stand" : "hidden" });
  // a seated pose that spans the loop wrap must not stand up and sit down again at the seam
  for (;;) {
    const n = segs.length, l = segs[n - 1], pv = segs[n - 2];
    if (n > 1 && l.kind === "stand" && pv.kind === "sit" && l.t1 - l.t0 < 0.5 && Math.hypot(l.a[0] - pv.a[0], l.a[1] - pv.a[1]) < 1e-3) { pv.t1 = l.t1; segs.pop(); }
    else if (n > 1 && l.t1 - l.t0 < 0.01) { pv.t1 = l.t1; segs.pop(); }
    else break;
  }
  {
    const f = segs[0], e = segs[segs.length - 1];
    if (f !== e && f.kind === "sit" && e.kind === "sit" && Math.hypot(f.a[0] - e.a[0], f.a[1] - e.a[1]) < 1e-3) { f.sitIn = false; e.sitOut = false; }
    else if (f === e && f.kind === "sit") { f.sitIn = false; f.sitOut = false; }
  }
  return { phase, segs, events, doors, length: t, anchors };
};

export const sample = (c: Compiled, tAbs: number): Sample => {
  const local = mod(tAbs - c.phase, LOOP);
  let s = c.segs[c.segs.length - 1];
  for (const x of c.segs) if (local >= x.t0 && local < x.t1) { s = x; break; }
  const tau = local - s.t0, D = Math.max(1e-3, s.t1 - s.t0);
  let x = s.a[0], z = s.a[1], dist = s.d0, v = 0, k = 0, h = s.h1, sitK = 0;
  const turn = (dur: number) => lerpAngle(s.h0, s.h1, smoothK(tau / dur));
  if (s.kind === "walk") {
    const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    const d = Math.min(len, Math.max(0, trapDist(tau, D, s.speed)));
    const u = len ? d / len : 1;
    x = s.a[0] + (s.b[0] - s.a[0]) * u; z = s.a[1] + (s.b[1] - s.a[1]) * u; dist = s.d0 + d;
    const r = Math.min(RAMP, D / 2);
    v = s.speed * Math.min(1, tau / r, (D - tau) / r);
    h = turn(0.45);
  } else if (s.kind === "stand" || s.kind === "reach") {
    h = turn(0.7);
    k = s.kind === "reach" ? Math.sin(clamp01(tau / D) * Math.PI) : 0;
  } else if (s.kind === "sit") {
    h = turn(0.5);
    sitK = Math.min(s.sitIn ? smoothK(tau / 0.9) : 1, s.sitOut ? smoothK((D - tau) / 0.9) : 1);
  }
  return { x, z, h, kind: s.kind, act: s.act, hold: s.hold, dist, v, vmax: s.speed || 1.35, k, local, seat: s.seat, sitK, seed: s.seed, tau, dur: D };
};
const smoothK = (u: number) => { const q = clamp01(u); return q * q * (3 - 2 * q); };

/** Choose a route's phase so its first `until` anchor is reached `lead` seconds early (keeps sync without long idles). */
export const autoPhase = (steps: Step[], o: RouteOpts, lead = 0.8): Compiled => {
  const idx = steps.findIndex((s) => "until" in s || "sitUntil" in s);
  if (idx < 0) return compile(steps, o);
  const st = steps[idx] as { until?: number; sitUntil?: number };
  const target = (st.until ?? st.sitUntil) as number;
  const probe = compile(steps, { ...o, phase: 0, untilZero: true, noThrow: true });
  let phase = mod(target - probe.anchors[0].t - lead, LOOP);
  for (let k = 0; k < 10; k++) {
    const c = compile(steps, { ...o, phase, noThrow: true });
    const w = c.anchors[0].wait;
    if (w >= lead - 0.05 && w <= lead + 1.5) return compile(steps, { ...o, phase });
    phase = mod(phase + (w - lead), LOOP);
  }
  return compile(steps, { ...o, phase });
};
