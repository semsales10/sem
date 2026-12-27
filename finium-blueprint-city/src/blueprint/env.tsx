/**
 * Street furniture and environmental animation: EnvironmentalTree (swaying canopies, moving leaves), streetlights,
 * traffic and pedestrian signals (lit lamp follows the junction phase), TransitStop shelter, benches, café and
 * restaurant terraces with parasols, planters, steam from cups and birds. All periodic in the 60 s loop.
 */
import React from "react";
import { PAPER, qw } from "./core";
import { project, scr, toCam, type Cam } from "./camera";
import { C, CROSS, LOOP, TAU, type V3 } from "./core";
import { Pen } from "./pen";
import { Layers } from "./render";
import { box, type Frame } from "./pen";
import { cylinder, hull } from "./arch";
import { phase } from "./signals";
import { BUS } from "./cast";
import type { Drawable } from "./BlueprintCity";

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const P2 = (cam: Cam, p: V3) => { const q = toCam(cam, p); return q[2] < 0.8 ? null : scr(cam, q); };
const pathS = (pts: [number, number][], close = true) => pts.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("") + (close ? "Z" : "");
const zoneOf = (x: number, z: number) => (Math.abs(x) <= 10.6 || z < 0.3 ? 0 : Math.abs(z - CROSS) < 8 ? 1 : 9);
const mk = (cam: Cam, x: number, z: number, key: string, node: React.ReactNode, bias = 0): Drawable => ({ depth: project(cam, [x, 0, z])[2] + bias, zone: zoneOf(x, z), key, node });

// ----------------------------------------------------------------------------- EnvironmentalTree
const TREES: [number, number, number][] = [];
for (const z of [20.5, 34.6]) TREES.push([7.15, z, TREES.length]);
for (const z of [12.4, 31.2]) TREES.push([-7.15, z, TREES.length]);
for (let z = 68; z < 132; z += 24) { TREES.push([7.15, z, TREES.length]); TREES.push([-7.15, z + 12, TREES.length]); }

const tree = (cam: Cam, x: number, z: number, i: number, t: number): React.ReactNode => {
  const base = P2(cam, [x, 0, z]); if (!base) return null;
  const k = cam.f / toCam(cam, [x, 0, z])[2];
  if (k < 2) return null;
  const sway = 0.06 * Math.sin((t / LOOP) * TAU * (4 + (i % 3)) + i * 1.7) + 0.03 * Math.sin((t / LOOP) * TAU * 11 + i);
  const H = 4.3 + (i % 3) * 0.5, R = 1.9 + (i % 2) * 0.35;
  const top = P2(cam, [x + sway * 0.4, H * 0.62, z])!, cc = P2(cam, [x + sway, H, z])!;
  const pen = new Pen(cam);
  // grate
  const g = 0.65;
  pen.poly([[x - g, 0.16, z - g], [x + g, 0.16, z - g], [x + g, 0.16, z + g], [x - g, 0.16, z + g]], "fine", true);
  if (k > 14) for (let d = -g + 0.22; d < g; d += 0.22) pen.seg([x + d, 0.16, z - g], [x + d, 0.16, z + g], "guide");
  const r = R * k;
  // scalloped canopy outline (architectural entourage), slightly irregular, moves with wind
  const n = 15, pts: [number, number][] = [];
  for (let j = 0; j <= n * 4; j++) {
    const a = (j / (n * 4)) * TAU;
    const bump = 0.86 + 0.14 * Math.abs(Math.sin((a * n) / 2 + i));
    const wob = 1 + 0.02 * Math.sin(a * 3 + t * qw(1.3) + i);
    pts.push([cc[0] + Math.cos(a) * r * bump * wob, cc[1] + Math.sin(a) * r * bump * wob * 0.88]);
  }
  const tw = Math.max(0.6, 0.14 * k);
  const trunk = `M${f1(base[0] - tw)} ${f1(base[1])}L${f1(top[0] - tw * 0.7)} ${f1(top[1])}M${f1(base[0] + tw)} ${f1(base[1])}L${f1(top[0] + tw * 0.7)} ${f1(top[1])}`;
  // branches from the trunk head into the crown
  let br = "";
  for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * 0.55 + sway * 0.8; br += `M${f1(top[0])} ${f1(top[1])}L${f1(top[0] + Math.cos(a) * r * 0.62)} ${f1(top[1] + Math.sin(a) * r * 0.62)}`; }
  // leaf ticks that flutter
  let lv = "";
  if (k > 10) for (let j = 0; j < 26; j++) {
    const a = j * 2.39996 + i, rr = Math.sqrt((j + 0.5) / 26) * r * 0.82;
    const px = cc[0] + Math.cos(a) * rr, py = cc[1] + Math.sin(a) * rr * 0.88;
    const fl = Math.sin(t * qw(2.2 + (j % 5) * 0.4) + j + i * 3) * 0.6;
    const L = Math.max(1.2, 0.16 * k);
    lv += `M${f1(px)} ${f1(py)}L${f1(px + Math.cos(fl + 0.8) * L)} ${f1(py - Math.sin(fl + 0.8) * L)}`;
  }
  const out = pen.out();
  const T = Math.min(1, k / 30);
  return (
    <g>
      <Layers layers={out} />
      <path d={trunk} stroke={C.ink2} strokeWidth={0.7} fill="none" strokeOpacity={0.9} />
      <path d={pathS(pts)} fill={PAPER} fillOpacity={0.55} stroke={C.ink2} strokeWidth={0.7} strokeOpacity={0.85} />
      <path d={br} stroke={C.ink3} strokeWidth={0.45} fill="none" strokeOpacity={0.8} />
      {lv ? <path d={lv} stroke={C.ink2} strokeWidth={0.45} fill="none" strokeOpacity={0.35 + 0.35 * T} strokeLinecap="round" /> : null}
    </g>
  );
};

