/**
 * VehicleController + TrafficController + PublicTransportationSystem.
 *
 * Vehicles follow lane paths (straight runs and rounded right turns). A deterministic simulation runs once
 * per process for three 90 s loops: car-following in world space (so merging turners queue correctly),
 * stop lines that obey each intersection's signal (amber: stop only if it can stop comfortably),
 * right-turners yielding to scheduled pedestrians on the crosswalk, the bus dwelling at its stop and the
 * delivery van double-parking at the grocery. The third loop is recorded and played back, so traffic is
 * exactly periodic and the loop has no visible reset.
 */
import React, { useMemo } from "react";
import { cyl, rbox } from "../three/engine/geometry";
import { glassMat, glowMat, std, Box } from "../three/assets/props";
import { Bike } from "../three/things/env";
import { Figure, hipHeight } from "../three/figure/Figure";
import { sit } from "../three/figure/moves";
import type { Rig } from "../three/figure/rig";
import { C, FPS, FRAMES, LOOP, mod, ROAD_HALF, XN, ZE, type V3 } from "./core";
import { CYCLE, crossingBusy, crossingRect, phase, SIGNALS, type Lamp } from "./signals";
import { SHOPS, SITES } from "./buildings";
import { CYCLIST_SPECS } from "./cast";

// ----------------------------------------------------------------------------- paths
type Seg = { x: number; z: number }; // polyline vertex
type Path = { id: string; pts: Float32Array; hd: Float32Array; curv: Float32Array; len: number; step: number; stops: Stop[]; lateral?: number };
type Stop = { s: number; kind: "signal"; off: number; axis: "ew" | "ns" } | { s: number; kind: "yield"; id: string } | { s: number; kind: "dwell"; tag: string; dur: number };

const STEP = 0.25;
export const VAN_DWELL = 19;
/** Build a path from polyline corners, rounding each interior corner with radius r. */
const makePath = (id: string, corners: Seg[], r = 5): Omit<Path, "stops"> => {
  const out: number[] = [];
  const push = (x: number, z: number) => out.push(x, z);
  const n = corners.length;
  let prev = corners[0];
  const seq: Seg[] = [corners[0]];
  for (let k = 1; k < n - 1; k++) {
    const a = corners[k - 1], b = corners[k], c = corners[k + 1];
    const d1 = norm(b.x - a.x, b.z - a.z), d2 = norm(c.x - b.x, c.z - b.z);
    const p0 = { x: b.x - d1.x * r, z: b.z - d1.z * r }, p1 = { x: b.x + d2.x * r, z: b.z + d2.z * r };
    seq.push(p0);
    for (let q = 1; q < 12; q++) {
      const u = q / 12; // quadratic Bézier through the corner — smooth enough for a quarter turn
      seq.push({ x: (1 - u) ** 2 * p0.x + 2 * u * (1 - u) * b.x + u * u * p1.x, z: (1 - u) ** 2 * p0.z + 2 * u * (1 - u) * b.z + u * u * p1.z });
    }
    seq.push(p1);
  }
  seq.push(corners[n - 1]);
  // resample at STEP
  let acc = 0;
  push(seq[0].x, seq[0].z);
  prev = seq[0];
  let carry = 0;
  for (let k = 1; k < seq.length; k++) {
    const b = seq[k];
    const L = Math.hypot(b.x - prev.x, b.z - prev.z);
    let u = STEP - carry;
    while (u <= L) { push(prev.x + ((b.x - prev.x) * u) / L, prev.z + ((b.z - prev.z) * u) / L); u += STEP; }
    carry = L - (u - STEP);
    acc += L;
    prev = b;
  }
  const pts = new Float32Array(out);
  const m = pts.length / 2;
  const hd = new Float32Array(m), curv = new Float32Array(m);
  for (let k = 0; k < m; k++) {
    const a = Math.max(0, k - 2), b = Math.min(m - 1, k + 2);
    hd[k] = Math.atan2(-(pts[b * 2 + 1] - pts[a * 2 + 1]), pts[b * 2] - pts[a * 2]); // Car heading convention: +X forward, heading h → (cos h, -sin h)
  }
  for (let k = 0; k < m; k++) {
    const a = Math.max(0, k - 4), b = Math.min(m - 1, k + 4);
    let d = hd[b] - hd[a];
    d = Math.atan2(Math.sin(d), Math.cos(d));
    curv[k] = d / Math.max(STEP, (b - a) * STEP);
  }
  return { id, pts, hd, curv, len: (m - 1) * STEP, step: STEP };
};
const norm = (x: number, z: number) => { const l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l }; };
const sample = (p: Path, s: number) => {
  const m = p.pts.length / 2;
  const f = Math.max(0, Math.min(m - 1.001, s / STEP));
  const k = Math.floor(f), u = f - k;
  const x = p.pts[k * 2] + (p.pts[k * 2 + 2] - p.pts[k * 2]) * u;
  const z = p.pts[k * 2 + 1] + (p.pts[k * 2 + 3] - p.pts[k * 2 + 1]) * u;
  let dh = p.hd[k + 1] - p.hd[k];
  dh = Math.atan2(Math.sin(dh), Math.cos(dh));
  return { x, z, h: p.hd[k] + dh * u, curv: p.curv[k] };
};
/** First arc length where the path enters a rectangle (or -1). */
const enterS = (p: Path | Omit<Path, "stops">, r: { x0: number; x1: number; z0: number; z1: number }) => {
  const m = p.pts.length / 2;
  for (let k = 0; k < m; k++) { const x = p.pts[k * 2], z = p.pts[k * 2 + 1]; if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return k * STEP; }
  return -1;
};

