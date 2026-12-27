/**
 * VehicleRoute + TrafficController: deterministic traffic simulation.
 *
 * Vehicles follow filleted lane paths with an intelligent-driver car-following model. They stop at the junction's
 * stop lines on amber and red, yield to anyone on a crossing in their path (the zebra and both signalised crossings),
 * keep their distance from whatever is ahead on their path (including vehicles merging from bays), and the bus and
 * delivery van stop at fixed loop times. Spawns repeat every 60 s; the simulation is warmed up for two loops and the
 * third is recorded, so the recorded loop is periodic (checked by `seamError`).
 */
import { CROSS, CROSS2, LOOP, mod, type P2 } from "./core";
import { CAST, sampleMember } from "./cast";
import { BUS } from "./cast";
import { phase } from "./signals";
import { CROSS3 } from "./world";

export type VKind = "car" | "hatch" | "taxi" | "van" | "bus" | "bike" | "suv";
export type VType = { kind: VKind; L: number; W: number; H: number; v0: number; a: number; b: number; r: number };
export const VT: Record<VKind, VType> = {
  car: { kind: "car", L: 4.5, W: 1.8, H: 1.45, v0: 11, a: 1.7, b: 2.4, r: 0.32 },
  hatch: { kind: "hatch", L: 3.9, W: 1.75, H: 1.5, v0: 10.5, a: 1.8, b: 2.4, r: 0.3 },
  suv: { kind: "suv", L: 4.7, W: 1.9, H: 1.7, v0: 10.5, a: 1.5, b: 2.3, r: 0.36 },
  taxi: { kind: "taxi", L: 4.6, W: 1.8, H: 1.5, v0: 11.5, a: 1.8, b: 2.5, r: 0.32 },
  van: { kind: "van", L: 5.3, W: 2.0, H: 2.4, v0: 9.5, a: 1.3, b: 2.1, r: 0.35 },
  bus: { kind: "bus", L: 12, W: 2.55, H: 3.1, v0: 9.5, a: 1.0, b: 1.8, r: 0.5 },
  bike: { kind: "bike", L: 1.8, W: 0.6, H: 1.1, v0: 5.2, a: 1.0, b: 2.0, r: 0.34 },
};