// ----------------------------------------------------------------------------- streetlights
const LAMPS: [number, number][] = [[6.75, 1.2], [-6.75, 18.5], [6.75, 27.6], [-6.75, 38.6], [6.75, 60], [-6.75, 76], [6.75, 92], [-6.75, 108], [6.75, 124], [-6.75, 152], [6.75, 170], [-6.75, 205]];
const lamp = (cam: Cam, x: number, z: number) => {
  const pen = new Pen(cam);
  const s = Math.sign(x), H = 6.2;
  pen.seg([x, 0.15, z], [x, H, z], "feat");
  pen.seg([x, H, z], [x - s * 1.6, H + 0.35, z], "fine");
  box(pen, { o: [x - s * 1.6, 0, z], U: [1, 0, 0], N: [0, 0, 1] } as Frame, -0.32, 0.32, H + 0.15, H + 0.35, -0.14, 0.14, "fine");
  pen.seg([x - 0.12, 0.15, z], [x + 0.12, 0.15, z], "fine");
  pen.poly([[x - 0.12, 0.15, z], [x - 0.08, 1.1, z], [x + 0.08, 1.1, z], [x + 0.12, 0.15, z]], "guide");
  return <Layers layers={pen.out()} />;
};

// ----------------------------------------------------------------------------- signals
const signalHead = (cam: Cam, x: number, z: number, face: 1 | -1, lampOn: "g" | "y" | "r", key: string): React.ReactNode => {
  const pen = new Pen(cam);
  pen.seg([x, 0.15, z], [x, 3.6, z], "feat");
  const F: Frame = { o: [x, 0, z], U: [1, 0, 0], N: [0, 0, face] };
  box(pen, F, -0.18, 0.18, 2.55, 3.55, 0, 0.22, "fine");
  const dots: React.ReactNode[] = [];
  const ys: Record<"r" | "y" | "g", number> = { r: 3.35, y: 3.05, g: 2.75 };
  for (const c of ["r", "y", "g"] as const) {
    const p = [x, ys[c], z + face * 0.23] as V3, q = toCam(cam, p); if (q[2] < 1) continue;
    const sc = scr(cam, q), rr = Math.max(0.9, (0.1 * cam.f) / q[2]);
    dots.push(<circle key={c} cx={sc[0]} cy={sc[1]} r={rr} fill={lampOn === c ? C.ink : "none"} fillOpacity={0.9} stroke={C.ink2} strokeWidth={0.4} />);
  }
  return <g key={key}><Layers layers={pen.out()} />{dots}</g>;
};
const pedHead = (cam: Cam, x: number, z: number, walk: boolean, flash: boolean, t: number, face: number) => {
  const pen = new Pen(cam);
  pen.seg([x, 0.15, z], [x, 2.6, z], "fine");
  const F: Frame = { o: [x, 0, z], U: [0, 0, 1], N: [face, 0, 0] };
  box(pen, F, -0.15, 0.15, 2.1, 2.5, 0, 0.16, "fine");
  const on = walk || (flash && Math.floor(t * 2) % 2 === 0);
  const p = toCam(cam, [x + face * 0.17, 2.3, z]); if (p[2] < 1) return <Layers layers={pen.out()} />;
  const sc = scr(cam, p), rr = Math.max(0.8, (0.09 * cam.f) / p[2]);
  return <g><Layers layers={pen.out()} /><rect x={sc[0] - rr} y={sc[1] - rr} width={rr * 2} height={rr * 2} fill={on ? C.ink : "none"} fillOpacity={0.85} stroke={C.ink2} strokeWidth={0.4} /></g>;
};