const FAR = 330, NEAR_Z = 150, FAR_Z = -360;
const STOP_BACK = ROAD_HALF + 3.6; // stop line distance from the intersection centre
/** Signal stops for a path: wherever it passes through a signalised intersection, stop before entering. */
const withStops = (p: Omit<Path, "stops">, extra: Stop[] = [], lateral = 0): Path => {
  const stops: Stop[] = [...extra];
  for (const sg of SIGNALS) {
    const box = { x0: sg.x - ROAD_HALF, x1: sg.x + ROAD_HALF, z0: sg.z - ROAD_HALF, z1: sg.z + ROAD_HALF };
    const s = enterS(p, box);
    if (s < 0) continue;
    const a = sample({ ...p, stops: [] }, s);
    const axis = Math.abs(Math.cos(a.h)) > 0.7 ? "ew" : "ns";
    stops.push({ s: Math.max(0, s - (STOP_BACK - ROAD_HALF)), kind: "signal", off: sg.off, axis });
  }
  stops.sort((a, b) => a.s - b.s);
  return { ...p, stops, lateral };
};

const zM = ZE[1], z2 = ZE[2], z3 = ZE[3], xA = XN[4], xB = XN[5], xC = XN[6], xD = XN[3];
const LANE = 2;
const mk = () => {
  const P: Record<string, Path> = {};
  const add = (p: Path) => (P[p.id] = p);
  add(withStops(makePath("mktE", [{ x: -FAR, z: zM + LANE }, { x: FAR, z: zM + LANE }])));
  add(withStops(makePath("mktW", [{ x: FAR, z: zM - LANE }, { x: -FAR, z: zM - LANE }]), [{ s: FAR - SHOPS.grocery.x - 2.2, kind: "dwell", tag: "van", dur: VAN_DWELL }]));
  // Market eastbound turning right (south) onto 36th Ave
  const rt = makePath("mktE_r36", [{ x: -FAR, z: zM + LANE }, { x: xB - LANE, z: zM + LANE }, { x: xB - LANE, z: NEAR_Z }], 5.2);
  const y1 = enterS(rt, crossingRect("M36S"));
  add(withStops(rt, [{ s: y1 - 3.0, kind: "yield", id: "M36S" }]));
  // 12th Ave southbound turning right (west) onto Market
  const rt2 = makePath("a12S_rM", [{ x: xA - LANE, z: FAR_Z }, { x: xA - LANE, z: zM - LANE }, { x: -FAR, z: zM - LANE }], 5.2);
  const y2 = enterS(rt2, crossingRect("M12W"));
  add(withStops(rt2, [{ s: y2 - 3.0, kind: "yield", id: "M12W" }]));
  // avenues
  add(withStops(makePath("a36N", [{ x: xB + LANE, z: NEAR_Z }, { x: xB + LANE, z: FAR_Z }])));
  add(withStops(makePath("a36S", [{ x: xB - LANE, z: FAR_Z }, { x: xB - LANE, z: NEAR_Z }])));
  add(withStops(makePath("a12N", [{ x: xA + LANE, z: NEAR_Z }, { x: xA + LANE, z: FAR_Z }])));
  add(withStops(makePath("a12S", [{ x: xA - LANE, z: FAR_Z }, { x: xA - LANE, z: NEAR_Z }])));
  add(withStops(makePath("a84N", [{ x: xC + LANE, z: NEAR_Z }, { x: xC + LANE, z: FAR_Z }])));
  add(withStops(makePath("a60S", [{ x: xD - LANE, z: FAR_Z }, { x: xD - LANE, z: NEAR_Z }])));
  // Elm St (z = -18): bus eastbound with a stop at the park shelter
  add(withStops(makePath("elmE", [{ x: -FAR, z: z2 + LANE }, { x: FAR, z: z2 + LANE }]), [{ s: FAR + SITES.busStop[0] + 1.5, kind: "dwell", tag: "bus", dur: 10 }]));
  add(withStops(makePath("elmW", [{ x: FAR, z: z2 - LANE }, { x: -FAR, z: z2 - LANE }])));
  add(withStops(makePath("oakE", [{ x: -FAR, z: z3 + LANE }, { x: FAR, z: z3 + LANE }])));
  add(withStops(makePath("oakW", [{ x: FAR, z: z3 - LANE }, { x: -FAR, z: z3 - LANE }])));
  // cyclists ride close to the kerb
  add(withStops(makePath("bikeE", [{ x: -FAR, z: zM + LANE + 1.25 }, { x: FAR, z: zM + LANE + 1.25 }])));
  add(withStops(makePath("bikeW", [{ x: FAR, z: zM - LANE - 1.25 }, { x: -FAR, z: zM - LANE - 1.25 }])));
  add(withStops(makePath("bike12N", [{ x: xA + LANE + 1.25, z: NEAR_Z }, { x: xA + LANE + 1.25, z: FAR_Z }])));
  return P;
};
export const PATHS = mk();