// ----------------------------------------------------------------------------- paths
export type Path = { x: Float32Array; z: Float32Array; h: Float32Array; len: number; step: number };
const STEP = 0.25;
/** Polyline with filleted corners, resampled every 0.25 m. Heading h: direction (sin h, cos h). */
export const makePath = (poly: P2[], radius = 5): Path => {
  const out: P2[] = [poly[0]];
  for (let i = 1; i < poly.length - 1; i++) {
    const a = poly[i - 1], b = poly[i], c = poly[i + 1];
    const d1 = [b[0] - a[0], b[1] - a[1]], d2 = [c[0] - b[0], c[1] - b[1]];
    const l1 = Math.hypot(d1[0], d1[1]), l2 = Math.hypot(d2[0], d2[1]);
    const u1 = [d1[0] / l1, d1[1] / l1], u2 = [d2[0] / l2, d2[1] / l2];
    const turn = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    if (turn < 1e-3) { out.push(b); continue; }
    const tl = Math.min(radius * Math.tan(turn / 2), l1 * 0.48, l2 * 0.48);
    const p0: P2 = [b[0] - u1[0] * tl, b[1] - u1[1] * tl], p1: P2 = [b[0] + u2[0] * tl, b[1] + u2[1] * tl];
    // quadratic Bezier through the corner approximates the fillet closely
    for (let k = 0; k <= 16; k++) { const t = k / 16; out.push([(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * b[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * b[1] + t * t * p1[1]]); }
  }
  out.push(poly[poly.length - 1]);
  // resample by arc length
  const cum = [0];
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const len = cum[cum.length - 1];
  const n = Math.ceil(len / STEP) + 1;
  const x = new Float32Array(n), z = new Float32Array(n), h = new Float32Array(n);
  let j = 0;
  for (let k = 0; k < n; k++) {
    const s = Math.min(len, k * STEP);
    while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const seg = cum[j + 1] - cum[j] || 1e-6, u = (s - cum[j]) / seg;
    x[k] = out[j][0] + (out[j + 1][0] - out[j][0]) * u; z[k] = out[j][1] + (out[j + 1][1] - out[j][1]) * u;
  }
  for (let k = 0; k < n; k++) { const a = Math.max(0, k - 2), b = Math.min(n - 1, k + 2); h[k] = Math.atan2(x[b] - x[a], z[b] - z[a]); }
  return { x, z, h, len, step: STEP };
};
export const pathAt = (p: Path, s: number) => {
  const n = p.x.length;
  if (s <= 0) return { x: p.x[0] + Math.sin(p.h[0]) * s, z: p.z[0] + Math.cos(p.h[0]) * s, h: p.h[0] };
  if (s >= p.len) { const e = s - p.len; return { x: p.x[n - 1] + Math.sin(p.h[n - 1]) * e, z: p.z[n - 1] + Math.cos(p.h[n - 1]) * e, h: p.h[n - 1] }; }
  const f = s / p.step, k = Math.floor(f), u = f - k, k1 = Math.min(n - 1, k + 1);
  let dh = p.h[k1] - p.h[k]; if (dh > Math.PI) dh -= 2 * Math.PI; if (dh < -Math.PI) dh += 2 * Math.PI;
  return { x: p.x[k] + (p.x[k1] - p.x[k]) * u, z: p.z[k] + (p.z[k1] - p.z[k]) * u, h: p.h[k] + dh * u };
};

const L1 = 1.75, BK = 3.35, FARZ = -45;
const E1 = CROSS - 1.75, W1 = CROSS + 1.75, E2 = CROSS2 - 1.75, E3 = CROSS3 - 1.75;
export const ROUTES: Record<string, Path> = {
  away: makePath([[L1, FARZ], [L1, E3], [60, E3]], 6),
  awayR1: makePath([[L1, FARZ], [L1, E1], [60, E1]], 5),
  awayR2: makePath([[L1, FARZ], [L1, E2], [60, E2]], 6),
  toward2: makePath([[-60, E2], [-L1, E2], [-L1, FARZ - 20]], 6),
  toward3: makePath([[-60, E3], [-L1, E3], [-L1, FARZ - 20]], 6),
  crossE: makePath([[-70, E1], [70, E1]]),
  crossW: makePath([[70, W1], [-70, W1]]),
  crossER: makePath([[-70, E1], [-L1, E1], [-L1, FARZ - 20]], 5),
  crossWR: makePath([[70, W1], [L1, W1], [L1, E3], [60, E3]], 5),
  bikeA: makePath([[BK, FARZ], [BK, E2 - 1], [60, E2 - 1]], 4),
  bikeT: makePath([[-60, E2 - 1], [-BK, E2 - 1], [-BK, FARZ - 20]], 4),
  bus: makePath([[-60, E2], [-L1, E2], [-L1, BUS.z + 15], [-5.0, BUS.z + 7], [-5.0, BUS.z - 6], [-L1, BUS.z - 15], [-L1, FARZ - 25]], 6),
  van: makePath([[L1, FARZ], [L1, 7], [5.0, 13.5], [5.0, 22.5], [L1, 30], [L1, E2], [60, E2]], 6),
};
/** Arc length on a path nearest a target point (used for stop positions). */
const sNear = (p: Path, x: number, z: number, from = 0) => { let best = 0, bd = 1e9; for (let k = Math.floor(from / p.step); k < p.x.length; k++) { const d = Math.hypot(p.x[k] - x, p.z[k] - z); if (d < bd) { bd = d; best = k * p.step; } } return best; };

export const VAN_STOP = { z: 18.6, arrive: 18.0, depart: 37.0 };
type Stop = { s: number; depart: number };
type Spawn = { id: number; route: string; kind: VKind; t: number; stop?: Stop; seed: number; prio: number };
const SPAWNS: Spawn[] = [];
let sid = 0;
const sp = (route: string, kind: VKind, ts: number[], prio = 2) => { for (const t of ts) SPAWNS.push({ id: sid++, route, kind, t, seed: sid * 7 + 3, prio }); };
sp("away", "car", [1, 27]); sp("away", "taxi", [9]); sp("away", "hatch", [33]); sp("away", "suv", [19]);
sp("awayR1", "car", [15]); sp("awayR1", "hatch", [40]);
sp("awayR2", "suv", [5]);
sp("toward2", "car", [3, 31]); sp("toward2", "hatch", [18]); sp("toward2", "taxi", [44]);
sp("toward3", "suv", [8]); sp("toward3", "car", [25, 52]); sp("toward3", "van", [38]);
sp("crossE", "car", [19, 49]); sp("crossE", "hatch", [23.5]);
sp("crossW", "car", [20.5]); sp("crossW", "suv", [26]); sp("crossW", "hatch", [48]);
sp("crossER", "hatch", [21.5], 1); sp("crossWR", "car", [24.5], 1);
sp("bikeA", "bike", [25, 30.5, 45, 6]); sp("bikeT", "bike", [21, 27.5, 57]);
SPAWNS.push({ id: sid++, route: "bus", kind: "bus", t: 35.0, seed: 99, prio: 3, stop: { s: sNear(ROUTES.bus, -5.0, BUS.z, 150), depart: BUS.depart } });
SPAWNS.push({ id: sid++, route: "van", kind: "van", t: 56.0, seed: 77, prio: 1, stop: { s: sNear(ROUTES.van, 5.0, VAN_STOP.z, 30), depart: VAN_STOP.depart } });

// ----------------------------------------------------------------------------- stop lines and crossings per path
type Line = { s: number; sig: "av" | "cr" };
const crossesAt = (p: Path, test: (x: number, z: number) => boolean): number[] => { const r: number[] = []; for (let k = 1; k < p.x.length; k++) if (!test(p.x[k - 1], p.z[k - 1]) && test(p.x[k], p.z[k])) r.push(k * p.step); return r; };
const LINES: Record<string, Line[]> = {};
const RECTS = [
  { x0: -6.6, x1: 6.6, z0: 12.2, z1: 15.6 },
  { x0: -6.6, x1: 6.6, z0: CROSS - 7.6, z1: CROSS - 4.8 },
  { x0: -6.6, x1: 6.6, z0: CROSS + 4.8, z1: CROSS + 7.6 },
  { x0: 7.2, x1: 10.0, z0: CROSS - 4, z1: CROSS + 4 },
  { x0: -10.0, x1: -7.2, z0: CROSS - 4, z1: CROSS + 4 },
];
const ENTRY: Record<string, { s: number; r: number }[]> = {};
for (const [k, p] of Object.entries(ROUTES)) {
  const ls: Line[] = [];
  for (const s of crossesAt(p, (x, z) => z > CROSS - 8.8 && Math.abs(x) < 6.5)) if (Math.cos(pathAt(p, s).h) > 0.7) ls.push({ s, sig: "av" });
  for (const s of crossesAt(p, (x, z) => z < CROSS + 8.8 && Math.abs(x) < 6.5 && z > CROSS - 20)) if (Math.cos(pathAt(p, s).h) < -0.7) ls.push({ s, sig: "av" });
  for (const s of crossesAt(p, (x, z) => x > -11.2 && Math.abs(z - CROSS) < 4)) if (Math.sin(pathAt(p, s).h) > 0.7) ls.push({ s, sig: "cr" });
  for (const s of crossesAt(p, (x, z) => x < 11.2 && Math.abs(z - CROSS) < 4)) if (Math.sin(pathAt(p, s).h) < -0.7) ls.push({ s, sig: "cr" });
  LINES[k] = ls;
  ENTRY[k] = [];
  RECTS.forEach((R, ri) => { for (const s of crossesAt(p, (x, z) => x > R.x0 - 0.6 && x < R.x1 + 0.6 && z > R.z0 - 0.6 && z < R.z1 + 0.6)) ENTRY[k].push({ s, r: ri }); });
}

// pedestrians who are actually on the street (route samples)
const PED = CAST.filter((m) => !m.y);
const pedsAt = (T: number) => {
  const t = mod(T, LOOP);
  const out: { x: number; z: number; vx: number; vz: number }[] = [];
  for (const m of PED) {
    const a = sampleMember(m, t);
    if (a.kind === "hidden" || a.kind === "sit") continue;
    const b = sampleMember(m, t + 0.2);
    out.push({ x: a.x, z: a.z, vx: (b.x - a.x) / 0.2, vz: (b.z - a.z) / 0.2 });
  }
  return out;
};

// ----------------------------------------------------------------------------- simulation
export type VState = { id: number; route: string; kind: VKind; s: number; v: number; acc: number; seed: number; x: number; z: number; h: number; stopped: boolean; brake: boolean; doorsOpen?: boolean; signal?: number };
const DT = 1 / 30;
const FR = LOOP * 30;
export const TRAFFIC: VState[][] = Array.from({ length: FR }, () => []);
let SEAM = 0;
(() => {
  type V = { sp: Spawn; s: number; v: number; acc: number; T0: number; dep?: number; done: boolean };
  const act: V[] = [];
  const pending: { sp: Spawn; T: number }[] = [];
  for (let L = 0; L < 6; L++) for (const s of SPAWNS) pending.push({ sp: s, T: s.t + L * LOOP });
  pending.sort((a, b) => a.T - b.T);
  const snap = (T: number) => act.map((v) => ({ id: v.sp.id, s: v.s }));
  let at120: { id: number; s: number }[] = [];
  const total = 5 * LOOP;
  for (let f = 0; f <= total * 30; f++) {
    const T = f * DT;
    // spawn
    while (pending.length && pending[0].T <= T) {
      const q = pending[0];
      const p = ROUTES[q.sp.route];
      const blocked = act.some((v) => { const a = pathAt(ROUTES[v.sp.route], v.s); return Math.hypot(a.x - p.x[0], a.z - p.z[0]) < VT[v.sp.kind].L / 2 + VT[q.sp.kind].L / 2 + 3; });
      if (blocked) { q.T += DT; pending.sort((a, b) => a.T - b.T); break; }
      pending.shift();
      const dep = q.sp.stop ? T + mod(q.sp.stop.depart - mod(T, LOOP), LOOP) : undefined;
      act.push({ sp: q.sp, s: 0, v: VT[q.sp.kind].v0 * 0.9, acc: 0, T0: T, dep, done: false });
    }
    const ph = phase(T);
    const peds = pedsAt(T);
    const pos = act.map((v) => pathAt(ROUTES[v.sp.route], v.s));
    // detect what each vehicle sees ahead on its path
    const seen: { gap: number; vlead: number; who: number }[] = act.map(() => ({ gap: 1e9, vlead: 0, who: -1 }));
    act.forEach((v, i) => {
      const t = VT[v.sp.kind], p = ROUTES[v.sp.route];
      const look = Math.max(18, v.v * 4.5);
      for (let d = 1; d < look; d += 0.75) {
        const q = pathAt(p, v.s + d);
        let hit = -1;
        for (let j = 0; j < act.length; j++) {
          if (j === i) continue;
          const o = act[j], ot = VT[o.sp.kind], op = pos[j];
          const dx = q.x - op.x, dz = q.z - op.z;
          const along = dx * Math.sin(op.h) + dz * Math.cos(op.h), lat = dx * Math.cos(op.h) - dz * Math.sin(op.h);
          if (Math.abs(along) < ot.L / 2 + 0.4 && Math.abs(lat) < ot.W / 2 + t.W / 2 - 0.25) { hit = j; break; }
        }
        if (hit >= 0) { seen[i] = { gap: d - t.L / 2 - 0.4, vlead: act[hit].v, who: hit }; break; }
      }
    });
    // mutual detection: the lower-priority (or later) vehicle yields; the other ignores it
    act.forEach((v, i) => { const j = seen[i].who; if (j >= 0 && seen[j].who === i) { const a = act[i].sp, b = act[j].sp; const iWins = a.prio > b.prio || (a.prio === b.prio && act[i].T0 < act[j].T0); if (iWins) seen[i] = { gap: 1e9, vlead: 0, who: -1 }; } });
    act.forEach((v, i) => {
      const t = VT[v.sp.kind], p = ROUTES[v.sp.route];
      let gap = seen[i].gap, vl = seen[i].vlead;
      const obstacle = (sStop: number) => { const g = sStop - v.s - t.L / 2; if (g > -0.5 && g < gap) { gap = Math.max(0.05, g); vl = 0; } };
      // signals
      for (const l of LINES[v.sp.route]) {
        const g = l.s - v.s - t.L / 2;
        if (g < -0.3 || g > 70) continue;
        const lamp = l.sig === "av" ? ph.av : ph.cr;
        if (lamp === "g") continue;
        const need = (v.v * v.v) / (2 * 3.0);
        if (lamp === "y" && need > g + 0.5) continue;
        obstacle(l.s - 0.3);
      }
      // pedestrians on crossings ahead
      for (const e of ENTRY[v.sp.route]) {
        const g = e.s - v.s - t.L / 2;
        if (g < -1.5 || g > 26) continue;
        const R = RECTS[e.r];
        for (let k = 0; k < 14; k++) {
          const q = pathAt(p, e.s + k * 0.6);
          for (const pd of peds) {
            const inR = pd.x > R.x0 - 0.4 && pd.x < R.x1 + 0.4 && pd.z > R.z0 - 0.4 && pd.z < R.z1 + 0.4;
            const soon = { x: pd.x + pd.vx * 2.2, z: pd.z + pd.vz * 2.2 };
            const inSoon = soon.x > R.x0 && soon.x < R.x1 && soon.z > R.z0 && soon.z < R.z1;
            if (!inR && !inSoon) continue;
            const dd = Math.min(Math.hypot(pd.x - q.x, pd.z - q.z), Math.hypot(soon.x - q.x, soon.z - q.z));
            if (dd < t.W / 2 + 1.6) { obstacle(e.s - 1.0); k = 99; break; }
          }
        }
      }
      // scheduled stop (bus stop, delivery bay)
      if (v.sp.stop && v.dep !== undefined && T < v.dep) obstacle(v.sp.stop.s + t.L / 2 + 1.9);
      // IDM
      const s0 = 2.0, Th = 1.2;
      const dv = v.v - vl;
      const sStar = s0 + Math.max(0, v.v * Th + (v.v * dv) / (2 * Math.sqrt(t.a * t.b)));
      // slow for tight curves
      const hA = pathAt(p, v.s + 6).h, hB = pathAt(p, v.s).h;
      let dh = Math.abs(hA - hB); if (dh > Math.PI) dh = 2 * Math.PI - dh;
      const vCurve = dh > 0.15 ? Math.max(3.2, t.v0 * (1 - dh * 0.7)) : t.v0;
      const vmax = Math.min(t.v0, vCurve);
      let acc = t.a * (1 - Math.pow(v.v / vmax, 4) - Math.pow(sStar / Math.max(0.1, gap), 2));
      acc = Math.max(-7, Math.min(t.a, acc));
      v.acc = acc;
    });
    act.forEach((v) => { v.v = Math.max(0, v.v + v.acc * DT); v.s += v.v * DT; if (v.s > ROUTES[v.sp.route].len + 5) v.done = true; });
    for (let i = act.length - 1; i >= 0; i--) if (act[i].done) act.splice(i, 1);
    if (Math.abs(T - 4 * LOOP) < DT / 2) at120 = snap(T);
    if (T >= 4 * LOOP - 1e-6 && T < total - 1e-6) {
      const fi = Math.round((T - 4 * LOOP) * 30);
      if (fi >= 0 && fi < FR) TRAFFIC[fi] = act.map((v) => {
        const q = pathAt(ROUTES[v.sp.route], v.s);
        const stopped = v.v < 0.05;
        const tt = mod(T, LOOP);
        // indicate before turning (heading change ahead)
        const hA = pathAt(ROUTES[v.sp.route], v.s + 22).h; let dh = hA - q.h; if (dh > Math.PI) dh -= 2 * Math.PI; if (dh < -Math.PI) dh += 2 * Math.PI;
        return { id: v.sp.id, route: v.sp.route, kind: v.sp.kind, s: v.s, v: v.v, acc: v.acc, seed: v.sp.seed, x: q.x, z: q.z, h: q.h, stopped, brake: v.acc < -0.6 || stopped,
          doorsOpen: v.sp.kind === "bus" ? stopped && tt > BUS.open && tt < BUS.close : v.sp.kind === "van" ? stopped && tt > 20.8 && tt < 36.2 : false,
          signal: Math.abs(dh) > 0.6 ? Math.sign(dh) : v.sp.stop && Math.abs(v.s - v.sp.stop.s) < 35 && !(stopped && tt < (v.sp.route === "bus" ? BUS.depart - 2 : VAN_STOP.depart - 2) && tt > (v.sp.route === "bus" ? BUS.arrive + 1 : VAN_STOP.arrive + 1)) ? (v.sp.route === "bus" ? -1 : 1) : 0 };
      });
    }
    if (Math.abs(T - total) < DT / 2) {
      const now = snap(T);
      const key = (L: { id: number; s: number }[]) => { const m = new Map<number, number[]>(); for (const q of L) { const a = m.get(q.id) ?? []; a.push(q.s); m.set(q.id, a.sort((x, y) => x - y)); } return m; };
      const A = key(at120), B = key(now);
      for (const [id, a] of A) { const b = B.get(id); if (!b || b.length !== a.length) { SEAM = Math.max(SEAM, 999); continue; } a.forEach((x, i) => { SEAM = Math.max(SEAM, Math.abs(x - b[i])); }); }
      for (const id of B.keys()) if (!A.has(id)) SEAM = Math.max(SEAM, 999);
    }
  }
})();
export const seamError = () => SEAM;
export const trafficAt = (t: number) => TRAFFIC[Math.max(0, Math.min(FR - 1, Math.round(mod(t, LOOP) * 30) % FR))];
export const SPAWN_LIST = SPAWNS;
