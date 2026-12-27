/**
 * BlueprintVehicle: line-art cars, taxi, SUV, van, bus and bicycles built from convex parts in the vehicle frame and
 * projected through the fixed camera. Back faces are culled and parts are layered (far wheels, body, cabin, near
 * wheels), so hidden lines are removed. Wheels turn with distance travelled; brake lamps and indicators fill.
 */
import React from "react";
import type { Cam } from "./camera";
import { scr, toCam } from "./camera";
import { C, type V3 } from "./core";
import { Pen, type Cls } from "./pen";
import { Layers } from "./render";
import { drawSkeleton, pose, type Spec } from "./rig";
import type { VState } from "./traffic";
import { VT } from "./traffic";

type Q = (a: number, y: number, l: number) => V3; // a: along (forward +), y: up, l: lateral (right +)

/** Convex prism given a bottom outline and top outline (same count, CCW seen from above in vehicle frame). */
const prism = (pen: Pen, bot: V3[], top: V3[], cls: Cls = "feat") => {
  const n = bot.length;
  // top (normal up)
  const up = (pts: V3[]) => { const c = pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length, m[2] + p[2] / pts.length], [0, 0, 0]); return c; };
  const ct = up(top), cb = up(bot);
  const center: V3 = [(ct[0] + cb[0]) / 2, (ct[1] + cb[1]) / 2, (ct[2] + cb[2]) / 2];
  const outward = (pts: V3[]) => {
    const [a, b, c] = pts;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nn: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const m = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
    if ((m[0] - center[0]) * nn[0] + (m[1] - center[1]) * nn[1] + (m[2] - center[2]) * nn[2] < 0) nn = [-nn[0], -nn[1], -nn[2]];
    return nn;
  };
  const faces: V3[][] = [top, [...bot].reverse()];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push([bot[i], bot[j], top[j], top[i]]); }
  const vis: V3[][] = [];
  for (const f of faces) if (pen.face(f, outward(f), cls)) vis.push(f);
  return vis;
};

const wheel = (pen: Pen, Q: Q, a: number, l: number, r: number, w: number, rot: number, steer = 0) => {
  const n = 14;
  const rim = (dl: number, rr: number) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; const ca = Math.cos(t) * rr, sa = Math.sin(t) * rr; return Q(a + ca * Math.cos(steer), r + sa, l + dl + ca * Math.sin(steer)); });
  const outer = rim(w / 2 * Math.sign(l || 1), r), inner = rim(-w / 2 * Math.sign(l || 1), r);
  prism(pen, inner, outer, "fine");
  const hub = rim(w / 2 * Math.sign(l || 1), r * 0.55);
  pen.poly(hub, "fine", true);
  for (let k = 0; k < 5; k++) { const t = rot + (k / 5) * Math.PI * 2; pen.seg(Q(a + Math.cos(t) * r * 0.12, r + Math.sin(t) * r * 0.12, l + w / 2 * Math.sign(l || 1)), Q(a + Math.cos(t) * r * 0.52, r + Math.sin(t) * r * 0.52, l + w / 2 * Math.sign(l || 1)), "guide"); }
};