// ----------------------------------------------------------------------------- fleet + schedule
export type Kind = "hatch" | "sedan" | "suv" | "van" | "bus" | "utility" | "bike";
const DIM: Record<Kind, { len: number; vmax: number; acc: number }> = {
  hatch: { len: 4.0, vmax: 11.5, acc: 2.4 }, sedan: { len: 4.5, vmax: 12, acc: 2.4 }, suv: { len: 4.7, vmax: 11.5, acc: 2.2 },
  van: { len: 5.2, vmax: 10, acc: 1.9 }, bus: { len: 11.5, vmax: 9, acc: 1.2 }, utility: { len: 5.8, vmax: 7.5, acc: 1.5 }, bike: { len: 1.8, vmax: 5.2, acc: 1.3 },
};
const CAR_COLORS = [C.navy, C.paleBlue, "#EDE7DA", C.sage, "#8D8A93", C.terracotta, "#F4F2EE", "#3E4250", C.sandstone, "#B8C4D2", "#6F7D6A", "#C9B9A6", "#A99FC6"];
type Spawn = { path: string; t: number; kind: Kind; color: string; vmax?: number; rider?: number };
const SCHEDULE: Spawn[] = (() => {
  const out: Spawn[] = [];
  let ci = 0;
  const col = () => CAR_COLORS[ci++ % CAR_COLORS.length];
  const kinds: Kind[] = ["hatch", "sedan", "suv", "sedan", "hatch", "suv", "sedan"];
  const stream = (path: string, times: number[], seed: number) => times.forEach((t, k) => out.push({ path, t, kind: kinds[(k + seed) % kinds.length], color: col() }));
  stream("mktE", [2, 9.5, 17, 31, 38.5, 47, 61, 68, 76.5, 84], 0);
  stream("mktE_r36", [24, 54.5, 81], 2);
  stream("mktW", [5, 12.5, 23, 44, 52, 66, 73.5, 88], 1);
  stream("a12S_rM", [3.5, 34, 63.5], 3);
  stream("a36N", [6, 18, 36, 51, 69, 83], 4);
  stream("a36S", [11, 28, 44, 59, 77], 5);
  stream("a12N", [1, 15, 33, 48, 64, 80], 6);
  stream("a12S", [8, 22, 41, 56, 72, 87], 0);
  stream("a84N", [4, 26, 49, 71], 2);
  stream("a60S", [13, 37, 58, 82], 1);
  stream("elmW", [7, 20, 35, 53, 70, 85], 3);
  stream("elmE", [3, 25, 50, 62, 79], 4);
  stream("oakE", [10, 40, 66], 5);
  stream("oakW", [0, 29, 57, 75], 6);
  out.push({ path: "mktW", t: 32.5, kind: "van", color: "#F2EFE8" });      // delivery van → grocery
  out.push({ path: "elmE", t: 12, kind: "bus", color: "#F1ECE2" });         // the 12 bus
  out.push({ path: "elmW", t: 47, kind: "bus", color: "#F1ECE2" });
  out.push({ path: "a36S", t: 64, kind: "utility", color: "#E9E3D2" });     // city service truck
  out.push({ path: "oakW", t: 18, kind: "van", color: "#DCE3EA" });
  out.push({ path: "bikeE", t: 6, kind: "bike", color: C.navy, rider: 0 });
  out.push({ path: "bikeE", t: 51, kind: "bike", color: C.terracotta, rider: 1 });
  out.push({ path: "bikeW", t: 21, kind: "bike", color: C.sageDeep, rider: 2 });
  out.push({ path: "bikeW", t: 70, kind: "bike", color: C.lav, rider: 3 });
  out.push({ path: "bike12N", t: 38, kind: "bike", color: "#C9A06E", rider: 4 });
  return out;
})();

