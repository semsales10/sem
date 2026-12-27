/**
 * Drafting pen: collects projected linework into a few SVG paths, bucketed by line class and depth so that
 * line weight and tone fall off with distance (foreground crisp ivory, background thin and low-contrast).
 * Fills are "paper" fills (the cyanotype texture itself), used for hidden-line removal.
 */
import { clipPoly, clipSeg, scr, toCam, visibleFrom, type Cam } from "./camera";
import { C, type V3 } from "./core";

export type Cls = "main" | "feat" | "win" | "fine" | "guide";
export const WIDTH: Record<Cls, number> = { main: 1.3, feat: 0.85, win: 0.62, fine: 0.42, guide: 0.32 };
const DB = [24, 45, 80, 150, 1e9];
export const TONE = [
  { c: C.ink, w: 1, o: 1 },
  { c: C.ink, w: 0.88, o: 0.94 },
  { c: C.ink2, w: 0.74, o: 0.9 },
  { c: C.ink2, w: 0.6, o: 0.78 },
  { c: C.ink3, w: 0.5, o: 0.72 },
];
export const bucketOf = (d: number) => { let i = 0; while (d > DB[i]) i++; return i; };
export type Stroke = { d: string; c: string; w: number; o: number };
export type Layer = { fill: string; lines: Stroke[]; clip?: string };
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

export class Pen {
  cam: Cam;
  layers: { fill: string[]; lines: Map<string, string[]> }[] = [];
  scale = 1;
  constructor(cam: Cam) { this.cam = cam; this.layer(); }
  layer() { this.layers.push({ fill: [], lines: new Map() }); return this; }
  private cur() { return this.layers[this.layers.length - 1]; }
  private add(cls: Cls, depth: number, d: string) {
    const key = `${cls}|${bucketOf(depth)}`;
    const m = this.cur().lines;
    let a = m.get(key);
    if (!a) m.set(key, (a = []));
    a.push(d);
  }
  /** 3D line segment. */
  seg(a: V3, b: V3, cls: Cls = "feat") {
    const r = clipSeg(toCam(this.cam, a), toCam(this.cam, b));
    if (!r) return;
    const [p, q] = [scr(this.cam, r[0]), scr(this.cam, r[1])];
    if (Math.max(p[0], q[0]) < -50 || Math.min(p[0], q[0]) > this.cam.W + 50 || Math.max(p[1], q[1]) < -50 || Math.min(p[1], q[1]) > this.cam.H + 50) return;
    this.add(cls, (r[0][2] + r[1][2]) / 2, `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`);
  }
  /** 3D polyline. */
  poly(pts: V3[], cls: Cls = "feat", closed = false) {
    for (let i = 0; i < pts.length - 1; i++) this.seg(pts[i], pts[i + 1], cls);
    if (closed && pts.length > 2) this.seg(pts[pts.length - 1], pts[0], cls);
  }
  /** Projected polygon as an SVG subpath (near-clipped). */
  ring(pts: V3[]): string {
    const c = clipPoly(pts.map((p) => toCam(this.cam, p)));
    if (c.length < 3) return "";
    return c.map((q, i) => { const s = scr(this.cam, q); return `${i ? "L" : "M"}${f1(s[0])} ${f1(s[1])}`; }).join("") + "Z";
  }
  /** Paper fill of a polygon, with optional holes (evenodd). */
  fill(outer: V3[], holes: V3[][] = []) {
    const d = this.ring(outer) + holes.map((h) => this.ring(h)).join("");
    if (d) this.cur().fill.push(d);
  }
  /** Filled + outlined face if it faces the camera. */
  face(pts: V3[], n: V3, cls: Cls = "feat", holes: V3[][] = [], outline = true) {
    if (!visibleFrom(this.cam, pts[0], n)) return false;
    this.fill(pts, holes);
    if (outline) this.poly(pts, cls, true);
    return true;
  }
  /** Paper fill of a polygon already in screen space. */
  fillScreen(pts: [number, number][]) { if (pts.length > 2) this.cur().fill.push(pts.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("") + "Z"); }
  /** Screen-space polyline at a given depth bucket. */
  lineScreen(pts: [number, number][], cls: Cls, depth: number, closed = false) {
    if (pts.length < 2) return;
    this.add(cls, depth, pts.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("") + (closed ? "Z" : ""));
  }
  depthOf(p: V3) { return toCam(this.cam, p)[2]; }
  /** Pixels per metre at p. */
  ppm(p: V3) { return this.cam.f / Math.max(0.6, this.depthOf(p)); }
  out(): Layer[] {
    return this.layers.map((l) => ({
      fill: l.fill.join(""),
      lines: [...l.lines.entries()].map(([k, v]) => {
        const [cls, b] = k.split("|");
        const t = TONE[+b];
        return { d: v.join(""), c: t.c, w: WIDTH[cls as Cls] * t.w, o: t.o };
      }),
    }));
  }
}

/** A plane frame: P(u, v, w) = o + U·u + up·v + N·w (w = outward, toward the viewer's side). */
export type Frame = { o: V3; U: V3; N: V3 };
export const at = (F: Frame, u: number, v: number, w = 0): V3 => [F.o[0] + F.U[0] * u + F.N[0] * w, F.o[1] + v, F.o[2] + F.U[2] * u + F.N[2] * w];
/** Axis-aligned box in a frame (u0..u1, v0..v1, w0..w1): culled faces, paper fill, outlines. */
export const box = (pen: Pen, F: Frame, u0: number, u1: number, v0: number, v1: number, w0: number, w1: number, cls: Cls = "feat", fill = true) => {
  const P = (u: number, v: number, w: number) => at(F, u, v, w);
  const faces: [V3[], V3][] = [
    [[P(u0, v0, w1), P(u1, v0, w1), P(u1, v1, w1), P(u0, v1, w1)], F.N],
    [[P(u0, v0, w0), P(u0, v1, w0), P(u1, v1, w0), P(u1, v0, w0)], [-F.N[0], 0, -F.N[2]]],
    [[P(u0, v1, w0), P(u0, v1, w1), P(u1, v1, w1), P(u1, v1, w0)], [0, 1, 0]],
    [[P(u0, v0, w0), P(u1, v0, w0), P(u1, v0, w1), P(u0, v0, w1)], [0, -1, 0]],
    [[P(u0, v0, w0), P(u0, v0, w1), P(u0, v1, w1), P(u0, v1, w0)], [-F.U[0], 0, -F.U[2]]],
    [[P(u1, v0, w0), P(u1, v1, w0), P(u1, v1, w1), P(u1, v0, w1)], F.U],
  ];
  for (const [pts, n] of faces) {
    if (!visibleFrom(pen.cam, pts[0], n)) continue;
    if (fill) pen.fill(pts);
    pen.poly(pts, cls, true);
  }
};
