import React from "react";
import { GREY_L, GREY_M, INK, INK2, PAPER, Pt, hash, polyD, rng, strokeD, wobblePoly } from "./ink";

/**
 * Perspective drawing system. The rooms exist as real 3-D floor plans (metres, y up, z into the picture); a pinhole
 * camera projects them, and every edge is then drawn by hand with the ink engine. Objects can move through the room
 * and stay perspective-correct; near objects occlude far ones (painter's order).
 */
export type V3 = [number, number, number];
export type Cam = { W: number; H: number; pos: V3; f: number; R: number[]; cx: number; cy: number };

export const makeCam = (W: number, H: number, pos: V3, target: V3, fovH: number, shiftY = 0): Cam => {
  const fx = target[0] - pos[0], fy = target[1] - pos[1], fz = target[2] - pos[2];
  const yaw = Math.atan2(fx, fz), pitch = Math.atan2(fy, Math.hypot(fx, fz));
  const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  // world → camera: rotate by -yaw about y, then by -pitch about x
  const R = [cyw, 0, -syw, -syw * sp, cp, -cyw * sp, syw * cp, sp, cyw * cp];
  return { W, H, pos, f: W / 2 / Math.tan((fovH * Math.PI) / 360), R, cx: W / 2, cy: H / 2 + shiftY };
};
export const toCam = (c: Cam, p: V3): V3 => {
  const x = p[0] - c.pos[0], y = p[1] - c.pos[1], z = p[2] - c.pos[2]; const R = c.R;
  return [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z];
};
export const proj = (c: Cam, p: V3): [number, number, number] => {
  const [x, y, z] = toCam(c, p); const zz = Math.max(z, 0.05);
  return [c.cx + (c.f * x) / zz, c.cy - (c.f * y) / zz, z];
};
export const P2 = (c: Cam, p: V3): Pt => { const q = proj(c, p); return [q[0], q[1]]; };
export const depth = (c: Cam, p: V3) => { const d = [p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]]; return Math.hypot(d[0], d[1], d[2]); };
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Pixels per metre at a point (for sizing characters and props). */
export const scaleAt = (c: Cam, p: V3) => c.f / Math.max(0.05, toCam(c, p)[2]);

