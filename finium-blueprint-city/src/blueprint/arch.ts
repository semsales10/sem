/**
 * ArchitecturalBuilding / BuildingFacade / WindowGrid / Balcony / Storefront / InteriorArchitecture.
 * Each building is a real box in world metres, drawn through the fixed camera with culled faces, paper fills
 * (hidden-line removal) and linework in several weights. Geometry is static, so it is generated once per camera.
 */
import { toCam, scr, type Cam } from "./camera";
import { mulberry32, type V3 } from "./core";
import { at, box, Pen, type Cls, type Frame, type Layer } from "./pen";
import { BUILDINGS, flH, gfH, heightOf, type BSpec } from "./world";
import { FACADE } from "./core";

export type DoorSpec = { id: string; F: Frame; u: number; w: number; h: number; hinge: 1 | -1 };
export type WinSpec = { id: string; F: Frame; u0: number; u1: number; v0: number; v1: number; floor: number; room: number };
export type BuildingDraw = {
  b: BSpec; back: Layer[]; interior: Layer[]; clip: string; front: Layer[]; over: Layer[];
  doors: DoorSpec[]; wins: WinSpec[]; streetF: Frame; frontF: Frame; H: number;
};

export const streetFrame = (b: BSpec): Frame => ({ o: [b.side * (FACADE + (b.xo ?? 0)), 0, b.z0], U: [0, 0, 1], N: [-b.side, 0, 0] });
export const frontFrame = (b: BSpec): Frame => ({ o: [b.side * (FACADE + (b.xo ?? 0)), 0, b.z0], U: [b.side, 0, 0], N: [0, 0, -1] });
const rect = (F: Frame, u0: number, u1: number, v0: number, v1: number, w = 0): V3[] => [at(F, u0, v0, w), at(F, u1, v0, w), at(F, u1, v1, w), at(F, u0, v1, w)];

// ----------------------------------------------------------------------------- WindowGrid
type WinOpt = { px: number; panes?: [number, number]; recess?: number; sill?: boolean; lintel?: boolean; key?: boolean; arch?: boolean; transom?: number; frame?: boolean };
export const windowGrid = (pen: Pen, F: Frame, u0: number, u1: number, v0: number, v1: number, o: WinOpt) => {
  const { px } = o;
  const r = px > 7 ? o.recess ?? 0.14 : 0;
  pen.poly(rect(F, u0, u1, v0, v1), px > 4 ? "win" : "fine", true);
  if (px < 2.2) return;
  if (o.arch && px > 5) { // segmental arch head
    const n = 8, rise = (u1 - u0) * 0.18;
    const pts: V3[] = [];
    for (let i = 0; i <= n; i++) { const k = i / n; pts.push(at(F, u0 + (u1 - u0) * k, v1 + rise * Math.sin(Math.PI * k), 0)); }
    pen.poly(pts, "win");
    const pts2: V3[] = [];
    for (let i = 0; i <= n; i++) { const k = i / n; pts2.push(at(F, u0 - 0.12 + (u1 - u0 + 0.24) * k, v1 + 0.12 + (rise + 0.1) * Math.sin(Math.PI * k), 0)); }
    if (px > 9) pen.poly(pts2, "fine");
  }
  if (r > 0) {
    const g = rect(F, u0 + 0.06, u1 - 0.06, v0 + 0.06, v1 - 0.06, -r);
    pen.poly(g, "fine", true);
    for (let i = 0; i < 4; i++) pen.seg(rect(F, u0, u1, v0, v1)[i], g[i], "fine");
  }
  const [nx, ny] = o.panes ?? [2, 2];
  if (px > 5) {
    const w = -r, a0 = u0 + 0.06, a1 = u1 - 0.06, b0 = v0 + 0.06, b1 = (o.transom ? v1 - o.transom : v1) - 0.06;
    for (let i = 1; i < nx; i++) { const u = a0 + ((a1 - a0) * i) / nx; pen.seg(at(F, u, b0, w), at(F, u, b1, w), "fine"); }
    for (let j = 1; j < ny; j++) { const v = b0 + ((b1 - b0) * j) / ny; pen.seg(at(F, a0, v, w), at(F, a1, v, w), "fine"); }
    if (o.transom) pen.seg(at(F, a0, b1, w), at(F, a1, b1, w), "fine");
  }
  if (o.sill && px > 4) {
    pen.poly([at(F, u0 - 0.1, v0, 0.0), at(F, u0 - 0.1, v0 - 0.08, 0.1), at(F, u1 + 0.1, v0 - 0.08, 0.1), at(F, u1 + 0.1, v0, 0.0)], "fine");
  }
  if (o.lintel && px > 4) {
    pen.poly([at(F, u0 - 0.12, v1 + 0.05), at(F, u0 - 0.12, v1 + 0.24), at(F, u1 + 0.12, v1 + 0.24), at(F, u1 + 0.12, v1 + 0.05)], "fine");
    if (o.key && px > 8) { const m = (u0 + u1) / 2; pen.poly([at(F, m - 0.1, v1 + 0.02), at(F, m - 0.14, v1 + 0.3), at(F, m + 0.14, v1 + 0.3), at(F, m + 0.1, v1 + 0.02)], "fine"); }
  }
};

// ----------------------------------------------------------------------------- Balcony
export const balcony = (pen: Pen, F: Frame, u0: number, u1: number, v: number, d: number, px: number, glass = false) => {
  box(pen, F, u0, u1, v - 0.18, v, 0, d, "feat");
  if (px < 2) return;
  const top = v + 1.05;
  const P = (u: number, w: number, y: number) => at(F, u, y, w);
  // railing: posts, top rail, bottom rail, balusters
  const rail: V3[] = [P(u0, 0, top), P(u0, d, top), P(u1, d, top), P(u1, 0, top)];
  pen.poly(rail, "feat");
  pen.poly([P(u0, 0, v + 0.1), P(u0, d, v + 0.1), P(u1, d, v + 0.1), P(u1, 0, v + 0.1)], "fine");
  for (const [u, w] of [[u0, d], [u1, d], [u0, 0.02], [u1, 0.02]] as [number, number][]) pen.seg(P(u, w, v), P(u, w, top), "fine");
  if (glass) { pen.seg(P(u0, d, v + 0.55), P(u1, d, v + 0.55), "fine"); return; }
  const step = Math.max(0.12, 3 / px);
  for (let u = u0 + step; u < u1 - step / 2; u += step) pen.seg(P(u, d, v + 0.1), P(u, d, top), "fine");
  for (let w = step; w < d - step / 2; w += step) { pen.seg(P(u0, w, v + 0.1), P(u0, w, top), "fine"); pen.seg(P(u1, w, v + 0.1), P(u1, w, top), "fine"); }
};

