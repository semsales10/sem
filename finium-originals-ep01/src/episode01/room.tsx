import React from "react";
import { GREY_L, GREY_M, INK, INK2, PAPER, Pt, polyD, rng, smooth, strokeD } from "./ink";
import { P2, Sketch, V3, depth, lerp3, scaleAt } from "./persp";
import { Figure, Pose, Spec, footShadow } from "./figures";

/**
 * ArchitecturalLivingRoom + OfficeReception + HandDrawnFurniture.
 * Alex's flat as a 3-D floor plan in metres: x 0→5.4 (left wall → open right side), z 0→10 (front cut → back wall),
 * living area in front, dining and kitchen behind. `office` 0→1 adds the Department's furniture in the order the script
 * mentions it; each piece keeps its real footprint so the domestic furniture stays visible under the bureaucracy.
 */
export const ROOM = { W: 5.4, D: 10, H: 2.7 };
export const FONT_DOC = "'Courier 10 Pitch', 'Courier New', monospace";
export const FONT_HAND = "'Bitstream Charter', Georgia, serif";

const T = (S: Sketch) => S; // readability

// ------------------------------------------------------------------ furniture
export const table = (S: Sketch, x0: number, z0: number, x1: number, z1: number, h: number, s: number, o: { top?: number; d?: number } = {}) => {
  const t = o.top ?? 0.045, lg = 0.05, inset = 0.06;
  const d = o.d ?? depth(S.cam, [(x0 + x1) / 2, h, (z0 + z1) / 2]);
  for (const [lx, lz] of [[x0 + inset, z0 + inset], [x1 - inset - lg, z0 + inset], [x0 + inset, z1 - inset - lg], [x1 - inset - lg, z1 - inset - lg]])
    S.box([lx, 0, lz], [lx + lg, h - t, lz + lg], { s: s + lx * 10 + lz, w: 1.6, d: d + (lz < (z0 + z1) / 2 ? -0.01 : 0.2) });
  S.box([x0, h - t, z0], [x1, h, z1], { s, d: d - 0.05, w: 2 });
};
export const sofa = (S: Sketch, x0: number, z0: number, x1: number, z1: number, s: number, faceNegX = true) => {
  // seat, backrest on the +x side (faces -x), arms at both z ends
  const back = 0.24, arm = 0.2;
  const bx0 = faceNegX ? x1 - back : x0, bx1 = faceNegX ? x1 : x0 + back;
  const sx0 = faceNegX ? x0 : x0 + back, sx1 = faceNegX ? x1 - back : x1;
  S.box([bx0, 0.08, z0], [bx1, 0.86, z1], { s: s + 1, tone: { top: 0, left: 1, right: 1, front: 1 }, d: depth(S.cam, [(bx0 + bx1) / 2, 0.5, (z0 + z1) / 2]) + 0.1 });
  S.box([sx0, 0.08, z0 + arm], [sx1, 0.44, z1 - arm], {
    s: s + 2, tone: { front: 1, left: 1 }, extra: (K) => {
      const out: React.ReactNode[] = []; const n = 3; // cushion seams + front piping
      for (let i = 1; i < n; i++) { const z = z0 + arm + ((z1 - z0 - 2 * arm) * i) / n; out.push(K.line([[sx0 + 0.02, 0.44, z], [sx1, 0.44, z]], 1.4, s + 30 + i)); out.push(K.line([[sx0, 0.44, z], [sx0, 0.14, z]], 1.0, s + 40 + i)); }
      for (let i = 0; i < n; i++) { const za = z0 + arm + ((z1 - z0 - 2 * arm) * (i + 0.5)) / n; out.push(K.line([[sx1 - 0.02, 0.5, za - 0.28], [sx1 - 0.02, 0.8, za - 0.26], [sx1 - 0.02, 0.8, za + 0.26], [sx1 - 0.02, 0.5, za + 0.28]], 1.2, s + 50 + i)); }
      return out;
    },
  });
  for (const [za, zb] of [[z0, z0 + arm], [z1 - arm, z1]]) S.box([x0, 0.08, za], [x1, 0.64, zb], { s: s + za * 7, tone: { front: 1, left: 1, right: 1 }, w: 2 });
  for (const [lx, lz] of [[x0 + 0.05, z0 + 0.05], [x0 + 0.05, z1 - 0.1]]) S.box([lx, 0, lz], [lx + 0.05, 0.08, lz + 0.05], { s: s + lx + lz, w: 1.5 });
};
export const cabinet = (S: Sketch, x: number, z: number, w: number, dpt: number, h: number, s: number, o: { drawers?: number; face?: "-z" | "-x" | "+x"; open?: number; label?: string[]; tone?: number; rot?: number } = {}) => {
  const face = o.face ?? "-z"; const n = o.drawers ?? 4;
  const [x0, z0, x1, z1] = face === "-z" ? [x, z, x + w, z + dpt] : [x, z, x + dpt, z + w];
  S.box([x0, 0, z0], [x1, h, z1], {
    s, w: 2, tone: { front: o.tone ?? 0, left: face === "-z" ? 1 : 0, right: 1 }, rot: o.rot, extra: (K, q) => {
      const out: React.ReactNode[] = [];
      const fp = (u: number, v: number): V3 => q(face === "-z" ? [x0 + u * w, v * h, z0 - 0.002] : face === "-x" ? [x0 - 0.002, v * h, z0 + u * w] : [x1 + 0.002, v * h, z1 - u * w]);
      for (let i = 1; i < n; i++) out.push(K.line([fp(0.04, i / n), fp(0.96, i / n)], 1.4, s + i));
      for (let i = 0; i < n; i++) {
        const v = (i + 0.5) / n;
        out.push(K.line([fp(0.4, v + 0.12 / n * 1.2), fp(0.6, v + 0.12 / n * 1.2)], 2.4, s + 20 + i));
        const lab = o.label?.[n - 1 - i];
        // label holder
        out.push(K.line([fp(0.38, v + 0.36 / n), fp(0.62, v + 0.36 / n), fp(0.62, v + 0.2 / n * 1.4), fp(0.38, v + 0.2 / n * 1.4), fp(0.38, v + 0.36 / n)], 0.9, s + 40 + i, { overshoot: 0 }));
        if (lab) {
          const A = fp(0.2, v + 0.3 / n), B = fp(0.8, v + 0.3 / n), C = fp(0.2, v + 0.3 / n - 0.25 / n);
          const ww = 120, hh = 20; const m = [(B[0] - A[0]) / ww, (B[1] - A[1]) / ww, (C[0] - A[0]) / hh, (C[1] - A[1]) / hh, A[0], A[1]];
          const AA = P2(K.cam, A), BB = P2(K.cam, B), CC = P2(K.cam, C);
          const mm = [(BB[0] - AA[0]) / ww, (BB[1] - AA[1]) / ww, (CC[0] - AA[0]) / hh, (CC[1] - AA[1]) / hh, AA[0], AA[1]];
          void m;
          out.push(<g key={K.key()} transform={`matrix(${mm.map((t) => t.toFixed(4)).join(" ")})`}><text x={60} y={-3} textAnchor="middle" fontFamily={FONT_DOC} fontSize={15} fontWeight={700} fill={INK}>{lab}</text></g>);
        }
      }
      return out;
    },
  });
  // open drawer (pulled out of the top slot)
  if (o.open && face === "-z") {
    const v0 = (n - 1) / n * h + 0.02, v1 = h - 0.03;
    S.box([x0 + 0.03, v0, z0 - o.open], [x1 - 0.03, v1, z0 + 0.02], { s: s + 90, w: 1.8, tone: { front: 0, right: 1 }, d: depth(S.cam, [x0, v1, z0]) - 0.35, extra: (K) => {
      const r = rng(s); const out: React.ReactNode[] = [];
      for (let i = 0; i < 6; i++) { const zz = z0 - o.open! + 0.06 + i * (o.open! - 0.1) / 6; const hgt = v1 + 0.03 + r() * 0.05; out.push(K.line([[x0 + 0.06, hgt, zz], [x1 - 0.06, hgt, zz]], 1.2, s + 100 + i)); }
      return out;
    } });
  }
};
export const lamp = (S: Sketch, x: number, z: number, h: number, s: number, on = false) => {
  const d = depth(S.cam, [x, h * 0.6, z]);
  const els: React.ReactNode[] = [];
  const C = S.cam; const sc = scaleAt(C, [x, h, z]);
  const base = P2(C, [x, 0, z]), top = P2(C, [x, h - 0.35, z]);
  els.push(<ellipse key={S.key()} cx={base[0]} cy={base[1]} rx={0.16 * sc} ry={0.05 * sc} fill={PAPER} />);
  els.push(<path key={S.key()} d={strokeD(smooth([[base[0] - 0.16 * sc, base[1]], [base[0], base[1] + 0.055 * sc], [base[0] + 0.16 * sc, base[1]], [base[0], base[1] - 0.05 * sc], [base[0] - 0.16 * sc, base[1]]] as Pt[], 4), { w: 1.8, seed: S.seed(s), closed: true })} fill={INK} />);
  els.push(<path key={S.key()} d={strokeD([base, top], { w: 2.2, seed: S.seed(s + 1) })} fill={INK} />);
  const a = P2(C, [x, h, z]), b = P2(C, [x, h - 0.38, z]);
  const rt = 0.13 * sc, rb = 0.24 * sc;
  const shade: Pt[] = [[a[0] - rt, a[1]], [a[0] + rt, a[1]], [b[0] + rb, b[1]], [b[0] - rb, b[1]]];
  if (on) els.push(<path key={S.key()} d={polyD([[b[0] - rb, b[1]], [b[0] + rb, b[1]], [b[0] + rb * 2.6, b[1] + 1.3 * sc], [b[0] - rb * 2.6, b[1] + 1.3 * sc]])} fill="#FFFFFF" opacity={0.55} />);
  els.push(<path key={S.key()} d={polyD(shade)} fill={on ? "#FFFFFF" : PAPER} />);
  if (!on) els.push(<path key={S.key()} d={polyD([shade[1], shade[2], [b[0] + rb * 0.3, b[1]], [a[0] + rt * 0.3, a[1]]])} fill={GREY_L} opacity={0.6} />);
  els.push(<path key={S.key()} d={strokeD([...shade, shade[0]], { w: 2, seed: S.seed(s + 2), overshoot: 2 })} fill={INK} />);
  els.push(<path key={S.key()} d={strokeD(smooth([[b[0] - rb, b[1]], [b[0], b[1] + 0.05 * sc], [b[0] + rb, b[1]]], 4), { w: 1.6, seed: S.seed(s + 3) })} fill={INK} />);
  S.push(d, <g key={S.key()}>{els}</g>);
};
/** Stack of paper on a surface at height y (a small box with sheet lines on its side). */
export const papers = (S: Sketch, x: number, y: number, z: number, n: number, s: number, o: { w?: number; dpt?: number; rot?: number; d?: number } = {}) => {
  const w = o.w ?? 0.3, dp = o.dpt ?? 0.22, h = n * 0.012;
  S.box([x, y, z], [x + w, y + h, z + dp], { s, w: 1.4, rot: o.rot ?? (rng(s)() - 0.5) * 0.3, d: o.d, extra: (K, q) => {
    const out: React.ReactNode[] = []; const r = rng(s + 5);
    for (let i = 1; i < Math.min(n, 9); i++) { const yy = y + (h * i) / Math.min(n, 9); out.push(K.line([q([x + 0.01, yy, z - 0.001]), q([x + w - 0.01, yy, z - 0.001])], 0.7, s + i, { color: INK2 })); }
    for (let i = 0; i < 3; i++) { const zz = z + dp * (0.25 + i * 0.2), x0 = x + 0.04; out.push(K.line([q([x0, y + h + 0.001, zz]), q([x0 + w * (0.5 + r() * 0.35), y + h + 0.001, zz])], 0.6, s + 20 + i, { color: INK2 })); }
    return out;
  } });
};
/** A flat sign / document on a vertical wall plane, with SVG content in a (ww × hh) local box. */
export const wallDoc = (S: Sketch, o: V3, u: V3, v: V3, ww: number, hh: number, content: React.ReactNode, s: number, o2: { d?: number; frame?: boolean; fill?: string } = {}) => {
  const p = [o, [o[0] + u[0], o[1] + u[1], o[2] + u[2]], [o[0] + u[0] + v[0], o[1] + u[1] + v[1], o[2] + u[2] + v[2]], [o[0] + v[0], o[1] + v[1], o[2] + v[2]]] as V3[];
  const els: React.ReactNode[] = [...S.face(p, { s, w: o2.frame ? 2.2 : 1.5, fill: o2.fill })];
  els.push(S.text(o, u, v, ww, hh, content));
  S.push(o2.d ?? depth(S.cam, lerp3(p[0], p[2], 0.5)), <g key={S.key()}>{els}</g>);
};