// ------------------------------------------------------------------ drawable items (painter's algorithm)
export type Item = { d: number; el: React.ReactNode };
export class Sketch {
  items: Item[] = []; cam: Cam; boil: number; private k = 0;
  constructor(cam: Cam, boil: number) { this.cam = cam; this.boil = boil; }
  seed(s: number) { return s * 7.31 + this.boil * 101.7; }
  push(d: number, el: React.ReactNode) { this.items.push({ d, el }); }
  key() { return this.k++; }
  /** An ink line between 3-D points (straight in perspective, drawn by hand). */
  line(pts: V3[], w = 2, s = 1, opt: { jitter?: number; overshoot?: number; color?: string; taper?: number } = {}) {
    const P = pts.map((p) => P2(this.cam, p));
    return <path key={this.key()} d={strokeD(P, { w, seed: this.seed(s), jitter: opt.jitter ?? 0.6, overshoot: opt.overshoot ?? 2.5, taper: opt.taper ?? 0.12 })} fill={opt.color ?? INK} />;
  }
  /** A flat polygon in 3-D: paper or wash fill, optional outline and perspective hatching. */
  face(pts: V3[], o: { fill?: string; wash?: number; edges?: boolean[] | boolean; w?: number; s?: number; hatch?: { n: number; axis?: 0 | 1; cross?: boolean; w?: number } }) {
    const P = pts.map((p) => P2(this.cam, p)); const s = o.s ?? 1; const out: React.ReactNode[] = [];
    out.push(<path key={this.key()} d={polyD(P)} fill={o.fill ?? PAPER} />);
    if (o.wash) out.push(<path key={this.key()} d={polyD(wobblePoly(P, s * 3 + 1, 1.0))} fill={o.wash > 1 ? GREY_M : GREY_L} opacity={o.wash > 1 ? 0.45 : 0.55} filter="url(#wash)" />);
    if (o.hatch && pts.length === 4) {
      const r = rng(this.seed(s) + 17); const [a, b, c2, d] = pts; const h = o.hatch;
      const sets = h.cross ? [0, 1] : [h.axis ?? 0];
      for (const ax of sets) for (let i = 1; i < h.n; i++) {
        const t = i / h.n + (r() - 0.5) * 0.25 / h.n;
        const p0 = ax === 0 ? lerp3(a, d, t) : lerp3(a, b, t), p1 = ax === 0 ? lerp3(b, c2, t) : lerp3(d, c2, t);
        const t0 = r() * 0.06, t1 = 1 - r() * 0.08;
        const A = P2(this.cam, lerp3(p0, p1, t0)), B = P2(this.cam, lerp3(p0, p1, t1));
        out.push(<path key={this.key()} d={strokeD([A, B], { w: h.w ?? 0.8, seed: this.seed(s * 13 + i + ax * 50), jitter: 0.35, taper: 0.3 })} fill={INK2} opacity={0.8} />);
      }
    }
    const E = o.edges === undefined ? true : o.edges;
    for (let i = 0; i < pts.length; i++) {
      const on = Array.isArray(E) ? E[i] : E; if (!on) continue;
      out.push(<path key={this.key()} d={strokeD([P[i], P[(i + 1) % P.length]], { w: o.w ?? 2, seed: this.seed(s * 31 + i), jitter: 0.6, overshoot: 2.5, taper: 0.1 })} fill={INK} />);
    }
    return out;
  }
  /** Axis-aligned box (optionally rotated about y by `rot` around its centre): only faces toward the camera are drawn. */
  box(min: V3, max: V3, o: { s?: number; rot?: number; w?: number; tone?: Partial<Record<"top" | "front" | "back" | "left" | "right", number>>; hatchSide?: boolean; extra?: (S: Sketch, q: (p: V3) => V3) => React.ReactNode[]; d?: number } = {}) {
    const s = o.s ?? 1; const cxm = (min[0] + max[0]) / 2, czm = (min[2] + max[2]) / 2; const rot = o.rot ?? 0;
    const q = (p: V3): V3 => { if (!rot) return p; const x = p[0] - cxm, z = p[2] - czm, c = Math.cos(rot), sn = Math.sin(rot); return [cxm + x * c - z * sn, p[1], czm + x * sn + z * c]; };
    const [x0, y0, z0] = min, [x1, y1, z1] = max;
    const F: { n: V3; pts: V3[]; name: "top" | "front" | "back" | "left" | "right" }[] = [
      { name: "top", n: [0, 1, 0], pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]] },
      { name: "front", n: [0, 0, -1], pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]] },
      { name: "back", n: [0, 0, 1], pts: [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]] },
      { name: "left", n: [-1, 0, 0], pts: [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]] },
      { name: "right", n: [1, 0, 0], pts: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]] },
    ];
    const els: React.ReactNode[] = []; const C = this.cam.pos;
    const dflt = { top: 0, front: 0, back: 0, left: 1, right: 1 };
    F.forEach((fc, i) => {
      const pts = fc.pts.map(q); const n = q([cxm + fc.n[0], fc.n[1], czm + fc.n[2]]); const nn: V3 = [n[0] - cxm, fc.n[1], n[2] - czm];
      const ctr = pts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4] as V3, [0, 0, 0] as V3);
      const v = nn[0] * (C[0] - ctr[0]) + nn[1] * (C[1] - ctr[1]) + nn[2] * (C[2] - ctr[2]);
      if (v <= 0) return;
      const tone = o.tone?.[fc.name] ?? dflt[fc.name];
      els.push(...this.face(pts, { s: s * 5 + i, w: o.w ?? 2, wash: tone, hatch: tone >= 2 && o.hatchSide !== false ? { n: Math.max(4, Math.round(Math.hypot(...pts[1].map((v2, k) => v2 - pts[0][k])) * 18)), axis: 1, w: 0.75 } : undefined }));
    });
    if (o.extra) els.push(...o.extra(this, q));
    this.push(o.d ?? depth(this.cam, [cxm, (min[1] + max[1]) / 2, czm]), <g key={this.key()}>{els}</g>);
  }
  /** Text lying on a 3-D rectangle (document, sign), drawn with an affine fit of the rectangle's projection. */
  text(o: V3, u: V3, v: V3, w: number, h: number, children: React.ReactNode, key?: number) {
    const A = P2(this.cam, o), B = P2(this.cam, [o[0] + u[0], o[1] + u[1], o[2] + u[2]]), Cc = P2(this.cam, [o[0] + v[0], o[1] + v[1], o[2] + v[2]]);
    const m = [(B[0] - A[0]) / w, (B[1] - A[1]) / w, (Cc[0] - A[0]) / h, (Cc[1] - A[1]) / h, A[0], A[1]];
    return <g key={key ?? this.key()} transform={`matrix(${m.map((x) => x.toFixed(4)).join(" ")})`}>{children}</g>;
  }
  render() { return this.items.sort((a, b) => b.d - a.d).map((it, i) => <React.Fragment key={i}>{it.el}</React.Fragment>); }
}
export { hash };