// ----------------------------------------------------------------------------- TransitStop
const shelter = (cam: Cam, t: number) => {
  const pen = new Pen(cam);
  const x0 = -9.9, x1 = -8.3, z0 = BUS.z - 4.2, z1 = BUS.z + 0.4, H = 2.55;
  for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z1]] as [number, number][]) pen.seg([x, 0.15, z], [x, H, z], "fine");
  // back glazing with mullions
  pen.face([[x0, 0.3, z0], [x0, 0.3, z1], [x0, H - 0.1, z1], [x0, H - 0.1, z0]], [1, 0, 0], "fine", [], true);
  for (let z = z0 + 1.15; z < z1; z += 1.15) pen.seg([x0, 0.3, z], [x0, H - 0.1, z], "guide");
  pen.layer();
  // bench
  box(pen, { o: [x0, 0, 0], U: [0, 0, 1], N: [1, 0, 0] } as Frame, z0 + 0.6, z1 - 0.8, 0.42, 0.47, 0.15, 0.55, "fine");
  pen.layer();
  // roof slab
  box(pen, { o: [0, 0, 0], U: [0, 0, 1], N: [1, 0, 0] } as Frame, z0 - 0.2, z1 + 0.2, H, H + 0.14, x0 - 0.1, x1 + 0.35, "feat");
  // stop pole with roundel (pictogram only)
  const sx = -7.0, sz = BUS.z - 5.4;
  pen.seg([sx, 0.15, sz], [sx, 2.9, sz], "fine");
  const ring: V3[] = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return [sx, 2.9 + Math.sin(a) * 0.28, sz + Math.cos(a) * 0.28]; });
  pen.poly(ring, "fine", true);
  pen.seg([sx, 2.9, sz - 0.28], [sx, 2.9, sz + 0.28], "guide");
  // timetable panel
  pen.poly([[x1 + 0.1, 0.9, z1], [x1 + 0.1, 2.0, z1], [x1 + 0.1, 2.0, z1 - 0.7], [x1 + 0.1, 0.9, z1 - 0.7]], "guide", true);
  void t;
  return <Layers layers={pen.out()} />;
};