// ------------------------------------------------------------------ figures placed in 3-D
export const person = (S: Sketch, spec: Spec, pose: Pose, at: V3, seed: number, o: { clip?: string; flip?: boolean; dBias?: number; shadow?: boolean; front?: Parameters<typeof Figure>[0]["front"]; lw?: number } = {}) => {
  const p = P2(S.cam, at); const sc = scaleAt(S.cam, at) / 100;
  S.push(depth(S.cam, at) + (o.dBias ?? 0), <g key={S.key()} clipPath={o.clip ? `url(#${o.clip})` : undefined}>{o.shadow !== false && !pose.sit && footShadow(p[0], p[1], sc, 26)}<Figure spec={spec} pose={pose} x={p[0]} y={p[1]} s={sc} seed={seed} boil={S.boil} flip={o.flip} front={o.front} lw={o.lw ?? 2.1} /></g>);
};

// ------------------------------------------------------------------ the flat
export type RoomState = { custom?: (S: Sketch) => void; noFrames?: boolean; floorLampAt?: [number, number]; door?: number; office: number; frame: number; lampOn?: boolean; dinner?: boolean; clock?: string; chart?: number; people?: boolean; calendar?: boolean; hide?: string[] };
export const buildRoom = (S: Sketch, st: RoomState) => {
  const { W, D, H } = ROOM;
  const FAR = 1e4;
  // floor slab with cut edges (front z=0 and right x=W), floorboards along z
  const fl: V3[] = [[0, 0, 0], [W, 0, 0], [W, 0, D], [0, 0, D]];
  const fels: React.ReactNode[] = [...S.face(fl, { s: 1, w: 2.2, fill: PAPER })];
  fels.push(...S.face([[0, -0.22, 0], [W, -0.22, 0], [W, 0, 0], [0, 0, 0]], { s: 2, wash: 1, w: 2 }));
  fels.push(...S.face([[W, -0.22, 0], [W, -0.22, D], [W, 0, D], [W, 0, 0]], { s: 3, wash: 2, w: 2, hatch: { n: 40, axis: 1, w: 0.7 } }));
  const r = rng(7);
  for (let i = 1; i < 30; i++) {
    const x = (W * i) / 30; let z = 0; let k = 0;
    while (z < D) { const L = 0.9 + r() * 1.6; const z2 = Math.min(D, z + L); fels.push(S.line([[x, 0.001, z + 0.02], [x, 0.001, z2 - 0.02]], 0.9, 60 + i * 13 + k, { color: INK2, overshoot: 0 })); if (z2 < D && r() < 0.7) fels.push(S.line([[x, 0.001, z2], [x + W / 30, 0.001, z2]], 0.7, 900 + i * 7 + k, { color: INK2, overshoot: 0 })); z = z2; k++; }
  }
  S.push(FAR, <g key={S.key()}>{fels}</g>);
  // walls: left (x=0) and back (z=D) with a cut top showing thickness
  const wt = 0.16;
  const wl: React.ReactNode[] = [];
  wl.push(...S.face([[0, 0, 0], [0, 0, D], [0, H, D], [0, H, 0]], { s: 11, w: 2.2 }));
  wl.push(...S.face([[-wt, H, 0], [0, H, 0], [0, H, D], [-wt, H, D]], { s: 12, w: 1.8, wash: 1 }));
  wl.push(...S.face([[-wt, 0, 0], [0, 0, 0], [0, H, 0], [-wt, H, 0]], { s: 13, w: 2, wash: 2, hatch: { n: 6, axis: 0, w: 0.6 } }));
  wl.push(...S.face([[0, 0, D], [W, 0, D], [W, H, D], [0, H, D]], { s: 14, w: 2.2 }));
  wl.push(...S.face([[0, H, D], [W, H, D], [W, H, D + wt], [0, H, D + wt]], { s: 15, w: 1.8, wash: 1 }));
  wl.push(...S.face([[W, 0, D], [W, 0, D + wt], [W, H, D + wt], [W, H, D]], { s: 16, w: 2, wash: 2, hatch: { n: 6, axis: 0, w: 0.6 } }));
  // skirting
  wl.push(S.line([[0.001, 0.09, 0], [0.001, 0.09, D]], 1.2, 17)); wl.push(S.line([[0, 0.09, D - 0.001], [W, 0.09, D - 0.001]], 1.2, 18));
  // front door in the left wall (open inward), z 0.9–1.85
  const dz0 = 0.9, dz1 = 1.85, dh = 2.08;
  const dOpen = st.door ?? 0;
  if (dOpen < 0.02) wl.push(...S.face([[0.002, 0, dz0], [0.002, 0, dz1], [0.002, dh, dz1], [0.002, dh, dz0]], { s: 19, w: 2.2, fill: "#EDECE6", hatch: { n: 9, axis: 1, w: 0.6 } }));
  else { // the opening: evening outside (porch rail, hedge), drawn lightly
    wl.push(...S.face([[0.002, 0, dz0], [0.002, 0, dz1], [0.002, dh, dz1], [0.002, dh, dz0]], { s: 19, w: 2.2, fill: "#FCFBF7" }));
    wl.push(S.line([[-0.6, 0.95, dz0], [-0.6, 0.95, dz1]], 1.2, 190, { color: INK2 })); for (let i = 0; i < 5; i++) wl.push(S.line([[-0.6, 0, dz0 + 0.1 + i * 0.19], [-0.6, 0.95, dz0 + 0.1 + i * 0.19]], 0.9, 191 + i, { color: INK2 }));
    wl.push(S.line([[-1.5, 1.2, dz0 - 0.2], [-1.5, 1.35, dz0 + 0.3], [-1.5, 1.25, dz0 + 0.6], [-1.5, 1.4, dz1 + 0.2]], 1, 197, { color: INK2 }));
    wl.push(S.line([[-0.02, 0.002, dz0], [-0.02, 0.002, dz1]], 1.6, 198));
  }
  wl.push(S.line([[0.003, dh + 0.06, dz0 - 0.06], [0.003, dh + 0.06, dz1 + 0.06]], 1.4, 20)); wl.push(S.line([[0.003, 0, dz0 - 0.06], [0.003, dh + 0.06, dz0 - 0.06]], 1.4, 21)); wl.push(S.line([[0.003, 0, dz1 + 0.06], [0.003, dh + 0.06, dz1 + 0.06]], 1.4, 22));
  if (dOpen >= 0.02) { // door leaf swinging into the room on its hinge at z = dz0
    const ang = dOpen * 1.75; const L = dz1 - dz0; const hx = 0.03; const ex = hx + Math.sin(ang) * L, ez = dz1 - Math.cos(ang) * L; // hinged on the far jamb, swings away from the camera
    const leaf: V3[] = [[hx, 0.01, dz1], [ex, 0.01, ez], [ex, dh - 0.01, ez], [hx, dh - 0.01, dz1]];
    const lp = (u: number, y: number): V3 => [hx + Math.sin(ang) * L * u, y, dz1 - Math.cos(ang) * L * u];
    const le: React.ReactNode[] = [...S.face(leaf, { s: 199, w: 2.2, fill: "#EDECE6" })];
    for (const [u0, u1, y0, y1] of [[0.14, 0.86, 1.15, 1.92], [0.14, 0.86, 0.16, 1.0]]) le.push(...S.face([lp(u0, y0), lp(u1, y0), lp(u1, y1), lp(u0, y1)], { s: 200 + y0, w: 1.2 }));
    le.push(S.line([lp(0.9, 1.0), lp(0.9, 1.08)], 3.4, 202));
    S.push(depth(S.cam, lp(0.5, 1.0)) - 0.05, <g key={S.key()}>{le}</g>);
  }
  // interior doorway in back wall, x 0.5–1.4, and a window x 3.4–4.9
  wl.push(...S.face([[0.5, 0, D - 0.002], [1.4, 0, D - 0.002], [1.4, 2.05, D - 0.002], [0.5, 2.05, D - 0.002]], { s: 23, w: 2.2, wash: 2, hatch: { n: 10, axis: 0, w: 0.6 } }));
  wl.push(...S.face([[3.4, 1.0, D - 0.002], [4.9, 1.0, D - 0.002], [4.9, 2.2, D - 0.002], [3.4, 2.2, D - 0.002]], { s: 24, w: 2.2 }));
  wl.push(S.line([[4.15, 1.0, D - 0.004], [4.15, 2.2, D - 0.004]], 1.6, 25)); wl.push(S.line([[3.4, 1.6, D - 0.004], [4.9, 1.6, D - 0.004]], 1.6, 26));
  // curtain folds (gentle movement)
  const sway = Math.sin(st.frame / 40) * 0.02;
  for (const cx of [3.25, 4.95]) for (let i = 0; i < 4; i++) { const xx = cx - 0.12 + i * 0.08; wl.push(S.line([[xx, 2.35, D - 0.01], [xx + sway * (i % 2 ? 1 : -1), 1.1, D - 0.01]], 1.0, 27 + i + cx * 9, { color: INK2 })); }
  wl.push(S.line([[3.05, 2.38, D - 0.012], [5.15, 2.38, D - 0.012]], 2, 35));
  // framed photographs on the left wall
  const frames: [number, number, number, number][] = [[2.5, 1.45, 0.5, 0.4], [3.15, 1.55, 0.35, 0.45], [2.55, 0.98, 0.3, 0.3]];
  if (!st.noFrames) frames.forEach(([z, y, w, h], i) => {
    wl.push(...S.face([[0.004, y, z], [0.004, y, z + w], [0.004, y + h, z + w], [0.004, y + h, z]], { s: 40 + i, w: 1.8 }));
    wl.push(...S.face([[0.006, y + 0.05, z + 0.05], [0.006, y + 0.05, z + w - 0.05], [0.006, y + h - 0.05, z + w - 0.05], [0.006, y + h - 0.05, z + 0.05]], { s: 45 + i, w: 1, wash: 1 }));
    // tiny landscape / portrait doodle
    wl.push(S.line([[0.007, y + 0.1, z + 0.08], [0.007, y + h * 0.45, z + w * 0.4], [0.007, y + 0.14, z + w * 0.7], [0.007, y + h * 0.35, z + w - 0.08]], 0.8, 50 + i));
  });
  // clock on the back wall
  const ck: V3 = [2.35, 2.15, D - 0.004];
  wl.push(clockOnWall(S, ck, 0.2, st.clock ?? "6:06", 60));
  S.push(FAR - 1, <g key={S.key()}>{wl}</g>);

  // rug
  S.push(FAR - 2, <g key={S.key()}>{S.face([[0.9, 0.003, 0.7], [4.6, 0.003, 0.7], [4.6, 0.003, 4.9], [0.9, 0.003, 4.9]], { s: 70, w: 2, wash: 1 })}{S.face([[1.05, 0.004, 0.85], [4.45, 0.004, 0.85], [4.45, 0.004, 4.75], [1.05, 0.004, 4.75]], { s: 71, w: 1.2, fill: "none" })}</g>);

  // ---- domestic furniture
  // TV on a low cabinet against the left wall, z 3.3–4.6
  S.box([0.02, 0, 3.3], [0.45, 0.5, 4.6], { s: 80, tone: { right: 0, top: 0, front: 1 }, extra: (K) => [K.line([[0.452, 0.25, 3.35], [0.452, 0.25, 4.55]], 1.2, 81), K.line([[0.452, 0.05, 3.95], [0.452, 0.45, 3.95]], 1.2, 82)] });
  S.box([0.15, 0.5, 3.85], [0.27, 0.56, 4.05], { s: 83 });
  S.box([0.18, 0.56, 3.95], [0.22, 0.66, 3.99], { s: 84, w: 1.5 });
  S.box([0.12, 0.66, 3.35], [0.2, 1.32, 4.55], { s: 85, tone: { right: 2 }, hatchSide: false, extra: (K) => [K.line([[0.202, 0.7, 3.39], [0.202, 1.28, 3.39], [0.202, 1.28, 4.51], [0.202, 0.7, 4.51], [0.202, 0.7, 3.39]], 1.1, 86, { overshoot: 0 })] });
  // bookshelf, left wall z 5.2–6.3
  S.box([0.02, 0, 5.2], [0.38, 2.0, 6.3], { s: 90, extra: (K) => {
    const out: React.ReactNode[] = []; const rr = rng(91);
    for (let i = 1; i < 5; i++) out.push(K.line([[0.382, i * 0.4, 5.22], [0.382, i * 0.4, 6.28]], 1.3, 92 + i));
    for (let sh = 0; sh < 5; sh++) { let z = 5.26; while (z < 6.2) { const bw = 0.03 + rr() * 0.04, bh = 0.22 + rr() * 0.13; if (rr() < 0.85) { out.push(K.line([[0.383, sh * 0.4 + 0.01, z], [0.383, sh * 0.4 + bh, z]], 0.8, 100 + z * 50 + sh)); out.push(K.line([[0.383, sh * 0.4 + bh, z], [0.383, sh * 0.4 + bh, z + bw]], 0.8, 200 + z * 50 + sh)); } z += bw + (rr() < 0.15 ? 0.06 : 0.002); } }
    return out;
  } });
  // sofa, facing the TV (backrest toward +x)
  sofa(S, 3.55, 1.6, 4.45, 3.95, 300, true);
  // side table + lamp by the sofa
  table(S, 3.65, 4.2, 4.15, 4.65, 0.55, 310);
  lamp(S, 3.9, 4.42, 1.35, 315, st.lampOn);
  // floor lamp by the TV
  lamp(S, st.floorLampAt?.[0] ?? 0.55, st.floorLampAt?.[1] ?? 5.0, 1.7, 320, st.lampOn);
  // dining table + 4 chairs, z 6.6–7.8
  table(S, 2.0, 6.6, 3.6, 7.6, 0.75, 330);
  for (const [cx, cz] of [[2.35, 6.2], [3.0, 6.2], [2.35, 7.75], [3.0, 7.75]]) chair(S, cx, cz, 340 + cx * 10 + cz, cz < 7);
  if (st.dinner) dinnerPlate(S, 2.5, 0.75, 6.75, 360, st.frame);
  // kitchen along the back wall x 2.0–5.3: counter, upper cupboards, fridge
  S.box([2.0, 0, D - 0.62], [5.35, 0.9, D], { s: 370, tone: { front: 0, top: 1 }, extra: (K) => { const out: React.ReactNode[] = []; for (let i = 1; i < 6; i++) { const x = 2.0 + (3.35 * i) / 6; out.push(K.line([[x, 0.06, D - 0.622], [x, 0.84, D - 0.622]], 1.2, 371 + i)); out.push(K.line([[x - 0.18, 0.7, D - 0.625], [x - 0.08, 0.7, D - 0.625]], 2, 380 + i)); } out.push(K.line([[2.0, 0.84, D - 0.622], [5.35, 0.84, D - 0.622]], 1.2, 379)); return out; } });
  S.box([4.6, 0.9, D - 0.5], [4.9, 0.93, D - 0.2], { s: 390 });
  // ---- the Department's furniture
  if (st.custom) st.custom(S); else buildOffice(S, st);
  return S;
};