/** Projected vertical cylinder (tanks, planters, columns): paper-filled hull, rings and silhouette lines. */
export const cylinder = (pen: Pen, c: V3, r: number, h: number, cls: Cls = "feat", n = 18) => {
  const ring = (y: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [c[0] + r * Math.cos(a), c[1] + y, c[2] + r * Math.sin(a)] as V3; });
  const r0 = ring(0), r1 = ring(h);
  const sc = (p: V3) => scr(pen.cam, toCam(pen.cam, p));
  const all = [...r0, ...r1].map(sc);
  pen.fillScreen(hull(all));
  pen.poly(r1, cls, true);
  const s0 = r0.map(sc);
  let mi = 0, ma = 0;
  s0.forEach((p, i) => { if (p[0] < s0[mi][0]) mi = i; if (p[0] > s0[ma][0]) ma = i; });
  pen.seg(r0[mi], r1[mi], cls); pen.seg(r0[ma], r1[ma], cls);
  // front half of bottom ring
  const d = (p: V3) => pen.depthOf(p);
  for (let i = 0; i < n; i++) { const a = r0[i], b = r0[(i + 1) % n]; if (d(a) + d(b) < 2 * pen.depthOf(c)) pen.seg(a, b, cls); }
};
export const hull = (pts: [number, number][]): [number, number][] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

// ----------------------------------------------------------------------------- simple interior furniture
const chair = (pen: Pen, F: Frame, u: number, w: number, face: 1 | -1) => {
  box(pen, F, u - 0.21, u + 0.21, 0.44, 0.48, w - 0.21, w + 0.21, "fine");
  const bw = w - face * 0.21;
  box(pen, F, u - 0.21, u + 0.21, 0.48, 0.92, bw - 0.03, bw + 0.03, "fine");
  for (const [a, c] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) pen.seg(at(F, u + a, 0, w + c), at(F, u + a, 0.44, w + c), "fine");
};
const roundTable = (pen: Pen, F: Frame, u: number, w: number, r = 0.38, h = 0.74) => {
  const c = at(F, u, 0, w);
  pen.seg(c, at(F, u, h, w), "fine");
  pen.poly([at(F, u - 0.25, 0, w), at(F, u + 0.25, 0, w)], "fine");
  const ring: V3[] = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return at(F, u + r * Math.cos(a), h, w + r * Math.sin(a)); });
  pen.fillScreen(hull(ring.map((p) => scr(pen.cam, toCam(pen.cam, p)))));
  pen.poly(ring, "fine", true);
};
const pendant = (pen: Pen, F: Frame, u: number, w: number, ceil: number, drop: number) => {
  pen.seg(at(F, u, ceil, w), at(F, u, ceil - drop, w), "fine");
  const y = ceil - drop;
  pen.poly([at(F, u - 0.08, y, w), at(F, u - 0.22, y - 0.22, w), at(F, u + 0.22, y - 0.22, w), at(F, u + 0.08, y, w)], "fine", true);
};
const products = (pen: Pen, F: Frame, u: number, w0: number, w1: number, v: number, px: number, seed: number) => {
  if (px < 9) return;
  const rnd = mulberry32(seed);
  let w = w0;
  while (w < w1 - 0.1) {
    const pw = 0.12 + rnd() * 0.16, ph = 0.14 + rnd() * 0.18;
    pen.poly([at(F, u, v, w), at(F, u, v + ph, w), at(F, u, v + ph, w + pw), at(F, u, v, w + pw)], "fine");
    w += pw + 0.04 + rnd() * 0.06;
  }
};

/** Interior room behind a ground-floor opening (frame w < 0). */
const room = (pen: Pen, F: Frame, u0: number, u1: number, D: number, ceil: number, open0 = false) => {
  const P = (u: number, v: number, w: number) => at(F, u, v, w);
  pen.fill([P(u0, 0, -0.2), P(u1, 0, -0.2), P(u1, 0, -D), P(u0, 0, -D)]);
  pen.fill([P(u0, ceil, -0.2), P(u1, ceil, -0.2), P(u1, ceil, -D), P(u0, ceil, -D)]);
  pen.fill([P(u0, 0, -D), P(u1, 0, -D), P(u1, ceil, -D), P(u0, ceil, -D)]);
  if (!open0) pen.fill([P(u0, 0, -0.2), P(u0, 0, -D), P(u0, ceil, -D), P(u0, ceil, -0.2)]);
  pen.fill([P(u1, 0, -0.2), P(u1, 0, -D), P(u1, ceil, -D), P(u1, ceil, -0.2)]);
  pen.poly([P(u0, 0, -D), P(u1, 0, -D), P(u1, ceil, -D), P(u0, ceil, -D)], "fine", true);
  for (const u of [u0, u1]) { pen.seg(P(u, 0, -0.2), P(u, 0, -D), "fine"); pen.seg(P(u, ceil, -0.2), P(u, ceil, -D), "fine"); }
  // floor tiles: a light perspective grid, the drawing's "construction" texture
  for (let w = -1.5; w > -D; w -= 1.5) pen.seg(P(u0, 0, w), P(u1, 0, w), "guide");
  for (let u = u0 + 1.5; u < u1; u += 1.5) pen.seg(P(u, 0, -0.2), P(u, 0, -D), "guide");
};