// ----------------------------------------------------------------------------- terraces, benches, planters
const chairAt = (pen: Pen, x: number, z: number, face: number) => {
  const F: Frame = { o: [x, 0, z], U: [Math.cos(face), 0, -Math.sin(face)], N: [Math.sin(face), 0, Math.cos(face)] };
  box(pen, F, -0.21, 0.21, 0.43, 0.47, -0.21, 0.21, "fine");
  const back: V3[] = [[-0.21, 0.47, -0.21], [0.21, 0.47, -0.21], [0.21, 0.92, -0.23], [-0.21, 0.92, -0.23]].map(([u, v, w]) => [x + F.U[0] * u + F.N[0] * w, v, z + F.U[2] * u + F.N[2] * w]);
  pen.poly(back, "fine", true);
  for (const [u, w] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) pen.seg([x + F.U[0] * u + F.N[0] * w, 0.15, z + F.U[2] * u + F.N[2] * w], [x + F.U[0] * u + F.N[0] * w, 0.43, z + F.U[2] * u + F.N[2] * w], "guide");
};
const table = (pen: Pen, x: number, z: number) => {
  const top: V3[] = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return [x + Math.cos(a) * 0.38, 0.74, z + Math.sin(a) * 0.38]; });
  pen.seg([x, 0.15, z], [x, 0.74, z], "fine");
  const sc = top.map((p) => scr(pen.cam, toCam(pen.cam, p)));
  pen.fillScreen(hull(sc)); pen.poly(top, "fine", true);
  pen.seg([x - 0.25, 0.16, z], [x + 0.25, 0.16, z], "guide");
};
const parasol = (pen: Pen, x: number, z: number, t: number, i: number) => {
  const H = 2.45, R = 1.35, n = 8;
  const flap = 0.03 * Math.sin((t / LOOP) * TAU * 7 + i);
  pen.seg([x, 0.15, z], [x, H + 0.35, z], "fine");
  const rim: V3[] = Array.from({ length: n }, (_, k) => { const a = (k / n) * TAU; return [x + Math.cos(a) * R, H - 0.1 + flap * Math.sin(a * 2), z + Math.sin(a) * R]; });
  const apex: V3 = [x, H + 0.4, z];
  const sc = [...rim, apex].map((p) => scr(pen.cam, toCam(pen.cam, p)));
  pen.fillScreen(hull(sc));
  for (let k = 0; k < n; k++) { pen.seg(rim[k], rim[(k + 1) % n], "fine"); pen.seg(rim[k], apex, "guide"); }
  // scalloped valance
  for (let k = 0; k < n; k++) { const a = rim[k], b = rim[(k + 1) % n]; const m: V3 = [(a[0] + b[0]) / 2, a[1] - 0.12, (a[2] + b[2]) / 2]; pen.poly([a, m, b], "guide"); }
};
const terrace = (cam: Cam, x: number, tables: [number, number, number][], t: number, i: number) => {
  // tables: [z, chair faces...] -> chairs at z±0.7 facing the table
  const pen = new Pen(cam);
  for (const [z, a, b] of tables) { if (a) chairAt(pen, x, z - 0.7, 0); table(pen, x, z); if (b) chairAt(pen, x, z + 0.7, Math.PI); }
  return { pen, i, t };
};
const bench = (cam: Cam, x: number, z: number, face: number) => {
  const pen = new Pen(cam);
  const F: Frame = { o: [x, 0, z], U: [0, 0, 1], N: [Math.sin(face), 0, Math.cos(face)] };
  box(pen, F, -0.9, 0.9, 0.42, 0.48, -0.25, 0.22, "fine");
  const back: V3[] = [[-0.9, 0.55, -0.27], [0.9, 0.55, -0.27], [0.9, 0.9, -0.31], [-0.9, 0.9, -0.31]].map(([u, v, w]) => [x + F.N[0] * w, v, z + u]);
  pen.poly(back, "fine", true);
  for (const u of [-0.75, 0.75]) pen.seg([x, 0.15, z + u], [x, 0.42, z + u], "fine");
  return <Layers layers={pen.out()} />;
};
const planter = (cam: Cam, x: number, z: number, t: number, i: number) => {
  const pen = new Pen(cam);
  cylinder(pen, [x, 0.15, z], 0.32, 0.55, "fine", 14);
  const top = P2(cam, [x, 0.75, z]); const k = cam.f / Math.max(1, toCam(cam, [x, 0, z])[2]);
  let lv = "";
  if (top && k > 8) for (let j = 0; j < 9; j++) { const a = -Math.PI / 2 + (j - 4) * 0.32 + 0.05 * Math.sin(t * qw(1.4) + j + i); lv += `M${f1(top[0])} ${f1(top[1] + 0.15 * k)}L${f1(top[0] + Math.cos(a) * 0.45 * k)} ${f1(top[1] + Math.sin(a) * 0.5 * k)}`; }
  return <g><Layers layers={pen.out()} />{lv ? <path d={lv} stroke={C.ink2} strokeWidth={0.5} fill="none" strokeOpacity={0.75} strokeLinecap="round" /> : null}</g>;
};
const steam = (cam: Cam, p: V3, t: number, i: number) => {
  const q = toCam(cam, p); if (q[2] < 1) return null;
  const s = scr(cam, q), k = cam.f / q[2];
  const out: React.ReactNode[] = [];
  for (let j = 0; j < 3; j++) {
    const u = ((t * 0.45 + j / 3 + i * 0.37) % 1);
    let d = "";
    for (let m = 0; m <= 6; m++) { const yy = s[1] - (u * 0.35 + m * 0.05) * k; const xx = s[0] + (j - 1) * 0.03 * k + Math.sin(m * 1.1 + t * qw(3) + j) * 0.025 * k; d += `${m ? "L" : "M"}${f1(xx)} ${f1(yy)}`; }
    out.push(<path key={j} d={d} fill="none" stroke={C.ink} strokeWidth={0.5} strokeOpacity={0.55 * Math.sin(u * Math.PI)} strokeLinecap="round" />);
  }
  return <g>{out}</g>;
};