export const clockOnWall = (S: Sketch, c: V3, r: number, time: string, s: number) => {
  const C = S.cam; const p = P2(C, c); const sc = scaleAt(C, c); const R = r * sc;
  const [hh, mm] = time.split(":").map(Number); const a = ((mm / 60) * 360 * Math.PI) / 180, b = ((((hh % 12) + mm / 60) / 12) * 360 * Math.PI) / 180;
  const ring = Array.from({ length: 25 }, (_, i) => [p[0] + Math.cos((i / 24) * Math.PI * 2) * R, p[1] + Math.sin((i / 24) * Math.PI * 2) * R * 0.98] as Pt);
  const els: React.ReactNode[] = [<circle key="f" cx={p[0]} cy={p[1]} r={R} fill={PAPER} />, <path key="r" d={strokeD(ring, { w: 2.2, seed: S.seed(s), closed: true })} fill={INK} />];
  for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; els.push(<path key={`t${i}`} d={strokeD([[p[0] + Math.sin(t) * R * 0.78, p[1] - Math.cos(t) * R * 0.78], [p[0] + Math.sin(t) * R * 0.9, p[1] - Math.cos(t) * R * 0.9]], { w: i % 3 ? 1 : 1.8, seed: S.seed(s + i) })} fill={INK} />); }
  els.push(<path key="m" d={strokeD([p, [p[0] + Math.sin(a) * R * 0.75, p[1] - Math.cos(a) * R * 0.75]], { w: 1.8, seed: S.seed(s + 20), taper: 0.05 })} fill={INK} />);
  els.push(<path key="h" d={strokeD([p, [p[0] + Math.sin(b) * R * 0.5, p[1] - Math.cos(b) * R * 0.5]], { w: 2.6, seed: S.seed(s + 21), taper: 0.05 })} fill={INK} />);
  return <g key={S.key()}>{els}</g>;
};
export const chair = (S: Sketch, x: number, z: number, s: number, backFar: boolean) => {
  const w = 0.42; S.box([x, 0.44, z], [x + w, 0.48, z + w], { s, w: 1.6 });
  for (const [lx, lz] of [[x + 0.02, z + 0.02], [x + w - 0.05, z + 0.02], [x + 0.02, z + w - 0.05], [x + w - 0.05, z + w - 0.05]]) S.box([lx, 0, lz], [lx + 0.03, 0.44, lz + 0.03], { s: s + lx + lz, w: 1.2 });
  const bz = backFar ? z : z + w - 0.04; S.box([x, 0.48, bz], [x + w, 0.95, bz + 0.04], { s: s + 5, w: 1.6, d: depth(S.cam, [x + w / 2, 0.7, bz]) + (backFar ? 0.3 : -0.1) });
};
export const dinnerPlate = (S: Sketch, x: number, y: number, z: number, s: number, frame: number) => {
  const C = S.cam; const p = P2(C, [x, y + 0.005, z]); const sc = scaleAt(C, [x, y, z]);
  const els: React.ReactNode[] = [];
  els.push(<ellipse key="p" cx={p[0]} cy={p[1]} rx={0.14 * sc} ry={0.065 * sc} fill={PAPER} />);
  els.push(<path key="pr" d={strokeD(Array.from({ length: 21 }, (_, i) => [p[0] + Math.cos((i / 20) * 6.283) * 0.14 * sc, p[1] + Math.sin((i / 20) * 6.283) * 0.065 * sc] as Pt), { w: 1.6, seed: S.seed(s), closed: true })} fill={INK} />);
  els.push(<path key="pi" d={strokeD(Array.from({ length: 21 }, (_, i) => [p[0] + Math.cos((i / 20) * 6.283) * 0.09 * sc, p[1] + Math.sin((i / 20) * 6.283) * 0.04 * sc] as Pt), { w: 0.9, seed: S.seed(s + 1), closed: true })} fill={INK2} />);
  // food + untouched cutlery, a cold wisp of steam long gone
  els.push(<path key="fd" d={polyD(smooth([[p[0] - 0.05 * sc, p[1]], [p[0] - 0.01 * sc, p[1] - 0.025 * sc], [p[0] + 0.05 * sc, p[1] - 0.01 * sc], [p[0] + 0.02 * sc, p[1] + 0.02 * sc]], 3, true))} fill={GREY_M} opacity={0.7} />);
  els.push(<path key="fk" d={strokeD([[p[0] + 0.18 * sc, p[1] - 0.04 * sc], [p[0] + 0.2 * sc, p[1] + 0.05 * sc]], { w: 1.5, seed: S.seed(s + 2) })} fill={INK} />);
  els.push(<path key="kn" d={strokeD([[p[0] - 0.18 * sc, p[1] - 0.04 * sc], [p[0] - 0.2 * sc, p[1] + 0.05 * sc]], { w: 1.5, seed: S.seed(s + 3) })} fill={INK} />);
  S.push(depth(C, [x, y, z]) - 0.2, <g key={S.key()}>{els}</g>);
};