const interior = (pen: Pen, b: BSpec, F: Frame, L: number, px: number) => {
  const ceil = gfH(b) - 0.6;
  const s = b.side;
  void s;
  if (b.ground === "cafe") {
    const D = 8;
    room(pen, F, 0.3, L - 0.3, D, ceil, !!b.corner);
    // back shelving with cups and jars
    for (const v of [1.5, 1.95, 2.4]) { pen.seg(at(F, 4.2, v, -D + 0.05), at(F, 9.8, v, -D + 0.05), "fine"); products(pen, F, 0, 0, 0, 0, 0, 0); }
    for (let u = 4.4; u < 9.6; u += 0.32) { pen.poly([at(F, u, 1.5, -D + 0.1), at(F, u, 1.62, -D + 0.1), at(F, u + 0.14, 1.62, -D + 0.1), at(F, u + 0.14, 1.5, -D + 0.1)], "fine"); }
    // menu board (no text: ruled lines only)
    pen.poly(rect(F, 1.2, 3.4, 1.7, 2.6, -D + 0.05), "fine", true);
    for (let v = 1.85; v < 2.5; v += 0.14) pen.seg(at(F, 1.4, v, -D + 0.05), at(F, 2.6 + ((v * 7) % 0.6), v, -D + 0.05), "guide");
    box(pen, F, 4.0, 10.0, 0, 0.92, -D + 0.1, -D + 0.75, "fine"); // back counter
    box(pen, F, 6.9, 8.3, 0.92, 1.5, -D + 0.25, -D + 0.75, "fine"); // espresso machine
    for (const u of [7.15, 7.55, 7.95]) pen.seg(at(F, u, 1.22, -D + 0.75), at(F, u, 1.12, -D + 0.85), "fine");
    box(pen, F, 8.6, 8.95, 0.92, 1.45, -D + 0.35, -D + 0.7, "fine"); // grinder
    box(pen, F, 4.6, 9.6, 0, 1.02, -4.3, -3.55, "feat"); // front counter
    box(pen, F, 7.0, 8.6, 1.02, 1.38, -4.2, -3.7, "fine"); // pastry case
    box(pen, F, 5.3, 5.6, 1.02, 1.14, -3.9, -3.65, "fine"); // payment terminal (lit by FinancialTransaction)
    for (const u of [5.5, 7.0, 8.6]) pendant(pen, F, u, -3.9, ceil, 0.9);
    for (const [u, w] of [[1.5, -1.3], [3.2, -1.3], [1.6, -3.0]] as [number, number][]) { chair(pen, F, u + 0.55, w, -1); roundTable(pen, F, u, w); chair(pen, F, u - 0.55, w, 1); }
  } else if (b.ground === "grocery") {
    const D = 14;
    room(pen, F, 0.3, L - 0.3, D, ceil);
    box(pen, F, 1.2, L - 1, 0, 2.1, -D + 0.2, -D + 0.9, "fine"); // chillers
    for (let u = 1.6; u < L - 1.2; u += 1.1) pen.seg(at(F, u, 0.15, -D + 0.9), at(F, u, 1.95, -D + 0.9), "guide");
    for (let k = 0; k < 4; k++) {
      const u0 = 5.6 + k * 2.4;
      if (u0 > L - 1.5) break;
      box(pen, F, u0, u0 + 0.8, 0, 1.9, -11.5, -3.6, "fine");
      for (const v of [0.35, 0.75, 1.15, 1.55]) { pen.seg(at(F, u0, v, -3.6), at(F, u0, v, -11.5), "guide"); products(pen, F, u0, -11.3, -3.8, v + 0.02, px, b.seed * 10 + k * 7 + v * 3); }
      box(pen, F, u0 - 0.1, u0 + 0.9, 1.9, 2.05, -11.6, -3.5, "fine");
    }
    box(pen, F, 1.0, 4.0, 0, 0.95, -2.5, -1.8, "feat"); // checkout
    box(pen, F, 2.6, 3.0, 0.95, 1.25, -2.4, -2.05, "fine"); // register
    box(pen, F, 1.4, 1.7, 0.95, 1.07, -2.25, -2.0, "fine"); // terminal
    for (let i = 0; i < 4; i++) box(pen, F, 4.4, 4.9 - i * 0.01, i * 0.11, i * 0.11 + 0.28, -1.4, -0.9, "fine"); // basket stack
    for (let u = 2; u < L - 1; u += 3) pen.seg(at(F, u, ceil - 0.05, -2), at(F, u, ceil - 0.05, -12), "fine"); // strip lights
  } else if (b.ground === "restaurant") {
    const D = 11;
    room(pen, F, 0.3, L - 0.3, D, ceil, !!b.corner);
    box(pen, F, 1.0, L - 1.0, 0, 1.08, -D + 1.0, -D + 1.7, "fine"); // bar
    for (const v of [1.6, 2.1]) pen.seg(at(F, 1, v, -D + 0.05), at(F, L - 1, v, -D + 0.05), "fine");
    for (let u = 1.2; u < L - 1.2; u += 0.22) pen.poly([at(F, u, 1.6, -D + 0.1), at(F, u, 1.88, -D + 0.1), at(F, u + 0.05, 1.95, -D + 0.1)], "guide");
    for (let u = 2; u < L - 2; u += 1.3) { pen.seg(at(F, u, 0, -D + 2.2), at(F, u, 0.7, -D + 2.2), "fine"); pen.poly([at(F, u - 0.17, 0.7, -D + 2.2), at(F, u + 0.17, 0.7, -D + 2.2)], "fine"); }
    for (const [u, w] of [[2.4, -2.0], [5.0, -2.0], [7.6, -2.0], [3.6, -4.6], [6.4, -4.6], [10, -2]] as [number, number][]) {
      if (u > L - 1) continue;
      box(pen, F, u - 0.42, u + 0.42, 0.72, 0.76, w - 0.42, w + 0.42, "fine");
      pen.seg(at(F, u, 0, w), at(F, u, 0.72, w), "fine");
      chair(pen, F, u, w - 0.7, 1); chair(pen, F, u, w + 0.7, -1);
    }
    for (let u = 2; u < L - 1; u += 2.6) pendant(pen, F, u, -3.2, ceil, 1.0);
  } else if (b.ground === "retail") {
    const D = 9;
    room(pen, F, 0.3, L - 0.3, D, ceil);
    for (const w of [-3, -5.5]) {
      pen.seg(at(F, 1.2, 1.6, w), at(F, L - 1.6, 1.6, w), "fine");
      for (const u of [1.2, L - 1.6]) pen.seg(at(F, u, 0, w), at(F, u, 1.6, w), "fine");
      for (let u = 1.5; u < L - 1.8; u += 0.28) pen.poly([at(F, u, 1.6, w), at(F, u - 0.12, 1.48, w), at(F, u - 0.12, 0.9, w), at(F, u + 0.12, 0.9, w), at(F, u + 0.12, 1.48, w), at(F, u, 1.6, w)], "guide");
    }
    box(pen, F, 1.5, 3.4, 0, 0.8, -1.8, -1.0, "fine");
    box(pen, F, L - 3.2, L - 1.2, 0, 1.0, -D + 1.0, -D + 1.6, "fine"); // cash desk
  } else if (b.ground === "lobby" || b.ground === "bank" || b.ground === "service") {
    const D = 10;
    room(pen, F, 0.3, L - 0.3, D, ceil + 0.6);
    const uc = Math.min(L / 2, (b.door ?? L / 2) + 3);
    box(pen, F, uc - 1.8, uc + 1.8, 0, 1.05, -D + 2.6, -D + 3.3, "feat"); // reception / counter
    if (b.ground === "service") for (let u = uc - 1.8; u <= uc + 1.8; u += 1.2) box(pen, F, u - 0.02, u + 0.02, 1.05, 1.9, -D + 2.6, -D + 3.3, "fine");
    for (const u of [uc - 3.4, uc + 3.4]) { cylinder(pen, at(F, u, 0, -1.6), 0.28, 0.5, "fine", 10); for (let k = 0; k < 5; k++) pen.seg(at(F, u, 0.5, -1.6), at(F, u + 0.4 * Math.cos(k * 1.3), 1.2 + 0.2 * (k % 2), -1.6 + 0.3 * Math.sin(k * 1.3)), "fine"); }
    for (const u of [uc - 1.1, uc + 1.1]) pen.poly(rect(F, u - 0.5, u + 0.5, 0, 2.3, -D + 0.05), "fine", true); // lift doors
  } else if (b.ground === "resEntry") {
    const D = 4;
    const u = b.door ?? 3;
    room(pen, F, u - 1.2, u + 1.2, D, 3.0);
    pen.poly(rect(F, u - 0.6, u + 0.6, 0, 0.9, -D + 0.05), "fine", true); // mailboxes
    for (let v = 0.3; v < 0.9; v += 0.3) pen.seg(at(F, u - 0.6, v, -D + 0.05), at(F, u + 0.6, v, -D + 0.05), "guide");
  }
};