export type Track = { kind: Kind; color: string; seed: number; path: string; rider: number;
  x: Float32Array; z: Float32Array; h: Float32Array; dist: Float32Array; v: Float32Array; a: Float32Array; steer: Float32Array; dwell: Float32Array };
export const EVENTS: { busArrive: number; busLeave: number; vanArrive: number; vanLeave: number } = { busArrive: -1, busLeave: -1, vanArrive: -1, vanLeave: -1 };

const REC = 4; // loops simulated before the recorded one (lets queues settle into a periodic state)
const simulate = (): Track[] => {
  type V = { sp: Spawn; p: Path; s: number; v: number; d: number; len: number; vmax: number; acc: number; seed: number; done: Set<number>; dwellT: number; rec: Track | null; x: number; z: number; h: number; lastA: number };
  const live: V[] = [];
  const tracks: Track[] = [];
  const N = FRAMES, dt = 1 / FPS, B = 3.2;
  const newTrack = (c: V): Track => ({ kind: c.sp.kind, color: c.sp.color, seed: c.seed, path: c.p.id, rider: c.sp.rider ?? -1,
    x: new Float32Array(N).fill(NaN), z: new Float32Array(N).fill(NaN), h: new Float32Array(N), dist: new Float32Array(N), v: new Float32Array(N), a: new Float32Array(N), steer: new Float32Array(N), dwell: new Float32Array(N).fill(-1) });
  for (let tick = 0; tick < REC * N + N; tick++) {
    const T = tick / FPS, tl = mod(T, LOOP);
    for (const [si, sp] of SCHEDULE.entries()) if (Math.abs(tl - sp.t) < 0.5 / FPS) {
      const p = PATHS[sp.path]; const dm = DIM[sp.kind];
      live.push({ sp, p, s: 0, v: (sp.vmax ?? dm.vmax) * 0.85, d: 0, len: dm.len, vmax: sp.vmax ?? dm.vmax * (0.92 + 0.08 * ((si * 37) % 5) / 4), acc: dm.acc, seed: si, done: new Set(), dwellT: -1, rec: null, x: 0, z: 0, h: 0, lastA: 0 });
    }
    for (const c of live) { const q = sample(c.p, c.s); c.x = q.x; c.z = q.z; c.h = q.h; }
    for (const c of live) {
      const q = sample(c.p, c.s);
      const fx = Math.cos(c.h), fz = -Math.sin(c.h);
      // corner speed
      let vt = Math.min(c.vmax, c.v + c.acc * dt);
      const ahead = sample(c.p, c.s + Math.max(6, c.v * 1.6));
      vt = Math.min(vt, Math.sqrt(2.6 / Math.max(0.02, Math.abs(ahead.curv))));
      void q;
      // leader in world space (same lane or merging)
      let gap = Infinity;
      for (const o of live) {
        if (o === c) continue;
        const rx = o.x - c.x, rz = o.z - c.z;
        const along = rx * fx + rz * fz;
        if (along <= 0 || along > 40) continue;
        const lat = Math.abs(rx * -fz + rz * fx);
        let dh = o.h - c.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
        const latLim = c.sp.kind === "bike" || o.sp.kind === "bike" ? 0.9 : 1.6;
        if (lat < latLim && Math.abs(dh) < 1.9) gap = Math.min(gap, along - (c.len + o.len) / 2);
      }
      if (gap < Infinity) vt = Math.min(vt, Math.sqrt(2 * B * Math.max(0, gap - 2.2)), gap < 2.2 ? 0 : Infinity);
      // stops
      for (let k = 0; k < c.p.stops.length; k++) {
        const st = c.p.stops[k];
        const front = c.s + c.len / 2;
        const toStop = st.s - front;
        if (toStop < -0.5 || c.done.has(k)) continue;
        if (toStop > 60) break;
        let hold = false;
        if (st.kind === "signal") {
          const ph = phase(T, st.off);
          const lamp: Lamp = st.axis === "ew" ? ph.ew : ph.ns;
          hold = lamp === "r" || (lamp === "y" && toStop > (c.v * c.v) / (2 * B) + 1.5);
          if (!hold && toStop < 0.6) c.done.add(k);
        } else if (st.kind === "yield") {
          hold = crossingBusy(st.id, T);
          if (!hold && toStop < 0.6) c.done.add(k);
        } else if (st.kind === "dwell" && c.sp.kind === (st.tag === "bus" ? "bus" : "van") && (st.tag !== "van" || c.sp.color === "#F2EFE8")) {
          hold = true;
          if (toStop < 0.4 && c.v < 0.05) {
            if (c.dwellT < 0) {
              c.dwellT = T;
              if (T >= REC * LOOP) { if (st.tag === "bus") EVENTS.busArrive = tl; else EVENTS.vanArrive = tl; }
            }
            if (T - c.dwellT >= st.dur) {
              hold = false; c.done.add(k);
              if (T >= REC * LOOP) { if (st.tag === "bus") EVENTS.busLeave = tl; else EVENTS.vanLeave = tl; }
            }
          }
        }
        if (hold) { vt = Math.min(vt, Math.sqrt(2 * B * Math.max(0, toStop - 0.3))); if (toStop < 0.35) vt = 0; break; }
      }
      const nv = Math.max(0, Math.min(vt, c.v + c.acc * dt));
      const a = (nv - c.v) / dt;
      c.lastA = c.lastA * 0.8 + a * 0.2;
      c.v = nv; c.s += c.v * dt; c.d += c.v * dt;
      if (T >= REC * LOOP) {
        const f = tick - REC * N;
        if (!c.rec) c.rec = newTrack(c);
        const r = c.rec, w = sample(c.p, c.s);
        r.x[f] = w.x; r.z[f] = w.z; r.h[f] = w.h; r.dist[f] = c.d; r.v[f] = c.v; r.a[f] = c.lastA;
        r.steer[f] = Math.max(-0.5, Math.min(0.5, Math.atan(2.6 * sample(c.p, c.s + 1.4).curv)));
        r.dwell[f] = c.dwellT >= 0 && !c.done.has(c.p.stops.findIndex((s) => s.kind === "dwell")) ? T - c.dwellT : -1;
      }
    }
    for (let i = live.length - 1; i >= 0; i--) if (live[i].s > live[i].p.len - 1) { const c = live[i]; if (c.rec) tracks.push(c.rec); live.splice(i, 1); }
  }
  for (const c of live) if (c.rec) tracks.push(c.rec);
  return tracks;
};
let CACHE: Track[] | null = null;
export const tracks = () => (CACHE ??= simulate());