// ------------------------------------------------------------------ office props
export const printer = (S: Sketch, x: number, y: number, z: number, s: number, strip: number, frame: number) => {
  S.box([x, y, z], [x + 0.42, y + 0.2, z + 0.36], { s, tone: { front: 1, right: 1 }, extra: (K) => [K.line([[x + 0.06, y + 0.14, z - 0.001], [x + 0.36, y + 0.14, z - 0.001]], 1.6, s + 1), K.line([[x + 0.3, y + 0.06, z - 0.001], [x + 0.36, y + 0.06, z - 0.001]], 2.2, s + 2)] });
  S.box([x + 0.06, y + 0.2, z + 0.2], [x + 0.36, y + 0.3, z + 0.34], { s: s + 3, w: 1.4 });
  if (strip > 0) { // receipt strip curling out of the front and across the floor
    const pts: V3[] = []; const n = 40; const jig = Math.sin(frame / 6) * 0.004;
    for (let i = 0; i <= n; i++) { const t = (i / n) * strip; const yy = Math.max(0.004, y + 0.12 - t * 1.3 + Math.sin(t * 6) * 0.03); const zz = z - 0.02 - Math.min(t, 0.25) * 0.4 - Math.max(0, t - 0.25) * 0.55; pts.push([x + 0.21 + Math.sin(t * 3.1) * 0.25 + jig, yy, zz]); }
    S.push(depth(S.cam, pts[Math.floor(n / 2)]) + 0.05, ribbon(S, pts, 0.07, s + 9));
  }
};
/** A paper strip (receipt) along a 3-D centreline: paper fill, two ink edges, printed lines. */
export const ribbon = (S: Sketch, pts: V3[], w: number, s: number) => {
  const L = pts.map((p) => P2(S.cam, [p[0] - w / 2, p[1], p[2]])), R = pts.map((p) => P2(S.cam, [p[0] + w / 2, p[1], p[2]]));
  const els: React.ReactNode[] = [<path key="f" d={polyD([...L, ...R.slice().reverse()])} fill={PAPER} />];
  els.push(<path key="l" d={strokeD(L, { w: 1.3, seed: S.seed(s) })} fill={INK} />, <path key="r" d={strokeD(R, { w: 1.3, seed: S.seed(s + 1) })} fill={INK} />);
  for (let i = 2; i < pts.length - 1; i += 2) { const a = L[i], b = R[i]; els.push(<path key={`t${i}`} d={strokeD([[a[0] + (b[0] - a[0]) * 0.2, a[1] + (b[1] - a[1]) * 0.2], [a[0] + (b[0] - a[0]) * (0.5 + (i % 5) * 0.08), a[1] + (b[1] - a[1]) * (0.5 + (i % 5) * 0.08)]], { w: 0.6, seed: S.seed(s + i) })} fill={INK2} />); }
  return <g key={S.key()}>{els}</g>;
};
export const phone = (S: Sketch, x: number, y: number, z: number, s: number, ringing: boolean, frame: number) => {
  const j = ringing ? (Math.floor(frame / 2) % 2 ? 0.006 : -0.006) : 0;
  S.box([x + j, y, z], [x + 0.24 + j, y + 0.07, z + 0.2], { s, tone: { front: 1 }, extra: (K) => [K.line([[x + 0.02 + j, y + 0.1, z + 0.06], [x + 0.06 + j, y + 0.13, z + 0.08], [x + 0.18 + j, y + 0.13, z + 0.08], [x + 0.22 + j, y + 0.1, z + 0.06]], 3.2, s + 1)] });
  if (ringing) { const p = P2(S.cam, [x + 0.12, y + 0.2, z]); const sc = scaleAt(S.cam, [x, y, z]); const els = [0, 1, 2].map((i) => { const rr = (0.12 + i * 0.07) * sc; return <path key={i} d={strokeD([[p[0] - rr, p[1] - rr * 0.2], [p[0] - rr * 0.8, p[1] - rr * 0.7]], { w: 1.4, seed: S.seed(s + 10 + i) })} fill={INK} />; }); const els2 = [0, 1, 2].map((i) => { const rr = (0.12 + i * 0.07) * sc; return <path key={`b${i}`} d={strokeD([[p[0] + rr, p[1] - rr * 0.2], [p[0] + rr * 0.8, p[1] - rr * 0.7]], { w: 1.4, seed: S.seed(s + 20 + i) })} fill={INK} />; }); S.push(depth(S.cam, [x, y, z]) - 0.6, <g key={S.key()}>{(Math.floor(frame / 9) % 3 !== 2) && [...els, ...els2]}</g>); }
};
export const computer = (S: Sketch, x: number, y: number, z: number, s: number, faceNegZ = true) => {
  // CRT-ish monitor + keyboard, seen from the clerk's side facing -z (screen toward camera) or +z (back to camera)
  S.box([x, y, z], [x + 0.36, y + 0.32, z + 0.32], { s, tone: { right: 1, front: faceNegZ ? 0 : 1, top: 0 }, extra: faceNegZ ? (K) => [K.line([[x + 0.04, y + 0.05, z - 0.002], [x + 0.32, y + 0.05, z - 0.002], [x + 0.32, y + 0.28, z - 0.002], [x + 0.04, y + 0.28, z - 0.002], [x + 0.04, y + 0.05, z - 0.002]], 1.2, s + 2, { overshoot: 0 })] : undefined });
  const kz = faceNegZ ? z - 0.24 : z + 0.38;
  S.box([x + 0.02, y, kz], [x + 0.38, y + 0.025, kz + 0.14], { s: s + 3, w: 1.3, extra: (K) => [0, 1, 2].map((i) => K.line([[x + 0.05, y + 0.026, kz + 0.03 + i * 0.04], [x + 0.35, y + 0.026, kz + 0.03 + i * 0.04]], 0.6, s + 4 + i, { color: INK2 })) });
};