// ----------------------------------------------------------------------------- Storefront (ground floor)
const storefront = (pen: Pen, pin: Pen, b: BSpec, F: Frame, L: number, px: number, doors: DoorSpec[], doorAt?: number): V3[][] => {
  const gf = gfH(b);
  const holes: V3[][] = [];
  const shop = b.ground === "cafe" || b.ground === "grocery" || b.ground === "restaurant" || b.ground === "retail";
  const door = doorAt ?? b.door ?? L / 2;
  // base plinth and sign band
  pen.seg(at(F, 0, gf, 0), at(F, L, gf, 0), "feat");
  pen.seg(at(F, 0, gf - 0.12, 0), at(F, L, gf - 0.12, 0), "fine");
  if (b.ground === "plain" || px < 2.5) {
    const nb = Math.max(1, Math.round(L / 3));
    for (let i = 0; i < nb; i++) { const u0 = (i * L) / nb + 0.5, u1 = ((i + 1) * L) / nb - 0.5; windowGrid(pen, F, u0, u1, 0.9, 3.4, { px, panes: [3, 2] }); }
    return holes;
  }
  if (b.ground === "resEntry") {
    // punched windows either side of a stepped entrance with a canopy
    const nb = Math.max(2, Math.round(L / 3));
    for (let i = 0; i < nb; i++) {
      const u0 = (i * L) / nb + 0.6, u1 = ((i + 1) * L) / nb - 0.6;
      if (door > u0 - 0.9 && door < u1 + 0.9) continue;
      windowGrid(pen, F, u0, u1, 1.4, 3.6, { px, panes: [2, 3], sill: true, lintel: true });
    }
    const d0 = door - 0.65, d1 = door + 0.65;
    holes.push(rect(F, d0, d1, 0.48, 2.85));
    pen.poly(rect(F, d0 - 0.22, d1 + 0.22, 0.48, 3.12), "feat", true);
    pen.poly([at(F, d0 - 0.22, 3.12), at(F, door, 3.5), at(F, d1 + 0.22, 3.12)], "fine");
    for (let k = 0; k < 3; k++) box(pen, F, d0 - 0.5 + k * 0.08, d1 + 0.5 - k * 0.08, k * 0.16, (k + 1) * 0.16, 0, 1.2 - k * 0.32, "fine"); // steps
    box(pen, F, d0 - 0.9, d1 + 0.9, 3.4, 3.55, 0, 1.4, "feat"); // canopy
    for (const u of [d0 - 0.55, d1 + 0.55]) { box(pen, F, u - 0.08, u + 0.08, 2.2, 2.55, 0, 0.18, "fine"); }
    doors.push({ id: b.id, F, u: door, w: 1.3, h: 2.37, hinge: 1 });
    // treat door as at street level for people (stairs)
    return holes;
  }
  // shopfront: piers, stall riser, transom, sign band, door
  const nb = Math.max(2, Math.round(L / 3.4));
  const top = gf - 1.05;
  for (let i = 0; i <= nb; i++) { const u = (i * L) / nb; box(pen, F, Math.max(0, u - 0.22), Math.min(L, u + 0.22), 0, gf - 0.05, 0, 0.12, "feat", true); }
  pen.poly(rect(F, 0.4, L - 0.4, top + 0.18, gf - 0.25, 0.04), "fine", true); // sign band (blank)
  for (let i = 0; i < nb; i++) {
    const u0 = (i * L) / nb + 0.22, u1 = ((i + 1) * L) / nb - 0.22;
    const hasDoor = door > u0 && door < u1;
    if (hasDoor) {
      const d0 = door - 0.7, d1 = door + 0.7;
      if (d0 - u0 > 0.4) { holes.push(rect(F, u0, d0 - 0.06, 0.45, top)); pen.poly(rect(F, u0, d0 - 0.06, 0.45, top), "win", true); }
      if (u1 - d1 > 0.4) { holes.push(rect(F, d1 + 0.06, u1, 0.45, top)); pen.poly(rect(F, d1 + 0.06, u1, 0.45, top), "win", true); }
      holes.push(rect(F, d0, d1, 0, 2.5));
      holes.push(rect(F, d0, d1, 2.6, top));
      pen.poly(rect(F, d0, d1, 0, top), "feat", true);
      pen.seg(at(F, d0, 2.55), at(F, d1, 2.55), "win");
      doors.push({ id: doorAt !== undefined ? `${b.id}:front` : b.id, F, u: door, w: 1.4, h: 2.5, hinge: -1 });
    } else {
      holes.push(rect(F, u0, u1, 0.45, top));
      pen.poly(rect(F, u0, u1, 0.45, top), "win", true);
      if (px > 6) { pen.seg(at(F, u0, top - 0.5), at(F, u1, top - 0.5), "fine"); const m = (u0 + u1) / 2; pen.seg(at(F, m, 0.45), at(F, m, top - 0.5), "fine"); }
    }
    if (px > 6) pen.poly(rect(F, u0, u1, 0.08, 0.4, 0.02), "fine", true); // stall riser panel
  }
  // blade sign with a small pictogram (no lettering)
  if (shop && px > 6) {
    const u = L - 0.9;
    pen.seg(at(F, u, gf - 0.1, 0), at(F, u, gf - 0.1, 0.9), "fine");
    const plate = (w: number, v: number): V3 => at(F, u, v, w);
    pen.fill([plate(0.2, gf - 0.15), plate(0.85, gf - 0.15), plate(0.85, gf - 0.8), plate(0.2, gf - 0.8)]);
    pen.poly([plate(0.2, gf - 0.15), plate(0.85, gf - 0.15), plate(0.85, gf - 0.8), plate(0.2, gf - 0.8)], "fine", true);
    const ic = (pts: [number, number][]) => pen.poly(pts.map(([w, v]) => plate(0.525 + w * 0.22, gf - 0.475 + v * 0.22)), "fine");
    if (b.ground === "cafe") { ic([[-0.6, 0.5], [-0.5, -0.5], [0.4, -0.5], [0.5, 0.5], [-0.6, 0.5]]); ic([[0.45, 0.3], [0.8, 0.2], [0.8, -0.1], [0.42, -0.2]]); ic([[-0.2, 0.7], [-0.1, 0.95]]); ic([[0.15, 0.7], [0.25, 0.95]]); }
    if (b.ground === "grocery") { ic([[-0.8, 0.3], [0.8, 0.3], [0.5, -0.6], [-0.5, -0.6], [-0.8, 0.3]]); ic([[-0.4, 0.3], [0, 0.85], [0.4, 0.3]]); }
    if (b.ground === "restaurant") { ic([[-0.3, 0.8], [-0.3, -0.8]]); ic([[-0.5, 0.8], [-0.5, 0.2], [-0.1, 0.2], [-0.1, 0.8]]); ic([[0.35, 0.8], [0.35, -0.8]]); ic([[0.35, 0.8], [0.6, 0.4], [0.35, 0.1]]); }
    if (b.ground === "retail") { ic([[-0.6, 0.5], [0.6, 0.5], [0.5, -0.7], [-0.5, -0.7], [-0.6, 0.5]]); ic([[-0.25, 0.5], [-0.25, 0.8], [0.25, 0.8], [0.25, 0.5]]); }
  }
  void pin;
  return holes;
};