// ----------------------------------------------------------------------------- vehicle meshes (face +X)
const Wheel: React.FC<{ p: V3; dist: number; r?: number; steer?: number; w?: number }> = ({ p, dist, r = 0.34, steer = 0, w = 0.24 }) => (
  <group position={p} rotation={[0, steer, 0]}>
    <group rotation={[0, 0, -dist / r]}>
      <mesh geometry={cyl(r, r, w, 14)} material={std("#1C1C20", 0.85)} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={cyl(r * 0.56, r * 0.56, w + 0.02, 10)} material={std("#B9BCC2", 0.35, 0.6)} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={rbox(r * 0.95, 0.07, w + 0.03, 0.02)} material={std("#6C6F76", 0.4, 0.5)} />
    </group>
  </group>
);
const Lights: React.FC<{ L: number; y: number; w: number; brake: number }> = ({ L, y, w, brake }) => (
  <>
    {[-1, 1].map((s) => <mesh key={`h${s}`} geometry={rbox(0.06, 0.13, 0.32, 0.03)} material={glowMat("#FFF6E6", 1.2)} position={[L / 2, y, s * (w / 2 - 0.25)]} />)}
    {[-1, 1].map((s) => <mesh key={`t${s}`} geometry={rbox(0.06, 0.13, 0.36, 0.03)} material={brake > 0.5 ? glowMat("#E0454F", 2.6) : std("#8E2E36", 0.4)} position={[-L / 2, y, s * (w / 2 - 0.25)]} />)}
  </>
);