// Org chart text block (OrganizationalChart)
export const DEPTS = ["BILL MANAGEMENT", "SUBSCRIPTION OVERSIGHT", "SAVINGS", "DEBT MANAGEMENT", "INSURANCE", "RETIREMENT", "TAX ADMINISTRATION", "FAMILY FINANCE"];
export const OrgChartArt: React.FC<{ w: number; h: number; reveal?: number; names?: number; seed?: number }> = ({ w, h, reveal = 1, names = 1, seed = 1 }) => {
  const els: React.ReactNode[] = []; const cx = w / 2;
  const box = (x: number, y: number, bw: number, bh: number, k: number) => els.push(<path key={`b${k}`} d={strokeD([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh], [x, y]], { w: 3, seed: seed + k, overshoot: 3 })} fill={INK} />);
  els.push(<text key="t" x={cx} y={h * 0.07} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={w * 0.05} fill={INK}>DEPARTMENT OF FINANCIAL ADMINISTRATION</text>);
  els.push(<text key="t2" x={cx} y={h * 0.11} textAnchor="middle" fontFamily={FONT_DOC} fontSize={w * 0.032} fill={INK2}>Household division · organisational structure</text>);
  const top = h * 0.16, bw = w * 0.36, bh = h * 0.1; box(cx - bw / 2, top, bw, bh, 1);
  els.push(<text key="a" x={cx} y={top + bh * 0.42} textAnchor="middle" fontFamily={FONT_DOC} fontSize={w * 0.03} fill={INK2}>HEAD OF HOUSEHOLD FINANCE</text>);
  els.push(<text key="a2" x={cx} y={top + bh * 0.82} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={w * 0.055} fill={INK}>ALEX</text>);
  const rows = 4, cols = 2; const gy = h * 0.32, cellH = (h * 0.62) / rows;
  els.push(<path key="sp" d={strokeD([[cx, top + bh], [cx, gy + cellH * (rows - 0.5)]], { w: 2.5, seed: seed + 50 })} fill={INK} />);
  DEPTS.forEach((d, i) => {
    if (i / DEPTS.length > reveal) return;
    const col = i % cols, row = Math.floor(i / cols); const bx = col === 0 ? w * 0.05 : w * 0.56, by = gy + row * cellH; const bw2 = w * 0.39, bh2 = cellH * 0.72;
    box(bx, by, bw2, bh2, 10 + i);
    els.push(<path key={`c${i}`} d={strokeD([[cx, by + bh2 / 2], [col === 0 ? bx + bw2 : bx, by + bh2 / 2]], { w: 2.2, seed: seed + 60 + i })} fill={INK} />);
    els.push(<text key={`d${i}`} x={bx + bw2 / 2} y={by + bh2 * 0.38} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={w * 0.031} fill={INK}>{d}</text>);
    if (names > i / DEPTS.length) els.push(<text key={`n${i}`} x={bx + bw2 / 2} y={by + bh2 * 0.8} textAnchor="middle" fontFamily={FONT_DOC} fontSize={w * 0.034} fill={INK}>Staff: ALEX</text>);
  });
  return <g>{els}</g>;
};