/** Awning with stripes and scalloped valance (drawn in the protrusion layer). */
const awning = (pen: Pen, F: Frame, u0: number, u1: number, vTop: number, out: number, drop: number, px: number) => {
  const vB = vTop - drop;
  const P = (u: number, v: number, w: number) => at(F, u, v, w);
  pen.face([P(u0, vTop, 0), P(u1, vTop, 0), P(u1, vB, out), P(u0, vB, out)], [0, 1, 0], "feat");
  pen.face([P(u0, vB, out), P(u1, vB, out), P(u1, vB - 0.28, out), P(u0, vB - 0.28, out)], [-F.U[0] * 0 + F.N[0], 0, F.N[2]], "feat");
  const s = Math.max(0.45, 4 / px);
  for (let u = u0 + s; u < u1 - 0.1; u += s) { pen.seg(P(u, vTop, 0), P(u, vB, out), "fine"); }
  if (px > 5) {
    const pts: V3[] = [];
    const n = Math.max(4, Math.round((u1 - u0) / 0.45));
    for (let i = 0; i <= n * 4; i++) { const k = i / (n * 4); pts.push(P(u0 + (u1 - u0) * k, vB - 0.28 - 0.08 * Math.abs(Math.sin(Math.PI * k * n)), out)); }
    pen.poly(pts, "fine");
  }
  for (const u of [u0, u1]) pen.face([P(u, vTop, 0), P(u, vB, out), P(u, vB - 0.28, out), P(u, vB - 0.28, 0.05)], [F.U[0] * (u === u0 ? -1 : 1), 0, F.U[2] * (u === u0 ? -1 : 1)], "fine");
};

// ----------------------------------------------------------------------------- upper floors
const upper = (pen: Pen, prot: Pen, b: BSpec, F: Frame, L: number, H: number, px: number, isFront: boolean, wins: WinSpec[]) => {
  const gf = gfH(b), fh = flH(b);
  const rnd = mulberry32(b.seed * 97 + (isFront ? 5 : 0));
  const nb = Math.max(1, Math.round(L / (b.style === "office" ? 1.6 : 3.3)));
  const bw = L / nb;
  const openSet = new Set<string>();
  if (!isFront && b.openWins) { const r2 = mulberry32(b.seed * 13); for (let k = 0; k < b.openWins; k++) openSet.add(`${1 + Math.floor(r2() * Math.min(3, b.floors - 1))}:${Math.floor(r2() * nb)}`); }
  const bal: (() => void)[] = [];
  for (let f = 0; f < b.floors; f++) {
    const v0 = gf + f * fh;
    if (px > 2.5 && b.style !== "office") pen.seg(at(F, 0, v0, 0), at(F, L, v0, 0), "fine");
    for (let i = 0; i < nb; i++) {
      const c = (i + 0.5) * bw;
      const key = `${f}:${i}`;
      if (b.style === "classic") {
        const w = Math.min(1.35, bw * 0.48), top = f === b.floors - 1 ? 1.5 : 1.95;
        windowGrid(pen, F, c - w / 2, c + w / 2, v0 + 0.85, v0 + 0.85 + top, { px, panes: [2, 3], sill: true, lintel: true, key: true });
        if (openSet.has(key)) wins.push({ id: b.id, F, u0: c - w / 2, u1: c + w / 2, v0: v0 + 0.85, v1: v0 + 0.85 + top, floor: f, room: wins.length });
        if (f === 0 && i % 2 === 0 && px > 4) bal.push(() => balcony(prot, F, c - w / 2 - 0.25, c + w / 2 + 0.25, v0 + 0.85, 0.45, px));
      } else if (b.style === "balcony") {
        const w = Math.min(2.0, bw * 0.62);
        windowGrid(pen, F, c - w / 2, c + w / 2, v0 + 0.12, v0 + 2.55, { px, panes: [2, 2], transom: 0.45 });
        if (openSet.has(key)) wins.push({ id: b.id, F, u0: c - w / 2, u1: c + w / 2, v0: v0 + 0.12, v1: v0 + 2.55, floor: f, room: wins.length });
        if ((i + f) % 2 === 0 && px > 2) bal.push(() => balcony(prot, F, c - bw * 0.46, c + bw * 0.46, v0 + 0.12, 1.25, px, (b.seed + i) % 3 === 0));
      } else if (b.style === "brick") {
        const w = Math.min(1.25, bw * 0.45);
        windowGrid(pen, F, c - w / 2, c + w / 2, v0 + 0.8, v0 + 2.6, { px, panes: [2, 2], sill: true, arch: true });
        if (openSet.has(key)) wins.push({ id: b.id, F, u0: c - w / 2, u1: c + w / 2, v0: v0 + 0.8, v1: v0 + 2.6, floor: f, room: wins.length });
      } else if (b.style === "office") {
        if (i === 0) {
          pen.seg(at(F, 0, v0, 0), at(F, L, v0, 0), "feat");
          if (px > 3) pen.seg(at(F, 0, v0 + 0.95, 0), at(F, L, v0 + 0.95, 0), "win");
        }
        if (px > 3) pen.seg(at(F, i * bw, v0 + 0.95, 0), at(F, i * bw, v0 + fh, 0), "fine");
        if (i % 2 === 0 && px > 2.5 && f === 0) bal.push(() => box(prot, F, i * bw - 0.06, i * bw + 0.06, gf, H - 0.3, 0, 0.45, "fine"));
      } else {
        // modern: varied punched openings, some deep loggias
        const w = bw * (0.35 + 0.35 * rnd());
        const off = (rnd() - 0.5) * (bw - w) * 0.6;
        const loggia = rnd() < 0.18 && px > 4;
        windowGrid(pen, F, c + off - w / 2, c + off + w / 2, v0 + 0.4, v0 + 2.7, { px, panes: [Math.max(1, Math.round(w / 0.9)), 1], recess: loggia ? 0.9 : 0.2 });
        if (loggia) bal.push(() => { const P = (u: number, v: number) => at(F, u, v, 0.0); prot.poly([P(c + off - w / 2, v0 + 1.4), P(c + off + w / 2, v0 + 1.4)], "fine"); });
      }
    }
  }
  if (b.style === "office") pen.seg(at(F, L, gf, 0), at(F, L, H, 0), "fine");
  // cornice / parapet
  if (b.style === "classic") {
    box(prot, F, -0.1, L + 0.1, H - 0.55, H - 0.25, 0, 0.42, "feat");
    if (px > 6) for (let u = 0.1; u < L; u += Math.max(0.3, 3 / px)) prot.seg(at(F, u, H - 0.55, 0.3), at(F, u, H - 0.68, 0.3), "fine");
    pen.seg(at(F, 0, gf + 0.18, 0.0), at(F, L, gf + 0.18, 0.0), "feat");
  } else if (b.style === "brick") {
    box(prot, F, -0.05, L + 0.05, H - 0.35, H - 0.1, 0, 0.22, "feat");
    if (px > 6) for (let v = gf + 0.5; v < H - 0.4; v += 0.75) pen.seg(at(F, 0, v, 0), at(F, Math.min(L, 0.6), v, 0), "guide");
  } else if (b.style === "balcony" || b.style === "modern") {
    pen.seg(at(F, 0, H - 0.5, 0), at(F, L, H - 0.5, 0), "fine");
  }
  for (const f of bal.reverse()) f(); // far-to-near ordering is handled by u order along view; good enough per facade
};