export const vehicleNode = (cam: Cam, v: VState, t: number): React.ReactNode => {
  const T = VT[v.kind];
  const F: V3 = [Math.sin(v.h), 0, Math.cos(v.h)], R: V3 = [Math.cos(v.h), 0, -Math.sin(v.h)];
  const Q: Q = (a, y, l) => [v.x + F[0] * a + R[0] * l, y, v.z + F[2] * a + R[2] * l];
  const cz = toCam(cam, [v.x, 0, v.z])[2];
  if (cz < 2) return null;
  const sc = scr(cam, toCam(cam, [v.x, 0, v.z]));
  if (sc[0] < -300 || sc[0] > cam.W + 300 || sc[1] < -100 || sc[1] > cam.H + 300) return null;
  const rot = v.s / T.r;
  const camSide = (cam.pos[0] - v.x) * R[0] + (cam.pos[2] - v.z) * R[2] > 0 ? 1 : -1; // +1: camera on the vehicle's right
  if (v.kind === "bike") return bikeNode(cam, v, Q, rot, camSide, t);
  const L = T.L, W = T.W, H = T.H, hl = L / 2, hw = W / 2, r = T.r;
  const far = new Pen(cam), body = new Pen(cam), cab = new Pen(cam), near = new Pen(cam);
  const ax = v.kind === "bus" ? [hl - 2.6, -hl + 3.0] : v.kind === "van" ? [hl - 0.95, -hl + 1.0] : [hl - 0.85 - L * 0.02, -hl + 0.85];
  for (const a of ax) for (const sd of [1, -1]) wheel(sd === camSide ? near : far, Q, a, sd * (hw - 0.14), r, 0.22, -rot, 0);
  // ---- body
  const y0 = r * 0.75;
  if (v.kind === "bus" || v.kind === "van") {
    const y1 = H;
    const nose = v.kind === "van" ? 0.7 : 0.15;
    const bot = [Q(-hl, y0, -hw), Q(hl, y0, -hw), Q(hl, y0, hw), Q(-hl, y0, hw)];
    const top = [Q(-hl, y1, -hw), Q(hl - nose, y1, -hw), Q(hl - nose, y1, hw), Q(-hl, y1, hw)];
    const lower = [Q(-hl, y0, -hw), Q(hl, y0, -hw), Q(hl, y0, hw), Q(-hl, y0, hw)];
    if (v.kind === "van") {
      prism(body, lower, [Q(-hl, 1.05, -hw), Q(hl, 1.05, -hw), Q(hl, 1.05, hw), Q(-hl, 1.05, hw)]);
      body.layer();
      prism(body, [Q(-hl, 1.05, -hw), Q(hl, 1.05, -hw), Q(hl, 1.05, hw), Q(-hl, 1.05, hw)], [Q(-hl, y1, -hw), Q(hl - nose - 0.35, y1, -hw), Q(hl - nose - 0.35, y1, hw), Q(-hl, y1, hw)]);
      // windscreen, side door, cargo line
      for (const sd of [1, -1]) {
        const l = sd * hw;
        body.poly([Q(hl - 0.1, 1.15, l), Q(hl - nose - 0.3, y1 - 0.15, l), Q(hl - 1.55, y1 - 0.15, l), Q(hl - 1.55, 1.15, l)], "fine", true);
        body.seg(Q(hl - 1.7, y0 + 0.1, l), Q(hl - 1.7, y1 - 0.05, l), "fine");
        body.seg(Q(-hl + 0.6, y0 + 0.1, l), Q(-hl + 0.6, y1 - 0.05, l), "guide");
      }
      body.poly([Q(hl, 1.12, -hw + 0.12), Q(hl - nose - 0.3, y1 - 0.12, -hw + 0.12), Q(hl - nose - 0.3, y1 - 0.12, hw - 0.12), Q(hl, 1.12, hw - 0.12)], "fine", true);
      body.seg(Q(-hl, 1.0, 0), Q(-hl, y1 - 0.1, 0), "fine"); // rear doors split
      if (v.doorsOpen) { // rear doors swung open
        for (const sd of [1, -1]) body.poly([Q(-hl, y0 + 0.1, sd * hw), Q(-hl - 0.9, y0 + 0.1, sd * (hw + 0.35)), Q(-hl - 0.9, y1 - 0.1, sd * (hw + 0.35)), Q(-hl, y1 - 0.1, sd * hw)], "fine", true);
      }
    } else {
      prism(body, bot, top);
      // bus windows ribbon, doors, destination band (blank), roof units
      for (const sd of [1, -1]) {
        const l = sd * hw;
        body.poly([Q(-hl + 0.4, 1.25, l), Q(hl - 0.5, 1.25, l), Q(hl - 0.5, H - 0.35, l), Q(-hl + 0.4, H - 0.35, l)], "fine", true);
        for (let a = -hl + 1.6; a < hl - 0.6; a += 1.45) body.seg(Q(a, 1.25, l), Q(a, H - 0.35, l), "fine");
        if (sd === -1) for (const da of [hl - 1.6, 0.2]) {
          const o = v.doorsOpen ? 0.5 : 0;
          body.poly([Q(da - 0.6 - o, y0 + 0.1, l - 0.02), Q(da - o, y0 + 0.1, l - 0.02), Q(da - o, H - 0.3, l - 0.02), Q(da - 0.6 - o, H - 0.3, l - 0.02)], "fine", true);
          body.poly([Q(da + o, y0 + 0.1, l - 0.02), Q(da + 0.6 + o, y0 + 0.1, l - 0.02), Q(da + 0.6 + o, H - 0.3, l - 0.02), Q(da + o, H - 0.3, l - 0.02)], "fine", true);
        }
      }
      body.poly([Q(hl, 0.95, -hw + 0.15), Q(hl - 0.1, H - 0.2, -hw + 0.15), Q(hl - 0.1, H - 0.2, hw - 0.15), Q(hl, 0.95, hw - 0.15)], "fine", true);
      body.layer();
      prism(body, [Q(-hl + 2, H, -0.8), Q(-hl + 4.5, H, -0.8), Q(-hl + 4.5, H, 0.8), Q(-hl + 2, H, 0.8)], [Q(-hl + 2.1, H + 0.3, -0.7), Q(-hl + 4.4, H + 0.3, -0.7), Q(-hl + 4.4, H + 0.3, 0.7), Q(-hl + 2.1, H + 0.3, 0.7)], "fine");
    }
  } else {
    // car-like: chamfered lower body, then a glass cabin
    const yb = 0.95, nose = v.kind === "suv" ? 0.25 : 0.4, tail = v.kind === "hatch" ? 0.12 : 0.25;
    const lowB = [Q(-hl, y0, -hw), Q(hl, y0, -hw), Q(hl, y0, hw), Q(-hl, y0, hw)];
    const lowT = [Q(-hl + tail, yb, -hw), Q(hl - nose, yb, -hw), Q(hl - nose, yb, hw), Q(-hl + tail, yb, hw)];
    prism(body, lowB, lowT);
    // headlamps / tail lamps
    for (const sd of [1, -1]) {
      body.poly([Q(hl - 0.05, 0.72, sd * (hw - 0.15)), Q(hl - 0.05, 0.72, sd * (hw - 0.5)), Q(hl - nose * 0.6, 0.86, sd * (hw - 0.5)), Q(hl - nose * 0.6, 0.86, sd * (hw - 0.15))], "guide", true);
      body.poly([Q(-hl + 0.02, 0.75, sd * (hw - 0.12)), Q(-hl + 0.02, 0.75, sd * (hw - 0.45)), Q(-hl + tail * 0.7, 0.88, sd * (hw - 0.45)), Q(-hl + tail * 0.7, 0.88, sd * (hw - 0.12))], "guide", true);
      // door seams
      body.seg(Q(0.15, y0 + 0.1, sd * hw), Q(0.15, yb, sd * hw), "guide");
      body.seg(Q(-hl * 0.45, y0 + 0.12, sd * hw), Q(-hl * 0.45, yb, sd * hw), "guide");
    }
    const c0 = -hl * (v.kind === "hatch" ? 0.92 : 0.62), c1 = hl * 0.25, ct0 = c0 + (v.kind === "hatch" ? 0.15 : 0.45), ct1 = c1 - 0.75;
    const cw = hw - 0.08, ctw = hw - 0.22;
    const cb = [Q(c0, yb, -cw), Q(c1, yb, -cw), Q(c1, yb, cw), Q(c0, yb, cw)];
    const ctp = [Q(ct0, H, -ctw), Q(ct1, H, -ctw), Q(ct1, H, ctw), Q(ct0, H, ctw)];
    cab.layer();
    const vis = prism(cab, cb, ctp, "feat");
    // window frames inset on visible cabin faces; B-pillar
    for (const f of vis) {
      const m = f.reduce((s, p) => [s[0] + p[0] / f.length, s[1] + p[1] / f.length, s[2] + p[2] / f.length], [0, 0, 0] as number[]);
      if (Math.abs(f[0][1] - f[1][1]) < 1e-3 && Math.abs(f[1][1] - f[2][1]) < 1e-3) continue; // roof
      cab.poly(f.map((p) => [p[0] + (m[0] - p[0]) * 0.14, p[1] + (m[1] - p[1]) * 0.14, p[2] + (m[2] - p[2]) * 0.14] as V3), "fine", true);
    }
    for (const sd of [1, -1]) cab.seg(Q((c0 + c1) / 2 + 0.2, yb, sd * cw), Q((ct0 + ct1) / 2 + 0.2, H, sd * ctw), "fine");
    if (v.kind === "taxi") prism(cab, [Q(-0.25, H, -0.3), Q(0.25, H, -0.3), Q(0.25, H, 0.3), Q(-0.25, H, 0.3)], [Q(-0.22, H + 0.2, -0.27), Q(0.22, H + 0.2, -0.27), Q(0.22, H + 0.2, 0.27), Q(-0.22, H + 0.2, 0.27)], "fine");
    if (v.kind === "suv") for (const sd of [1, -1]) cab.seg(Q(ct0 + 0.1, H + 0.06, sd * (ctw - 0.12)), Q(ct1 - 0.1, H + 0.06, sd * (ctw - 0.12)), "fine");
  }
  // brake lamps and indicators as small lavender-free ink fills
  const lamps: React.ReactNode[] = [];
  const dot = (p: V3, rr: number, key: string, o: number) => { const q = toCam(cam, p); if (q[2] < 1) return; const s = scr(cam, q); lamps.push(<circle key={key} cx={s[0]} cy={s[1]} r={Math.max(0.8, rr * cam.f / q[2])} fill={C.ink} fillOpacity={o} />); };
  if (v.brake) for (const sd of [1, -1]) dot(Q(-hl - 0.02, v.kind === "bus" ? 1.0 : 0.82, sd * (hw - 0.3)), 0.09, `b${sd}`, 0.85);
  if (v.signal && Math.floor(t * 2.6) % 2 === 0) { const sd = v.signal; dot(Q(-hl - 0.02, 0.9, sd * (hw - 0.12)), 0.07, "sr", 0.9); dot(Q(hl + 0.02, 0.8, sd * (hw - 0.12)), 0.07, "sf", 0.9); }
  return (
    <g>
      <Layers layers={far.out()} />
      <Layers layers={body.out()} />
      <Layers layers={cab.out()} />
      <Layers layers={near.out()} />
      {lamps}
    </g>
  );
};