export const buildOffice = (S: Sketch, st: RoomState) => {
  const o = st.office; const f = st.frame; if (o <= 0) return;
  const { D } = ROOM;
  const has = (t: number) => o >= t;
  // reception desk where the coffee table was (L-shaped counter, front panel sign)
  if (has(0.05)) {
    S.box([1.55, 0, 2.05], [3.05, 0.95, 2.55], { s: 500, tone: { front: 0, right: 1, top: 0 }, extra: (K) => [K.line([[1.6, 0.8, 2.048], [3.0, 0.8, 2.048]], 1.2, 501)] });
    S.box([2.75, 0, 2.55], [3.05, 0.95, 3.35], { s: 502, tone: { right: 1 } });
    S.box([1.5, 0.95, 2.0], [3.1, 1.0, 2.6], { s: 503, w: 1.8 });
    wallDoc(S, [1.85, 0.72, 2.045], [0.9, 0, 0], [0, -0.3, 0], 300, 100, <><text x={150} y={62} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={44} fill={INK}>RECEPTION</text><text x={150} y={90} textAnchor="middle" fontFamily={FONT_DOC} fontSize={19} fill={INK2}>please take a number</text></>, 504, { d: depth(S.cam, [2.3, 0.5, 2.0]) - 0.2 });
    computer(S, 1.75, 1.0, 2.2, 505, true);
    papers(S, 2.45, 1.0, 2.15, 18, 506);
    // ticket dispenser
    S.box([2.85, 1.0, 2.2], [2.97, 1.12, 2.32], { s: 507, w: 1.4 });
  }
  // filing cabinets around the sofa (bills)
  if (has(0.15)) {
    cabinet(S, 4.6, 1.0, 0.48, 0.55, 1.32, 520, { drawers: 4, label: ["BILLS A–F", "BILLS G–M", "BILLS N–S", "BILLS T–Z"], open: 0.42 });
    cabinet(S, 4.6, 0.3, 0.48, 0.55, 1.32, 530, { drawers: 4, label: ["ELECTRIC", "WATER", "GAS", "OTHER"] });
    cabinet(S, 3.0, 4.2, 0.48, 0.55, 1.05, 540, { drawers: 3, label: ["RENT", "PHONE", "MISC."] });
  }
  // printer on the TV cabinet's side table + receipt strip over the floor (subscriptions)
  if (has(0.3)) { table(S, 0.5, 2.5, 0.95, 2.95, 0.6, 550); printer(S, 0.52, 0.6, 2.55, 551, Math.min(1.6, (o - 0.3) * 4), f); }
  // savings desk behind the TV: drawer labelled NEXT MONTH
  if (has(0.45)) cabinet(S, 0.5, 4.75, 0.6, 0.5, 0.75, 560, { drawers: 2, label: ["SAVINGS", "NEXT MONTH"], open: 0.3, face: "-z" });
  // conference table out of the dining table + repayment schedule
  if (has(0.6)) {
    table(S, 1.3, 5.9, 4.3, 6.55, 0.74, 570);
    papers(S, 1.5, 0.74, 6.0, 30, 571, { w: 0.5, dpt: 0.35 });
    papers(S, 3.5, 0.74, 6.05, 12, 572);
    // unfolded repayment schedule hanging over the table edge
    wallDoc(S, [2.3, 0.75, 5.88], [0.8, 0, 0], [0, -0.55, -0.02], 200, 140, <><text x={100} y={22} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={15} fill={INK}>REPAYMENT SCHEDULE</text>{Array.from({ length: 9 }, (_, i) => <line key={i} x1={14} x2={186} y1={38 + i * 11} y2={38 + i * 11} stroke={INK2} strokeWidth={1.4} />)}</>, 573, { d: depth(S.cam, [2.7, 0.4, 5.85]) - 0.3 });
  }
  if (has(0.65)) phone(S, 3.15, 0.75, 6.85, 580, Math.floor(f / 45) % 2 === 0, f);
  // retirement calendar, floor to ceiling on the back wall and continuing onto the floor
  if (has(0.75) && st.calendar !== false) {
    const yrs = ["2027", "2031", "2036", "2041", "2046", "2051", "2056", "2061"];
    wallDoc(S, [1.55, 2.55, D - 0.66], [0.55, 0, 0], [0, -2.4, 0], 110, 480, <>{yrs.map((y, i) => <g key={y}><text x={55} y={30 + i * 58} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={22} fill={INK}>{y}</text>{Array.from({ length: 3 }, (_, k) => <line key={k} x1={12} x2={98} y1={40 + i * 58 + k * 6} y2={40 + i * 58 + k * 6} stroke={INK2} strokeWidth={1} />)}</g>)}</>, 591, { d: depth(S.cam, [1.8, 1.2, D - 0.66]) + 0.2 });
    // the calendar's loose end rolled out on the floor
    wallDoc(S, [1.55, 0.004, D - 0.66], [0.55, 0, 0], [0, 0, -0.9], 110, 160, <>{["2066", "2071", "2076"].map((y, i) => <text key={y} x={55} y={40 + i * 48} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={24} fill={INK}>{y}</text>)}</>, 592, { d: depth(S.cam, [1.8, 0, D - 1.1]) + 0.3 });
  }
  // organisational chart on the left wall (fully unrolled down the wall and across the floor)
  if ((st.chart ?? (has(0.85) ? 1 : 0)) > 0) {
    const cz = 6.6;
    wallDoc(S, [0.01, 2.55, cz], [0, 0, 1.6], [0, -2.5, 0], 500, 780, <OrgChartArt w={500} h={780} reveal={st.chart ?? 1} />, 600, { d: 9000 });
  }
  // stacks of paperwork on the sofa, the floor and the dining chairs
  if (has(0.2)) { papers(S, 3.7, 0.44, 2.2, 20, 610); papers(S, 3.75, 0.44, 3.1, 34, 611); papers(S, 3.62, 0.44, 2.7, 12, 612, { w: 0.34 }); }
  if (has(0.5)) { papers(S, 1.2, 0, 4.2, 40, 613); papers(S, 1.25, 0.48, 4.25, 22, 614); papers(S, 4.0, 0, 5.2, 26, 615); papers(S, 2.0, 0, 8.4, 50, 616); papers(S, 4.9, 0.9, D - 0.5, 28, 617); }
};
export { T, lerp3 };

/** Screen polygon of the front doorway (for clipping a figure who is still outside). */
export const doorwayPoly = (S: Sketch): Pt[] => ([[0, 0, 0.9], [0, 0, 1.85], [0, 2.08, 1.85], [0, 2.08, 0.9]] as V3[]).map((p) => P2(S.cam, p));