// ----------------------------------------------------------------------------- birds (drawn behind buildings, in the sky band)
export const Birds: React.FC<{ cam: Cam; t: number }> = ({ cam, t }) => {
  const out: React.ReactNode[] = [];
  const flock = [[0, 0], [1.6, 0.8], [-1.4, 1.1], [3.0, 1.9], [-2.6, 2.4]];
  for (let g = 0; g < 2; g++) {
    const period = 30, u = ((t + g * 13) % period) / period;
    const cx = -60 + 120 * u, cy = 34 + g * 6, cz = 150 + g * 40;
    flock.forEach(([dx, dz], j) => {
      const p: V3 = [cx + dx * 2 + Math.sin(t * qw(0.7) + j) * 0.6, cy + Math.sin(t * qw(1.1) + j * 2) * 0.5, cz + dz * 3];
      const q = toCam(cam, p); if (q[2] < 1) return;
      const s = scr(cam, q), k = cam.f / q[2], w = Math.max(2.2, 0.55 * k);
      const flap = Math.sin(t * qw(9) + j * 1.3 + g) * 0.55;
      out.push(<path key={`${g}-${j}`} d={`M${f1(s[0] - w)} ${f1(s[1] - w * flap)}Q${f1(s[0] - w * 0.4)} ${f1(s[1] - w * 0.2)} ${f1(s[0])} ${f1(s[1])}Q${f1(s[0] + w * 0.4)} ${f1(s[1] - w * 0.2)} ${f1(s[0] + w)} ${f1(s[1] - w * flap)}`} fill="none" stroke={C.ink2} strokeWidth={0.6} strokeOpacity={0.8} />);
    });
  }
  return <g>{out}</g>;
};

// ----------------------------------------------------------------------------- collect drawables
export const envDrawables = (cam: Cam, t: number): Drawable[] => {
  const d: Drawable[] = [];
  for (const [x, z, i] of TREES) { const n = tree(cam, x, z, i, t); if (n) d.push(mk(cam, x, z, `tree${i}`, n, -0.2)); }
  for (const [x, z] of LAMPS) d.push(mk(cam, x, z, `lamp${x}-${z}`, lamp(cam, x, z)));
  const ph = phase(t);
  // vehicle signals: near-side heads facing approaching traffic
  d.push(mk(cam, 6.9, CROSS - 8.2, "sigA", signalHead(cam, 6.9, CROSS - 8.2, -1, ph.av, "a")));
  d.push(mk(cam, -6.9, CROSS + 8.2, "sigT", signalHead(cam, -6.9, CROSS + 8.2, 1, ph.av, "t")));
  d.push(mk(cam, -6.9, CROSS - 8.2, "sigE", signalHead(cam, -6.9, CROSS - 8.2, -1, ph.cr, "e")));
  d.push(mk(cam, 6.9, CROSS + 8.2, "sigW", signalHead(cam, 6.9, CROSS + 8.2, 1, ph.cr, "w")));
  for (const [x, z, f] of [[6.85, CROSS - 6.4, -1], [-6.85, CROSS - 6.4, 1], [6.85, CROSS + 6.4, -1], [-6.85, CROSS + 6.4, 1]] as [number, number, number][]) d.push(mk(cam, x, z, `ped${x}${z}`, pedHead(cam, x, z, ph.walkX, ph.flashX, t, f)));
  d.push(mk(cam, -9.1, BUS.z - 1.9, "shelter", shelter(cam, t), 0.5));
  d.push(mk(cam, 9.95, 37.5, "bench", bench(cam, 10.05, 37.5, -Math.PI / 2), 0.3));
  // café terrace (right) and restaurant terrace (left)
  const terraceAt = (x: number, z: number, i: number, key: string) => {
    const tp = terrace(cam, x, [[z, 1, 1]], t, i);
    d.push(mk(cam, x, z, key, <Layers layers={tp.pen.out()} />, 0.4));
    const pp = new Pen(cam); parasol(pp, x, z, t, i);
    d.push(mk(cam, x, z, `${key}p`, <Layers layers={pp.out()} />, -1.6));
  };
  terraceAt(9.65, 2.25, 0, "terraceC");
  terraceAt(-9.5, 4.0, 1, "terraceR1");
  terraceAt(-9.5, 7.0, 2, "terraceR2");
  // steam over cups on terrace tables
  for (const [x, z, i] of [[9.62, 2.05, 0], [-9.45, 7.15, 1], [-9.55, 3.8, 2]] as [number, number, number][]) { const n = steam(cam, [x, 0.86, z], t, i); if (n) d.push(mk(cam, x, z, `steam${i}`, n, -1.2)); }
  for (const [x, z, i] of [[9.95, 27.2, 0], [9.95, 31.3, 1], [-9.95, 33.0, 2], [-9.95, 36.0, 3], [-9.95, 18.6, 4]] as [number, number, number][]) d.push(mk(cam, x, z, `pl${i}`, planter(cam, x, z, t, i)));
  return d;
};