const Auto: React.FC<{ kind: "hatch" | "sedan" | "suv"; color: string; dist: number; steer: number; brake: number }> = ({ kind, color, dist, steer, brake }) => {
  const L = DIM[kind].len, W = kind === "suv" ? 1.9 : 1.8, body = kind === "suv" ? 0.85 : 0.68, cab = kind === "suv" ? 0.72 : 0.6;
  const cabL = kind === "hatch" ? 2.3 : kind === "sedan" ? 2.2 : 2.9, cabX = kind === "hatch" ? -0.4 : kind === "sedan" ? -0.15 : -0.35;
  const paint = std(color, 0.35, 0.15);
  return (
    <group>
      <mesh geometry={rbox(L, body, W, 0.26, 3)} material={paint} position={[0, 0.34 + body / 2, 0]} castShadow receiveShadow />
      <mesh geometry={rbox(cabL, cab, W - 0.14, 0.24, 3)} material={paint} position={[cabX, 0.34 + body + cab / 2 - 0.04, 0]} castShadow />
      <mesh geometry={rbox(cabL - 0.12, cab - 0.14, W - 0.1, 0.2, 2)} material={glassMat("#2C3442", 0.6)} position={[cabX, 0.34 + body + cab / 2 - 0.06, 0]} />
      <mesh geometry={rbox(cabL - 0.3, 0.04, W - 0.4, 0.02)} material={std(color, 0.4)} position={[cabX, 0.34 + body + cab - 0.03, 0]} />
      <Lights L={L} y={0.34 + body * 0.62} w={W} brake={brake} />
      {[[L * 0.32, 1], [L * 0.32, -1], [-L * 0.32, 1], [-L * 0.32, -1]].map(([x, s], i) => <Wheel key={i} p={[x, 0.34, s * (W / 2 - 0.08)]} dist={dist} steer={x > 0 ? steer : 0} />)}
    </group>
  );
};
const VanMesh: React.FC<{ color: string; dist: number; steer: number; brake: number; hazard: boolean; doorOpen: number; stripe?: string }> = ({ color, dist, steer, brake, hazard, doorOpen, stripe = C.sage }) => (
  <group>
    <mesh geometry={rbox(3.7, 2.15, 1.98, 0.14, 2)} material={std(color, 0.5)} position={[-0.7, 1.5, 0]} castShadow receiveShadow />
    <mesh geometry={rbox(1.5, 1.55, 1.92, 0.3, 3)} material={std(color, 0.45)} position={[1.8, 1.17, 0]} castShadow />
    <mesh geometry={rbox(0.62, 0.6, 1.94, 0.16, 2)} material={glassMat("#2A3442", 0.6)} position={[2.12, 1.52, 0]} />
    <mesh geometry={rbox(3.72, 0.2, 2.0, 0.04)} material={std(stripe, 0.5)} position={[-0.7, 1.02, 0]} />
    {/* rear doors swing open during the delivery */}
    {[-1, 1].map((s) => (
      <group key={s} position={[-2.56, 1.5, s * 0.98]} rotation={[0, s * doorOpen * 1.6, 0]}>
        <mesh geometry={rbox(0.06, 2.0, 0.96, 0.03)} material={std(color, 0.5)} position={[0, 0, -s * 0.48]} castShadow />
      </group>
    ))}
    <Lights L={5.2} y={0.95} w={1.98} brake={brake} />
    {hazard ? [-1, 1].map((s) => <mesh key={s} geometry={rbox(0.08, 0.1, 0.16, 0.02)} material={glowMat("#F2A93B", 2.2)} position={[2.58, 0.98, s * 0.85]} />) : null}
    {[[1.65, 1], [1.65, -1], [-1.75, 1], [-1.75, -1]].map(([x, s], i) => <Wheel key={i} p={[x, 0.37, s * 0.9]} dist={dist} r={0.37} steer={x > 0 ? steer : 0} />)}
  </group>
);
const BusMesh: React.FC<{ dist: number; steer: number; brake: number; door: number; kneel: number }> = ({ dist, steer, brake, door, kneel }) => {
  const L = 11.5, W = 2.5;
  return (
    <group position={[0, -0.08 * kneel, 0]} rotation={[0.012 * kneel, 0, 0]}>
      <mesh geometry={rbox(L, 2.55, W, 0.3, 3)} material={std("#F3EFE6", 0.45)} position={[0, 1.75, 0]} castShadow receiveShadow />
      <mesh geometry={rbox(L - 0.3, 0.12, W - 0.5, 0.05)} material={std("#DAD6CF", 0.6)} position={[0.1, 3.08, 0]} />
      <Box s={[2.6, 0.4, 1.5]} p={[-2.6, 3.2, 0]} c="#D2CEC6" />
      {/* window band + lavender accent stripe (livery only, no text) */}
      <mesh geometry={rbox(L - 1.2, 0.95, W + 0.02, 0.08)} material={glassMat("#2E3644", 0.62)} position={[-0.2, 2.25, 0]} />
      <mesh geometry={rbox(0.12, 1.4, W - 0.3, 0.05)} material={glassMat("#2E3644", 0.62)} position={[L / 2 - 0.02, 2.05, 0]} />
      <mesh geometry={rbox(L + 0.02, 0.18, W + 0.03, 0.04)} material={std(C.lav, 0.5)} position={[0, 1.25, 0]} />
      {/* doors on the kerb side (−Z is the right side when facing +X... kerb side for an eastbound bus is +Z) */}
      {[3.8, -0.6].map((x) => (
        <group key={x} position={[x, 1.55, W / 2 + 0.01]}>
          {[-1, 1].map((s) => <mesh key={s} geometry={rbox(0.55, 2.1, 0.05, 0.03)} material={glassMat("#3A4352", 0.55)} position={[s * (0.3 + door * 0.5), 0, door * 0.06]} />)}
        </group>
      ))}
      <Lights L={L} y={0.85} w={W} brake={brake} />
      {[[3.9, 1], [3.9, -1], [-3.4, 1], [-3.4, -1]].map(([x, s], i) => <Wheel key={i} p={[x, 0.48, s * (W / 2 - 0.15)]} dist={dist} r={0.48} w={0.3} steer={x > 0 ? steer : 0} />)}
    </group>
  );
};
const UtilityMesh: React.FC<{ dist: number; steer: number; brake: number; t: number }> = ({ dist, steer, brake, t }) => (
  <group>
    <mesh geometry={rbox(1.8, 1.9, 2.1, 0.22, 3)} material={std("#E9E3D2", 0.45)} position={[1.9, 1.45, 0]} castShadow />
    <mesh geometry={rbox(0.5, 0.75, 2.12, 0.1, 2)} material={glassMat("#2A3442", 0.6)} position={[2.55, 1.75, 0]} />
    <mesh geometry={rbox(3.6, 0.3, 2.2, 0.05)} material={std(C.slate, 0.6)} position={[-0.9, 0.75, 0]} castShadow />
    <mesh geometry={rbox(3.2, 1.4, 2.1, 0.1)} material={std(C.sageDeep, 0.6)} position={[-1.0, 1.6, 0]} castShadow />
    <Box s={[3.0, 0.08, 0.1]} p={[-1.0, 2.0, 1.06]} c="#F2A93B" shadow={false} />
    <mesh geometry={rbox(0.5, 0.14, 0.24, 0.05)} material={glowMat("#F2A93B", Math.sin(t * 7) > 0 ? 2.0 : 0.6)} position={[1.9, 2.48, 0]} />
    <Lights L={5.8} y={0.9} w={2.1} brake={brake} />
    {[[1.9, 1], [1.9, -1], [-1.9, 1], [-1.9, -1]].map(([x, s], i) => <Wheel key={i} p={[x, 0.42, s * 0.95]} dist={dist} r={0.42} steer={x > 0 ? steer : 0} />)}
  </group>
);