// ----------------------------------------------------------------------------- roof furniture (behind the facade)
const roof = (pen: Pen, b: BSpec, H: number) => {
  const F = streetFrame(b);
  roofPlane(pen, b, H);
  const L = b.z1 - b.z0;
  for (const r of b.roof ?? []) {
    if (r === "tank") { const c = at(F, L * 0.65, H, -6); for (const [a, d] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) pen.seg([c[0] + a, H, c[2] + d], [c[0] + a * 0.8, H + 2.2, c[2] + d * 0.8], "fine"); cylinder(pen, [c[0], H + 2.2, c[2]], 1.3, 2.4, "feat"); pen.poly([[c[0] - 1.3, H + 4.6, c[2]], [c[0], H + 5.4, c[2]], [c[0] + 1.3, H + 4.6, c[2]]], "fine"); }
    if (r === "ac") for (const k of [0, 1]) box(pen, F, L * 0.3 + k * 1.6, L * 0.3 + k * 1.6 + 1.2, H, H + 1.1, -4.5, -3.3, "fine");
    if (r === "antenna") { const c = at(F, L * 0.5, H, -5); pen.seg(c, [c[0], H + 7, c[2]], "fine"); for (const y of [H + 3, H + 5]) pen.seg([c[0] - 0.6, y, c[2]], [c[0] + 0.6, y, c[2]], "fine"); }
    if (r === "pergola" || r === "garden") {
      for (const [u, w] of [[1, -1], [L * 0.45, -1], [1, -4], [L * 0.45, -4]] as [number, number][]) pen.seg(at(F, u, H + 0.9, w), at(F, u, H + 3.1, w), "fine");
      if (r === "pergola") for (let u = 1; u <= L * 0.45; u += 0.6) pen.seg(at(F, u, H + 3.1, -0.8), at(F, u, H + 3.1, -4.2), "fine");
      pen.poly([at(F, 1, H + 3.1, -1), at(F, L * 0.45, H + 3.1, -1), at(F, L * 0.45, H + 3.1, -4), at(F, 1, H + 3.1, -4)], "fine", true);
      for (let u = L * 0.55; u < L - 1; u += 1.4) { const c = at(F, u, H + 0.9, -0.9); const ppx = pen.ppm(c); const pts: [number, number][] = []; const s = scr(pen.cam, toCam(pen.cam, [c[0], c[1] + 0.5, c[2]])); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; const rr = 0.55 * ppx * (1 + 0.12 * Math.sin(k * 3)); pts.push([s[0] + rr * Math.cos(a), s[1] + rr * 0.85 * Math.sin(a)]); } pen.fillScreen(pts); pen.lineScreen(pts, "fine", pen.depthOf(c), true); }
    }
  }
};
/** Roof plane with parapet, drawn after the walls (visible from the elevated camera). */
const roofPlane = (pen: Pen, b: BSpec, H: number) => {
  const F = streetFrame(b), L = b.z1 - b.z0, D = b.depth;
  const P = (u: number, w: number, y: number) => at(F, u, y, w);
  const outer = [P(0, 0, H + 0.9), P(L, 0, H + 0.9), P(L, -D, H + 0.9), P(0, -D, H + 0.9)];
  if (!pen.face(outer, [0, 1, 0], "main")) return;
  const i = 0.35;
  const inner = [P(i, -i, H + 0.9), P(L - i, -i, H + 0.9), P(L - i, -D + i, H + 0.9), P(i, -D + i, H + 0.9)];
  pen.poly(inner, "fine", true);
  const low = [P(i, -i, H), P(L - i, -i, H), P(L - i, -D + i, H), P(i, -D + i, H)];
  const px = pen.ppm(P(L / 2, -D / 2, H));
  if (px > 2.5) { pen.poly(low, "guide", true); for (let k = 0; k < 4; k++) pen.seg(inner[k], low[k], "guide"); }
  if (px < 1.6) return;
  const rnd = mulberry32(b.seed * 31 + 7);
  // stair bulkhead and skylights on every roof
  const bu = L * (0.2 + 0.5 * rnd()), bw = -D * (0.3 + 0.4 * rnd());
  box(pen, F, bu, Math.min(L - 0.8, bu + 2.6), H, H + 2.6, bw - 2.2, bw, "feat");
  if (px > 3) for (let k = 0; k < 2; k++) { const u = L * (0.15 + 0.6 * rnd()), w = -D * (0.2 + 0.6 * rnd()); box(pen, F, u, Math.min(L - 0.6, u + 1.6), H, H + 0.45, w - 1.1, w, "fine"); }
};
// ----------------------------------------------------------------------------- ArchitecturalBuilding
export const drawBuilding = (cam: Cam, b: BSpec): BuildingDraw => {
  const H = heightOf(b);
  const L = b.z1 - b.z0;
  const SF = streetFrame(b), FF = frontFrame(b);
  const backPen = new Pen(cam), inPen = new Pen(cam), pen = new Pen(cam), prot = new Pen(cam);
  const pxS = pen.ppm(at(SF, L * 0.5, H * 0.4, 0));
  const doors: DoorSpec[] = [], wins: WinSpec[] = [];
  void backPen;
  // ---------- front face (normal -z): drawn first, may be hidden by nearer neighbours (painter)
  const pxF = pen.ppm(at(FF, 2, H * 0.4, 0));
  const frontHoles: V3[][] = [];
  const frontPoly = [at(FF, 0, 0), at(FF, b.depth, 0), at(FF, b.depth, H + 0.9), at(FF, 0, H + 0.9)];
  const frontVisible = pen.depthOf(at(FF, 1, 1)) > 0 && b.z0 > pen.cam.pos[2];
  const fpen = new Pen(cam);
  if (frontVisible) {
    const Lf = Math.min(b.depth, 16);
    if (b.corner) {
      frontHoles.push(...storefront(fpen, inPen, b, FF, Lf, pxF, doors, b.corner));
      awning(prot, FF, 0.3, Lf - 0.3, gfH(b) - 0.95, 1.7, 0.75, pxF);
    } else {
      fpen.seg(at(FF, 0, gfH(b)), at(FF, b.depth, gfH(b)), "feat");
      const nb = Math.round(Lf / 3.2);
      for (let i = 0; i < nb; i++) windowGrid(fpen, FF, i * 3.2 + 0.6, i * 3.2 + 2.6, 0.8, gfH(b) - 1.2, { px: pxF, panes: [3, 2] });
    }
    upper(fpen, prot, b, FF, Lf, H, pxF, true, wins);
    fpen.poly(frontPoly, "main", true);
  }
  pen.layer();
  // ---------- street facade
  const holes: V3[][] = [];
  const sfHoles = storefront(pen, inPen, b, SF, L, pxS, doors);
  holes.push(...sfHoles);
  upper(pen, prot, b, SF, L, H, pxS, false, wins);
  for (const w of wins) holes.push(rect(w.F, w.u0, w.u1, w.v0, w.v1));
  // office: show three lit floors as open ribbons
  const office = b.style === "office" && pxS > 3;
  if (office) for (let f = 0; f < 3; f++) { const v0 = gfH(b) + f * flH(b); holes.push(rect(SF, 0.15, L - 0.15, v0 + 0.95, v0 + flH(b) - 0.05)); }
  // paper fill with holes goes under the facade lines: put it at the start of this layer
  const facade = [at(SF, 0, 0), at(SF, L, 0), at(SF, L, H + 0.9), at(SF, 0, H + 0.9)];
  const tmp = new Pen(cam);
  if (frontVisible) tmp.fill(frontPoly, frontHoles);
  tmp.fill(facade, holes);
  tmp.poly(facade, "main", true);
  // interiors
  interior(inPen, b, SF, L, pxS);
  if (office) for (let f = 0; f < 3; f++) officeFloor(inPen, SF, L, gfH(b) + f * flH(b), flH(b));
  for (const w of wins) residentialRoom(inPen, w);
  // awnings and shop extras in the protrusion layer
  if (pxS > 2 && (b.ground === "cafe" || b.ground === "restaurant" || b.ground === "grocery")) awning(prot, SF, 0.3, L - 0.3, gfH(b) - 0.95, b.ground === "grocery" ? 1.5 : 1.9, 0.75, pxS);
  if (b.ground === "grocery" && pxS > 4) for (let u = 6.5; u < L - 1.5; u += 1.9) { box(prot, SF, u, u + 1.6, 0, 0.55, 0.1, 0.8, "fine"); box(prot, SF, u + 0.1, u + 1.5, 0.55, 0.85, 0.15, 0.75, "fine"); for (let k = 0; k < 5; k++) prot.seg(at(SF, u + 0.2 + k * 0.28, 0.85, 0.2), at(SF, u + 0.3 + k * 0.28, 0.9, 0.7), "fine"); }
  if ((b.ground === "lobby" || b.ground === "bank") && pxS > 2) box(prot, SF, (b.door ?? L / 2) - 2.2, (b.door ?? L / 2) + 2.2, gfH(b) - 1.0, gfH(b) - 0.8, 0, 2.2, "feat");
  // assemble: tmp's fill/outline first, then facade linework
  roof(prot, b, H);
  const facadeLayers = [...tmp.out(), ...fpen.out(), ...pen.out()];
  const clip = [...holes, ...frontHoles].map((h) => inPen.ring(h)).join("");
  return { b, back: backPen.out(), interior: inPen.out(), clip, front: facadeLayers, over: prot.out(), doors, wins, streetF: SF, frontF: FF, H };
};