const RIDERS: Spec[] = [
  { s: 1, build: 1, top: "jacket", bottom: "trousers", hair: "cap", bag: "backpack", seed: 301 },
  { s: 0.97, build: 0.95, top: "tee", bottom: "shorts", hair: "pony", bag: "none", seed: 302 },
  { s: 1.02, build: 1.05, top: "hoodie", bottom: "trousers", hair: "short", bag: "backpack", seed: 303 },
  { s: 0.95, build: 0.95, top: "coat", bottom: "skirt", hair: "long", bag: "tote", seed: 304 },
];
const bikeNode = (cam: Cam, v: VState, Q: Q, rot: number, camSide: number, t: number): React.ReactNode => {
  const pen = new Pen(cam);
  const r = 0.34, wb = 1.05;
  const A = wb / 2, B = -wb / 2;
  const ring = (a: number) => Array.from({ length: 18 }, (_, i) => { const th = (i / 18) * Math.PI * 2; return Q(a + Math.cos(th) * r, r + Math.sin(th) * r, 0); });
  pen.poly(ring(A), "feat", true); pen.poly(ring(B), "feat", true);
  for (const a of [A, B]) for (let k = 0; k < 6; k++) { const th = -rot + (k / 6) * Math.PI; pen.seg(Q(a - Math.cos(th) * r, r - Math.sin(th) * r, 0), Q(a + Math.cos(th) * r, r + Math.sin(th) * r, 0), "guide"); }
  const bb = Q(-0.05, 0.3, 0), seat = Q(-0.22, 0.95, 0), head = Q(0.38, 1.0, 0);
  pen.poly([Q(B, r, 0), bb, seat, Q(B, r, 0)], "fine");
  pen.poly([bb, head, Q(A, r, 0)], "fine");
  pen.seg(seat, head, "fine");
  pen.seg(Q(0.38, 1.05, -0.28), Q(0.38, 1.05, 0.28), "fine"); // bars
  pen.seg(Q(-0.3, 0.97, 0), Q(-0.12, 0.97, 0), "feat"); // saddle
  const crank = rot * (r / 0.6);
  for (const sd of [1, -1]) { const th = crank + (sd > 0 ? 0 : Math.PI); pen.seg(bb, Q(-0.05 + Math.cos(th) * 0.17, 0.3 + Math.sin(th) * 0.17, sd * 0.12), "fine"); }
  const sp = RIDERS[v.seed % RIDERS.length];
  const sk = pose(sp, { x: v.x, z: v.z, h: v.h, dist: 0, v: 0, kind: "stand", act: "idle", hold: "none", k: 0, sitK: 0, seat: 0, t, seed: v.seed, bike: { crank, lean: 0 } });
  const fig = drawSkeleton(cam, sp, { x: v.x, z: v.z, h: v.h, dist: 0, v: 0, kind: "stand", act: "idle", hold: "none", k: 0, sitK: 0, seat: 0, t, seed: v.seed }, sk);
  void camSide;
  return (<g><Layers layers={pen.out()} />{fig}</g>);
};