// ----------------------------------------------------------------------------- signals (mast arms over the near lanes)
const lampMat = (on: boolean, c: string, off: string) => (on ? glowMat(c, 2.4) : std(off, 0.5));
const Head: React.FC<{ lamp: Lamp }> = ({ lamp }) => (
  <group>
    <Box s={[0.36, 1.0, 0.3]} p={[0, 0, 0]} c={C.charcoal} />
    <mesh geometry={rbox(0.2, 0.2, 0.04, 0.08)} material={lampMat(lamp === "r", "#F05A4E", "#4A2A2A")} position={[0, 0.3, 0.16]} />
    <mesh geometry={rbox(0.2, 0.2, 0.04, 0.08)} material={lampMat(lamp === "y", "#F2B23B", "#4A3F26")} position={[0, 0, 0.16]} />
    <mesh geometry={rbox(0.2, 0.2, 0.04, 0.08)} material={lampMat(lamp === "g", "#5FD39A", "#26402F")} position={[0, -0.3, 0.16]} />
  </group>
);
const Walk: React.FC<{ on: boolean; flash: boolean; t: number }> = ({ on, flash, t }) => (
  <group>
    <Box s={[0.3, 0.34, 0.2]} c={C.charcoal} />
    <mesh geometry={rbox(0.18, 0.18, 0.03, 0.03)} material={on ? glowMat("#F4F1EA", 1.4) : flash && Math.sin(t * 6) > 0 ? glowMat("#F08A5A", 1.4) : !flash ? glowMat("#F08A5A", 0.9) : std("#3A2C26")} position={[0, 0, 0.11]} />
  </group>
);
/** One corner pole with a mast arm reaching over the approaching lane. rot: direction the heads face. */
const Corner: React.FC<{ p: V3; rot: number; arm: number; lamp: Lamp; walkOn: boolean; walkFlash: boolean; t: number }> = ({ p, rot, arm, lamp, walkOn, walkFlash, t }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <mesh geometry={cyl(0.1, 0.12, 5.6, 8)} material={std(C.charcoal, 0.5, 0.4)} position={[0, 2.8, 0]} castShadow />
    <Box s={[arm, 0.12, 0.12]} p={[-arm / 2, 5.4, 0]} c={C.charcoal} />
    <group position={[-arm + 0.6, 4.75, 0.05]}><Head lamp={lamp} /></group>
    <group position={[0, 3.4, 0.2]}><Head lamp={lamp} /></group>
    <group position={[0.25, 2.3, 0]} rotation={[0, Math.PI / 2, 0]}><Walk on={walkOn} flash={walkFlash} t={t} /></group>
    <Box s={[0.22, 0.3, 0.16]} p={[0, 1.1, 0.14]} c={C.slate} />
  </group>
);
const Signals: React.FC<{ t: number }> = ({ t }) => {
  const o = ROAD_HALF + 0.6;
  return (
    <>
      {SIGNALS.filter((s) => s.j <= 2 && s.i >= 3 && s.i <= 7).map((s) => {
        const ph = phase(t, s.off);
        return (
          <group key={`${s.i},${s.j}`}>
            {/* eastbound approach: SW corner, heads face west (−X) */}
            <Corner p={[s.x - o, 0, s.z + o]} rot={-Math.PI / 2} arm={3.4} lamp={ph.ew} walkOn={ph.walkNS} walkFlash={ph.flashNS} t={t} />
            {/* westbound: NE corner, heads face east */}
            <Corner p={[s.x + o, 0, s.z - o]} rot={Math.PI / 2} arm={3.4} lamp={ph.ew} walkOn={ph.walkNS} walkFlash={ph.flashNS} t={t} />
            {/* northbound: SE corner, heads face south (+Z) */}
            <Corner p={[s.x + o, 0, s.z + o]} rot={0} arm={3.4} lamp={ph.ns} walkOn={ph.walkEW} walkFlash={ph.flashEW} t={t} />
            {/* southbound: NW corner, heads face north */}
            <Corner p={[s.x - o, 0, s.z - o]} rot={Math.PI} arm={3.4} lamp={ph.ns} walkOn={ph.walkEW} walkFlash={ph.flashEW} t={t} />
          </group>
        );
      })}
    </>
  );
};