const officeFloor = (pen: Pen, F: Frame, L: number, v0: number, fh: number) => {
  const D = 10, ceil = v0 + fh - 0.05;
  const P = (u: number, v: number, w: number) => at(F, u, v, w);
  pen.fill([P(0.15, v0 + 0.95, -0.1), P(L - 0.15, v0 + 0.95, -0.1), P(L - 0.15, ceil, -0.1), P(0.15, ceil, -0.1)].map((p, i) => i < 2 ? p : p));
  pen.fill([P(0.15, v0, -D), P(L - 0.15, v0, -D), P(L - 0.15, ceil, -D), P(0.15, ceil, -D)]);
  pen.fill([P(0.15, ceil, -0.2), P(L - 0.15, ceil, -0.2), P(L - 0.15, ceil, -D), P(0.15, ceil, -D)]);
  pen.fill([P(0.15, v0, -0.2), P(L - 0.15, v0, -0.2), P(L - 0.15, v0, -D), P(0.15, v0, -D)]);
  pen.poly([P(0.15, v0, -D), P(L - 0.15, v0, -D), P(L - 0.15, ceil, -D), P(0.15, ceil, -D)], "fine", true);
  for (let u = 1.2; u < L - 1; u += 3.2) {
    box(pen, F, u, u + 1.6, v0 + 0.72, v0 + 0.76, -3.2, -2.4, "fine"); // desk
    box(pen, F, u + 0.5, u + 1.1, v0 + 0.76, v0 + 1.15, -3.15, -3.1, "fine"); // monitor
    box(pen, F, u - 0.05, u + 1.65, v0, v0 + 1.25, -3.3, -3.25, "guide"); // partition
  }
  for (let u = 2; u < L - 1; u += 3.6) pen.seg(P(u - 0.6, ceil - 0.05, -2), P(u + 0.6, ceil - 0.05, -2), "fine");
};
const residentialRoom = (pen: Pen, w: WinSpec) => {
  const F = w.F, D = 4;
  const P = (u: number, v: number, d: number) => at(F, u, v, d);
  const a = w.u0 - 1.2, c = w.u1 + 1.2, v0 = w.v0 - 0.85 < 0 ? w.v0 : w.v0 - 0.85, v1 = v0 + 2.9;
  pen.fill([P(a, v0, -D), P(c, v0, -D), P(c, v1, -D), P(a, v1, -D)]);
  pen.fill([P(a, v0, -0.15), P(c, v0, -0.15), P(c, v0, -D), P(a, v0, -D)]);
  pen.fill([P(a, v1, -0.15), P(c, v1, -0.15), P(c, v1, -D), P(a, v1, -D)]);
  pen.fill([P(a, v0, -0.15), P(a, v0, -D), P(a, v1, -D), P(a, v1, -0.15)]);
  pen.fill([P(c, v0, -0.15), P(c, v0, -D), P(c, v1, -D), P(c, v1, -0.15)]);
  pen.poly([P(a, v0, -D), P(c, v0, -D), P(c, v1, -D), P(a, v1, -D)], "fine", true);
  const m = (w.u0 + w.u1) / 2 + (w.room % 2 ? 0.6 : -0.6);
  pen.poly([P(m - 0.4, v0 + 1.3, -D + 0.02), P(m + 0.4, v0 + 1.3, -D + 0.02), P(m + 0.4, v0 + 1.9, -D + 0.02), P(m - 0.4, v0 + 1.9, -D + 0.02)], "fine", true); // picture
  pen.seg(P(m + 1.0, v0, -D + 0.6), P(m + 1.0, v0 + 1.5, -D + 0.6), "fine"); // floor lamp
  pen.poly([P(m + 0.82, v0 + 1.5, -D + 0.6), P(m + 1.18, v0 + 1.5, -D + 0.6), P(m + 1.1, v0 + 1.75, -D + 0.6), P(m + 0.9, v0 + 1.75, -D + 0.6)], "fine", true);
  for (const u of [w.u0 + 0.1, w.u1 - 0.1]) { const pts: V3[] = []; for (let k = 0; k <= 8; k++) pts.push(P(u + 0.06 * Math.sin(k * 1.7), w.v1 - (k / 8) * (w.v1 - w.v0), -0.3)); pen.poly(pts, "guide"); } // curtains
};

// ----------------------------------------------------------------------------- civic building at the end of the avenue
/** An original civic hall: podium, colonnade, pediment, drum and dome with lantern, framing the vanishing point. */
export const drawCivic = (cam: Cam): Layer[] => {
  const pen = new Pen(cam);
  const z = 300, W = 30, D = 30, Hc = 17;
  const F: Frame = { o: [-W, 0, z], U: [1, 0, 0], N: [0, 0, -1] };
  // wings
  for (const [u0, u1, h] of [[-26, 0, 14], [2 * W, 2 * W + 26, 14]] as [number, number, number][]) {
    box(pen, F, u0, u1, 0, h, -D + 6, 0, "feat");
    for (let u = u0 + 2; u < u1 - 1; u += 3) for (const v of [2, 6.5, 10]) pen.poly(rect(F, u, u + 1.4, v, v + 2.6, 0.01), "fine", true);
  }
  box(pen, F, 0, 2 * W, 0, Hc, -D, 0, "main");
  // podium steps
  for (let k = 0; k < 6; k++) box(pen, F, 6 - k * 0.6, 2 * W - 6 + k * 0.6, k * 0.4, (k + 1) * 0.4, 0, 6 - k * 0.9, "fine");
  // colonnade
  for (let i = 0; i < 10; i++) { const u = 9 + i * ((2 * W - 18) / 9); cylinder(pen, at(F, u, 2.4, 2.2), 0.55, Hc - 4.4, "fine", 12); }
  box(pen, F, 7, 2 * W - 7, Hc - 2, Hc, 0, 3, "feat"); // entablature
  pen.face([at(F, 7, Hc, 3), at(F, 2 * W - 7, Hc, 3), at(F, W, Hc + 5.5, 3)], [0, 0, -1], "feat");
  pen.poly([at(F, 9, Hc + 0.6, 3.05), at(F, 2 * W - 9, Hc + 0.6, 3.05), at(F, W, Hc + 4.6, 3.05)], "fine", true);
  for (let u = 9; u < 2 * W - 9; u += 2.4) pen.poly(rect(F, u, u + 1.2, 2.8, 2.8 + 8, -0.4), "guide", true);
  // drum and dome
  const c: V3 = [0, Hc, z + D / 2];
  cylinder(pen, c, 10, 6, "feat", 28);
  for (let i = 0; i < 16; i++) { const a = Math.PI * (1 + i / 16); pen.seg([c[0] + 10.02 * Math.cos(a), Hc + 1, c[2] + 10.02 * Math.sin(a)], [c[0] + 10.02 * Math.cos(a), Hc + 5, c[2] + 10.02 * Math.sin(a)], "fine"); }
  const dome: [number, number][] = [];
  const sc = (p: V3) => scr(cam, toCam(cam, p));
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; dome.push(sc([c[0] + 10.6 * Math.cos(a), Hc + 6 + 9 * Math.sin(a), c[2]])); }
  pen.fillScreen(dome);
  pen.lineScreen(dome, "feat", pen.depthOf(c));
  for (const k of [0.35, 0.7]) { const rib: [number, number][] = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; rib.push(sc([c[0] + 10.6 * k * Math.cos(a), Hc + 6 + 9 * Math.sin(Math.acos(Math.max(-1, Math.min(1, k * Math.cos(a))))) * 1, c[2] - 10.6 * Math.sqrt(Math.max(0, 1 - k * k)) * 0.0])); } void rib; }
  for (const fr of [-0.66, -0.33, 0, 0.33, 0.66]) { const pts: [number, number][] = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); const r = 10.6 * Math.cos(a); pts.push(sc([c[0] + r * fr, Hc + 6 + 9 * Math.sin(a), c[2] - r * Math.sqrt(1 - fr * fr)])); } pen.lineScreen(pts, "fine", pen.depthOf(c)); }
  cylinder(pen, [c[0], Hc + 15, c[2]], 1.4, 3, "fine", 12);
  pen.seg([c[0], Hc + 18, c[2]], [c[0], Hc + 21, c[2]], "fine");
  return pen.out();
};
/** Distant skyline: faint tower outlines beyond the plaza. */
export const drawSkyline = (cam: Cam): Layer[] => {
  const pen = new Pen(cam);
  const r = mulberry32(4242);
  const towers: [number, number, number, number, number][] = [];
  for (let i = 0; i < 46; i++) {
    const x = (r() - 0.5) * 620, z = 420 + r() * 520, w = 14 + r() * 22, d = 14 + r() * 20, h = 30 + r() * r() * 150;
    if (Math.abs(x) < 40 && z < 520) continue;
    towers.push([x, z, w, d, h]);
  }
  towers.sort((a, b) => b[1] - a[1]);
  for (const [x, z, w, d, h] of towers) {
    const F: Frame = { o: [x - w / 2, 0, z], U: [1, 0, 0], N: [0, 0, -1] };
    box(pen, F, 0, w, 0, h, -d, 0, "fine");
    const px = pen.ppm(at(F, w / 2, h / 2));
    if (px > 1.2) for (let v = 4; v < h - 2; v += 3.6) pen.seg(at(F, 0.5, v), at(F, w - 0.5, v), "guide");
    if (px > 1.6) for (let u = 2; u < w - 1; u += 2.5) pen.seg(at(F, u, 2), at(F, u, h - 1), "guide");
  }
  return pen.out();
};

const CACHE = new Map<string, BuildingDraw[]>();
export const buildingDraws = (cam: Cam) => {
  let v = CACHE.get(cam.id);
  if (!v) { v = BUILDINGS.map((b) => drawBuilding(cam, b)); CACHE.set(cam.id, v); }
  return v;
};