// ----------------------------------------------------------------------------- controller
/** Camera-space cull: only vehicles in a generous view wedge are built. */
const inView = (x: number, z: number) => z < 120 && z > -330 && Math.abs(x + 14 - (z + 30) * 0.05) < 120 + (80 - z) * 0.62;

export const TrafficController: React.FC<{ t: number }> = ({ t }) => {
  const all = useMemo(tracks, []);
  const f = Math.floor(mod(t, LOOP) * FPS + 1e-4) % FRAMES;
  return (
    <group>
      <Signals t={t} />
      {all.map((tr, i) => {
        const x = tr.x[f], z = tr.z[f];
        if (Number.isNaN(x) || !inView(x, z)) return null;
        const h = tr.h[f], dist = tr.dist[f], steer = tr.steer[f], brake = tr.a[f] < -0.6 || tr.v[f] < 0.2 ? 1 : 0;
        const pos: V3 = [x, 0, z];
        if (tr.kind === "bike") {
          const spec = CYCLIST_SPECS[tr.rider % CYCLIST_SPECS.length];
          const pedal = (dist / 1.9) * Math.PI * 2;
          const stopped = tr.v[f] < 0.3;
          const rider: Rig = { ...sit(t), bob: 0.92 - hipHeight(spec), pitch: 0.32, hipL: -1.3 + 0.35 * Math.sin(pedal), hipR: -1.3 - 0.35 * Math.sin(pedal), kneeL: 1.4 + 0.35 * Math.cos(pedal), kneeR: 1.4 - 0.35 * Math.cos(pedal), shL: -1.05, shR: -1.05, elL: -0.3, elR: -0.3 };
          if (stopped) { rider.hipL = -0.2; rider.kneeL = 0.15; rider.roll = 0.06; }
          return (
            <group key={i} position={pos} rotation={[0, h, stopped ? 0.1 : -steer * 0.25]}>
              <Bike dist={dist} color={tr.color}>
                <Figure spec={spec} pose={rider} position={[-0.15, 0, 0]} heading={Math.PI / 2} t={t} />
              </Bike>
            </group>
          );
        }
        const dw = tr.dwell[f];
        return (
          <group key={i} position={pos} rotation={[0, h, 0]}>
            {tr.kind === "bus" ? <BusMesh dist={dist} steer={steer} brake={brake} door={dw >= 0 ? Math.min(1, dw / 0.8, Math.max(0, (9.2 - dw) / 0.8)) : 0} kneel={dw >= 0 ? Math.min(1, dw / 0.6, Math.max(0, (9.6 - dw) / 0.6)) : 0} />
              : tr.kind === "van" ? <VanMesh color={tr.color} dist={dist} steer={steer} brake={brake} hazard={dw >= 0 && Math.sin(t * 6) > 0} doorOpen={dw >= 0 ? Math.min(1, Math.max(0, dw - 1.6), Math.max(0, VAN_DWELL - 1.2 - dw)) : 0} stripe={tr.color === "#F2EFE8" ? C.sage : C.navy} />
              : tr.kind === "utility" ? <UtilityMesh dist={dist} steer={steer} brake={brake} t={t} />
              : <Auto kind={tr.kind} color={tr.color} dist={dist} steer={steer} brake={brake} />}
          </group>
        );
      })}
    </group>
  );
};
export const VehicleController = TrafficController;
export const PublicTransportationSystem = { stop: SITES.busStop, events: EVENTS, cycle: CYCLE };
