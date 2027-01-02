import React from "react";
import { GREY_L, GREY_M, INK, INK2, PAPER, Pt, noise, polyD, smooth, strokeD } from "./ink";

/**
 * Character rigs (AlexCharacterRig, MartinCharacterRig, OfficeEmployeeRig share this one body system).
 * Local units are centimetres, y down, origin between the feet (standing) or at the hip (seated).
 * Every body part is a closed paper shape with hand-inked contours, so joints overlap like a continuous drawing.
 */
export type Hair = "untidy" | "receding" | "bun" | "bald" | "curly" | "parted" | "bob";
export type Spec = {
  H: number; sh: number; hip: number; hw: number; hh: number; limb: number; hair: Hair;
  glasses?: "rect" | "round"; jacket?: boolean; tie?: boolean; skirt?: boolean; cardigan?: boolean; vest?: boolean;
  bags?: boolean; jaw?: number; belly?: number; hunch?: number; shirtTone?: number; trouserTone?: number; nose?: number; moustache?: boolean; badge?: boolean; loose?: boolean; watch?: boolean; lines?: number;
};
export const ALEX: Spec = { H: 178, sh: 40, hip: 30, hw: 19.5, hh: 28.5, limb: 0.9, hair: "untidy", tie: true, loose: true, jaw: 0.95, trouserTone: 2, nose: 1, watch: true };
export const MARTIN: Spec = { H: 194, sh: 36, hip: 27, hw: 16, hh: 32.5, limb: 0.66, hair: "receding", glasses: "rect", jacket: true, tie: true, bags: true, jaw: 1.25, hunch: 7, trouserTone: 2, nose: 1.35, badge: true, lines: 1 };
export const CLERKS: Spec[] = [
  { H: 166, sh: 40, hip: 38, hw: 18.4, hh: 25.7, limb: 0.95, hair: "bun", glasses: "round", cardigan: true, skirt: true, jaw: 0.9, nose: 0.9 },
  { H: 158, sh: 46, hip: 40, hw: 20.7, hh: 25.7, limb: 1.15, hair: "bald", vest: true, tie: true, belly: 7, trouserTone: 2, jaw: 0.85, nose: 1.1, moustache: true },
  { H: 170, sh: 41, hip: 32, hw: 17.8, hh: 28.1, limb: 0.9, hair: "parted", glasses: "round", cardigan: true, trouserTone: 1, jaw: 1.1, nose: 1.2, hunch: 9, lines: 2 },
  { H: 180, sh: 42, hip: 31, hw: 17.8, hh: 26.9, limb: 0.92, hair: "curly", trouserTone: 2, jaw: 0.95, nose: 0.9 },
  { H: 174, sh: 45, hip: 36, hw: 19.5, hh: 27.5, limb: 1.05, hair: "bob", shirtTone: 1, trouserTone: 2, jaw: 1, nose: 1, skirt: false, bags: true },
];

export type Arm = { sh: number; el: number; hand?: "open" | "fist" | "point" | "hold" };
export type Mouth = "rest" | "closed" | "A" | "E" | "O" | "U" | "M" | "F" | "L" | "smile" | "flat" | "sigh";
export type Pose = {
  lean?: number; headTilt?: number; turn?: number; back?: boolean; sit?: boolean;
  armL?: Arm; armR?: Arm; legL?: [number, number]; legR?: [number, number]; liftL?: number; liftR?: number;
  eyes?: [number, number]; blink?: number; brow?: number; browAsym?: number; mouth?: Mouth; slump?: number; breath?: number;
};

const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const dir = (deg: number, side: number): Pt => [Math.sin(rad(deg)) * side, Math.cos(rad(deg))];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];

/** Tube with varying width around a smoothed centreline → fill polygon + two ink edges. */
const tube = (c: Pt[], ws: number[], per = 6) => {
  const P = smooth(c, per); const n = P.length; const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const t = (i / (n - 1)) * (ws.length - 1); const k = Math.min(ws.length - 2, Math.floor(t)); const w = ws[k] + (ws[k + 1] - ws[k]) * (t - k);
    L.push([P[i][0] - ty * w / 2, P[i][1] + tx * w / 2]); R.push([P[i][0] + ty * w / 2, P[i][1] - tx * w / 2]);
  }
  return { L, R, poly: [...L, ...R.slice().reverse()] };
};

type Ctx = { lw: number; seed: number; els: React.ReactNode[] };
const K = { n: 0 };
const ink = (c: Ctx, pts: Pt[], w = 1, s = 1, o: { taper?: number; jitter?: number; color?: string; closed?: boolean; op?: number } = {}) =>
  c.els.push(<path key={K.n++} d={strokeD(pts, { w: c.lw * w, seed: c.seed + s * 17.3, jitter: (o.jitter ?? 0.35) * c.lw, taper: o.taper ?? 0.2, step: 1.4 * c.lw, closed: o.closed, minW: 0.3 })} fill={o.color ?? INK} opacity={o.op} />);
const fill = (c: Ctx, pts: Pt[], color = PAPER, op?: number) => c.els.push(<path key={K.n++} d={polyD(pts)} fill={color} opacity={op} />);
const shape = (c: Ctx, pts: Pt[], s: number, o: { fill?: string; w?: number; tone?: number; closed?: boolean } = {}) => {
  fill(c, pts, o.fill ?? PAPER);
  if (o.tone) fill(c, pts, o.tone > 1 ? GREY_M : GREY_L, o.tone > 1 ? 0.5 : 0.6);
  ink(c, o.closed === false ? pts : [...pts, pts[0]], o.w ?? 1, s, { taper: 0.04 });
};
/** Sparse parallel hatching inside a polygon's bounding strip (used for trousers, shadows). */
export const hatch = (c: Ctx, a: Pt, b: Pt, d: Pt, n: number, s: number, w = 0.55) => {
  for (let i = 1; i < n; i++) { const t = i / n; const p = add(a, mul([d[0], d[1]], t)); const q = add(b, mul([d[0], d[1]], t)); ink(c, [p, q], w, s + i, { taper: 0.35, color: INK2 }); }
};

export type Joints = ReturnType<typeof joints>;
export const joints = (S: Spec, P: Pose) => {
  const H = S.H; const legLen = 0.47 * H; const hip: Pt = P.sit ? [0, 0] : [0, -legLen];
  const slump = P.slump ?? 0; const br = P.breath ?? 0;
  const lean = rad(P.lean ?? 0);
  const up = (d: number, x = 0): Pt => [hip[0] + x * Math.cos(lean) + Math.sin(lean) * d, hip[1] - Math.cos(lean) * d + Math.sin(lean) * x * 0.3];
  const torsoLen = H - legLen - S.hh - 0.05 * H - (S.hunch ?? 0) * 0.35 - slump * 4;
  const shY = torsoLen + br * 0.5;
  const shL = up(shY - 5, -(S.sh / 2 - 5.5)), shR = up(shY - 5, S.sh / 2 - 5.5);
  const neck = up(shY + 1.5 - (S.hunch ?? 0) * 0.2);
  const headC = add(up(shY + 0.05 * H + S.hh * 0.45 - (S.hunch ?? 0) * 0.55 - slump * 3), [Math.sin(lean) * 3 + (P.turn ?? 0) * 1.5, 0]);
  const ua = 0.19 * H, fa = 0.165 * H;
  const arm = (o: Pt, a: Arm | undefined, side: number) => {
    const A = a ?? { sh: 6, el: 8 }; const e = add(o, mul(dir(A.sh + (P.lean ?? 0) * side, side), ua)); const w = add(e, mul(dir(A.sh - A.el + (P.lean ?? 0) * side, side), fa));
    return { s: o, e, w, ang: A.sh - A.el + (P.lean ?? 0) * side, hand: A.hand ?? "open" };
  };
  const hL: Pt = [-S.hip / 2 + 6, hip[1] - 2], hR: Pt = [S.hip / 2 - 6, hip[1] - 2];
  const leg = (o: Pt, l: [number, number] | undefined, side: number) => {
    const [a, b] = l ?? [2, 0]; const th = 0.245 * H, sn = 0.225 * H; const lift = (side < 0 ? P.liftL : P.liftR) ?? 0;
    if (lift > 0.01) { // stepping toward the viewer: the foot rises, the knee comes forward (reads as a slightly shorter, bent leg)
      const an = add(o, [Math.sin(rad(a)) * side * (th + sn), th + sn - lift]); const k = add([(o[0] + an[0]) / 2, (o[1] + an[1]) / 2], [side * lift * 0.18, -lift * 0.1]);
      return { h: o, k, a: an, ang: a };
    }
    const k = add(o, mul(dir(a, side), th)); const an = add(k, mul(dir(a - b, side), sn));
    return { h: o, k, a: an, ang: a - b };
  };
  return { H, hip, shL, shR, neck, headC, armL: arm(shL, P.armL, -1), armR: arm(shR, P.armR, 1), legL: leg(hL, P.legL, -1), legR: leg(hR, P.legR, 1), lean, torsoTop: up(shY) };
};

// ------------------------------------------------------------------ parts
const drawLeg = (c: Ctx, S: Spec, L: Joints["legL"], side: number, i: number) => {
  const w = 14 * S.limb + 1.5, sk = S.skirt;
  const t = tube([L.h, L.k, L.a], sk ? [10 * S.limb, 8 * S.limb, 6 * S.limb] : [w, w * 0.78, w * 0.6]);
  fill(c, t.poly, PAPER); if (S.trouserTone && !sk) fill(c, t.poly, GREY_L, S.trouserTone > 1 ? 0.75 : 0.4);
  ink(c, t.L, 1, i * 3 + 1, { taper: 0.05 }); ink(c, t.R, 1, i * 3 + 2, { taper: 0.05 });
  if (!sk) { // crease + knee fold + cuff
    const m = L.k; ink(c, [add(m, [-3 * side, -6]), add(m, [1 * side, 1]), add(m, [4 * side, 5])], 0.55, i * 3 + 7, { taper: 0.4 });
    ink(c, [add(L.a, [-w * 0.33, -1]), add(L.a, [0, 0.5]), add(L.a, [w * 0.33, -1])], 0.7, i + 9, { taper: 0.2 });
  }
  // shoe
  const a = L.a; const toe = side * 7 + (Math.sin(rad(L.ang)) * side) * 4;
  const shoe: Pt[] = [add(a, [-5, -0.5]), add(a, [5, -0.5]), add(a, [5.5 + Math.max(0, toe * 0.7), 3]), add(a, [toe + side * 2, 5]), add(a, [-5.5 + Math.min(0, toe * 0.7), 5]), add(a, [-6 + Math.min(0, toe * 0.7), 3])];
  c.els.push(<path key={K.n++} d={polyD(smooth(shoe, 4, true))} fill={INK} />);
  c.els.push(<path key={K.n++} d={polyD(smooth([add(a, [-4, 0]), add(a, [3, 0]), add(a, [toe * 0.6, 2.2]), add(a, [-3, 2.2])], 3, true))} fill={INK2} opacity={0.6} />);
};
const drawArm = (c: Ctx, S: Spec, A: Joints["armL"], side: number, i: number, sleeveTone = 0) => {
  const w = 11 * S.limb + 1.5;
  const t = tube([add(A.s, [0, 3]), A.e, A.w], [w * 1.1, w * 0.86, w * 0.68]);
  fill(c, t.poly, PAPER); if (sleeveTone) fill(c, t.poly, GREY_L, sleeveTone > 1 ? 0.8 : 0.45);
  ink(c, t.L, 1, i * 5 + 1, { taper: 0.06 }); ink(c, t.R, 1, i * 5 + 2, { taper: 0.06 });
  // elbow fold
  ink(c, [add(A.e, [-2.5 * side, -3]), add(A.e, [0.5 * side, 0.5])], 0.5, i + 21, { taper: 0.4 });
  // cuff
  const d = mul(dir(A.ang, side), 1); const n: Pt = [-d[1], d[0]];
  ink(c, [add(A.w, mul(n, w * 0.38)), add(A.w, mul(n, -w * 0.38))], 0.8, i + 31, { taper: 0.1 });
  if (S.watch && side < 0) ink(c, [add(A.w, add(mul(n, w * 0.3), mul(d, 2.2))), add(A.w, add(mul(n, -w * 0.3), mul(d, 2.2)))], 1.6, i + 41, { taper: 0.05 });
  drawHand(c, S, A.w, A.ang, side, A.hand, i);
};
const drawHand = (c: Ctx, S: Spec, w: Pt, ang: number, side: number, kind: string, i: number) => {
  const d = dir(ang, side); const n: Pt = [-d[1], d[0]]; const L = (kind === "fist" || kind === "hold" ? 6.5 : 8.5) * (S.limb < 0.8 ? 1.25 : 1); const W = 3.3 * Math.max(0.9, S.limb);
  const at = (u: number, v: number): Pt => add(w, add(mul(d, u), mul(n, v)));
  const pts: Pt[] = kind === "point"
    ? [at(0, W), at(4, W * 1.1), at(6, W * 0.6), at(L + 5, W * 0.35), at(L + 5.5, -0.4), at(6.5, -W * 0.3), at(7.5, -W * 0.9), at(3, -W * 1.05), at(0, -W)]
    : [at(0, W), at(L * 0.55, W * 1.15), at(L, W * 0.55), at(L * 1.05, -W * 0.2), at(L * 0.8, -W * 0.9), at(L * 0.4, -W * 1.25 * side), at(0, -W)];
  const sm = smooth(pts, 3);
  fill(c, sm, PAPER); ink(c, sm, 0.85, i + 51, { taper: 0.1 });
  if (kind === "open") ink(c, [at(1.5, -W * 0.9), at(4.5, -W * 1.5), at(6, -W * 1.2)], 0.6, i + 81, { taper: 0.3 });
  if (kind === "open" && S.limb < 0.8) for (let k = 0; k < 2; k++) ink(c, [at(L * 0.55, W * (0.35 - k * 0.55)), at(L * 0.98, W * (0.25 - k * 0.5))], 0.45, i + 61 + k, { taper: 0.4 });
  if (kind === "fist" || kind === "hold") ink(c, [at(L * 0.35, W * 0.6), at(L * 0.75, W * 0.3)], 0.45, i + 71, { taper: 0.4 });
};
const drawTorso = (c: Ctx, S: Spec, J: Joints, P: Pose) => {
  const { shL, hip, neck } = J; const lean = J.lean; const hw = S.hip / 2, bw = (S.belly ?? 0);
  const rot = (p: number[]): Pt => [hip[0] + (p[0] - hip[0]) * Math.cos(lean) + Math.sin(lean) * (hip[1] - p[1]), p[1]];
  const sy = shL[1], hy = hip[1], waist = hy - (hy - sy) * 0.35, chest = sy + (hy - sy) * 0.22;
  const loose = S.loose ? 1.5 : 0; const jk = S.jacket ? 3.5 : 0;
  const shx = S.sh / 2 + 2 + jk * 0.6;
  const bodyPts: Pt[] = [
    add(neck, [-6, 1.5]), [-shx * 0.62, sy - 2.2], [-shx + 1, sy + 1.5], [-shx + 2.5 - loose * 0.3, sy + 10], [-shx + 7 - loose, chest + 9], [-hw - bw * 0.4 - loose - jk * 0.5, waist], [-hw - jk * 0.7, hy + (S.jacket ? 10 : 1)],
    [hw + jk * 0.7, hy + (S.jacket ? 10 : 1)], [hw + bw * 0.4 + loose + jk * 0.5, waist], [shx - 7 + loose, chest + 9], [shx - 2.5 + loose * 0.3, sy + 10], [shx - 1, sy + 1.5], [shx * 0.62, sy - 2.2], add(neck, [6, 1.5]),
  ].map(rot);
  const sm = smooth(bodyPts, 5, true);
  fill(c, sm, PAPER);
  if (S.shirtTone && !S.jacket) fill(c, sm, GREY_L, 0.4);
  if (S.jacket || S.cardigan || S.vest) fill(c, sm, GREY_L, S.jacket ? 0.8 : 0.45);
  ink(c, sm, 1, 201, { closed: true });
  if (bw) ink(c, [rot([-hw * 0.5, waist + 4]), rot([0, waist + 4 + bw * 0.6]), rot([hw * 0.5, waist + 4])], 0.5, 202, { taper: 0.4 });
  // shirt front / placket and shirt opening under jacket
  const top = rot([0, sy - 1]);
  if (P.back) { ink(c, [rot([-hw, hy - 3]), rot([hw, hy - 3])], 0.7, 213, { taper: 0.05 }); ink(c, [rot([0, sy + 2]), rot([0.5, hy - 4])], 0.4, 230, { taper: 0.5, color: INK2 }); ink(c, [rot([-hw + 4, sy + 12]), rot([-3, sy + 20])], 0.4, 231, { taper: 0.5 }); ink(c, [rot([hw - 4, sy + 12]), rot([3, sy + 20])], 0.4, 232, { taper: 0.5 }); ink(c, [rot([-7, sy - 2]), rot([0, sy + 1]), rot([7, sy - 2])], 0.8, 233, { taper: 0.1 }); }
  else if (S.jacket || S.cardigan || S.vest) {
    const op = S.vest ? 7 : 8;
    const shirt: Pt[] = [rot([-op, sy - 2]), rot([op, sy - 2]), rot([2, S.jacket ? waist : hy - 4]), rot([-2, S.jacket ? waist : hy - 4])];
    fill(c, shirt, PAPER); ink(c, [shirt[0], shirt[3]], 0.9, 203); ink(c, [shirt[1], shirt[2]], 0.9, 204);
    if (S.jacket) { // lapels + button + pocket + hem
      ink(c, [rot([-op, sy - 2]), rot([-op - 4, chest]), rot([-3, waist - 2])], 0.8, 205); ink(c, [rot([op, sy - 2]), rot([op + 4, chest]), rot([3, waist - 2])], 0.8, 206);
      ink(c, [rot([-2, waist]), rot([-hw + 2, hy + 9])], 0.8, 207); ink(c, [rot([2, waist]), rot([hw - 2, hy + 9])], 0.8, 208);
      c.els.push(<circle key={K.n++} cx={rot([-1, waist + 3])[0]} cy={waist + 3} r={0.9} fill={INK} />);
      ink(c, [rot([-hw + 1, waist + 5]), rot([-hw + 8, waist + 5])], 0.6, 209); ink(c, [rot([hw - 9, chest + 3]), rot([hw - 3, chest + 2.6])], 0.6, 210);
      ink(c, [rot([-hw - 1, chest + 8]), rot([-hw + 1, waist + 1])], 0.45, 211, { taper: 0.4 });
    }
  } else {
    ink(c, [top, rot([0.5, hy - 2])], 0.5, 212, { taper: 0.1 });
    for (let k = 0; k < 4; k++) { const p = rot([1.8, sy + 6 + k * ((hy - sy - 10) / 4)]); c.els.push(<circle key={K.n++} cx={p[0]} cy={p[1]} r={0.55} fill={INK} />); }
    // belt
    ink(c, [rot([-hw, hy - 3]), rot([hw, hy - 3])], 0.7, 213, { taper: 0.05 }); ink(c, [rot([-hw, hy + 0.5]), rot([hw, hy + 0.5])], 0.7, 214, { taper: 0.05 });
    // cloth folds
    ink(c, [rot([-hw + 3, waist - 6]), rot([-hw + 8, waist + 2])], 0.45, 215, { taper: 0.5 }); ink(c, [rot([hw - 3, chest + 8]), rot([hw - 7, waist])], 0.45, 216, { taper: 0.5 });
  }
  if (P.back) return [add(neck, [-3.6, 2]), add(neck, [-3.3, -7]), add(neck, [3.3, -7]), add(neck, [3.6, 2])] as Pt[];
  // collar
  ink(c, [rot([-6, sy - 3]), rot([-1, sy + 3]), rot([0, sy - 0.5])], 0.8, 217, { taper: 0.1 }); ink(c, [rot([6, sy - 3]), rot([1, sy + 3]), rot([0, sy - 0.5])], 0.8, 218, { taper: 0.1 });
  if (S.tie) {
    const knot = rot([S.loose ? 1.2 : 0, sy + (S.loose ? 4.5 : 1.5)]); const sway = (P.lean ?? 0) * 0.15 + (S.loose ? 1.5 : -1.2);
    const tie: Pt[] = [add(knot, [-2, 0]), add(knot, [2, 0]), add(knot, [1.2, 3]), [knot[0] + 4 + sway, waist + 2], [knot[0] + sway, waist + 6], [knot[0] - 4 + sway, waist + 2], add(knot, [-1.2, 3])];
    c.els.push(<path key={K.n++} d={polyD(smooth(tie, 2, true))} fill={INK2} />);
    ink(c, [...tie, tie[0]], 0.6, 219, { taper: 0 });
  }
  if (S.badge) { const b = rot([-hw + 4, chest + 2]); shape(c, [b, add(b, [6.5, 0]), add(b, [6.5, 4.3]), add(b, [0, 4.3])], 220, { w: 0.6 }); ink(c, [add(b, [1.2, 1.5]), add(b, [5, 1.5])], 0.4, 221); ink(c, [add(b, [1.2, 2.9]), add(b, [4, 2.9])], 0.4, 222); }
  if (S.cardigan) for (let k = 0; k < 3; k++) { const p = rot([-5.5, chest + 4 + k * 9]); c.els.push(<circle key={K.n++} cx={p[0]} cy={p[1]} r={0.8} fill={INK} />); }
  // neck
  const nk: Pt[] = [add(neck, [-3.6 * Math.max(0.8, S.limb), 2]), add(neck, [-3.3, -7]), add(neck, [3.3, -7]), add(neck, [3.6 * Math.max(0.8, S.limb), 2])];
  return nk;
};
const MOUTH: Record<Mouth, { w: number; o: number; up?: number; teeth?: boolean; round?: boolean }> = {
  rest: { w: 5, o: 0 }, closed: { w: 4.4, o: 0 }, flat: { w: 5.6, o: 0, up: -0.2 }, smile: { w: 6, o: 0, up: 1.2 }, sigh: { w: 4, o: 1.2, up: -0.6, round: true },
  A: { w: 5, o: 3.6 }, E: { w: 6, o: 1.6, teeth: true }, O: { w: 3.2, o: 3, round: true }, U: { w: 2.6, o: 1.6, round: true }, M: { w: 4.6, o: 0, up: -0.1 }, F: { w: 5, o: 0.9, teeth: true }, L: { w: 4.8, o: 2.4, teeth: true },
};
const drawHead = (c: Ctx, S: Spec, J: Joints, P: Pose, f: number) => {
  const [hx, hy] = J.headC; const w = S.hw, h = S.hh; const jaw = S.jaw ?? 1; const tu = P.turn ?? 0; const tilt = rad(P.headTilt ?? 0);
  const R = (p: number[]): Pt => { const x = p[0], y = p[1]; return [hx + x * Math.cos(tilt) - y * Math.sin(tilt), hy + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
  // skull + face contour, 3/4 turn shifts the far side in
  const l = -w / 2 * (1 - Math.max(0, tu) * 0.12), r = w / 2 * (1 + Math.min(0, tu) * 0.12);
  const top = -h * 0.55; const chinY = h * 0.5 * (0.85 + 0.15 * jaw);
  const face: Pt[] = [[l * 0.5, top], [l * 0.95, top * 0.6], [l * 1.03, -h * 0.05], [l * 0.92, h * 0.16], [l * 0.7 * (jaw > 1 ? 0.85 : 1), h * 0.34], [l * 0.32 + tu * 1.2, chinY * 0.98], [tu * 2, chinY], [r * 0.32 + tu * 1.2, chinY * 0.98], [r * 0.7 * (jaw > 1 ? 0.85 : 1), h * 0.34], [r * 0.92, h * 0.16], [r * 1.03, -h * 0.05], [r * 0.95, top * 0.6], [r * 0.5, top]].map(R);
  const sm = smooth(face, 5, true);
  // ears
  const earSide = tu > 0.15 ? -1 : tu < -0.15 ? 1 : 0;
  for (const sd of earSide ? [earSide] : [-1, 1]) {
    const ex = (sd < 0 ? l : r) * 1.02; const ear = [[ex, -h * 0.04], [ex + sd * 2.8, -h * 0.09], [ex + sd * 3.2, h * 0.06], [ex + sd * 1.2, h * 0.17], [ex, h * 0.14]].map((p) => R(p as Pt));
    const es = smooth(ear, 3); fill(c, es); ink(c, es, 0.8, 301 + sd, { taper: 0.15 }); ink(c, [R([ex + sd * 1.3, -h * 0.01]), R([ex + sd * 1.6, h * 0.08])], 0.4, 305 + sd);
  }
  fill(c, sm, PAPER);
  if (P.back) { hair(c, S, R, w, h, tu, true); ink(c, sm, 1, 310, { closed: true }); return; }
  ink(c, sm, 1, 311, { closed: true });
  // features
  const fx = tu * w * 0.2; const ey = -h * 0.06; const es = w * 0.22;
  const [gx, gy] = P.eyes ?? [0, 0]; const blink = P.blink ?? 0; const brow = P.brow ?? 0;
  for (const sd of [-1, 1]) {
    const ex = fx + sd * es * (1 - sd * tu * 0.18); const e = R([ex, ey]);
    const lid = S.bags ? 0.55 : 0.25; // Martin's heavy lids
    if (blink > 0.6) ink(c, [R([ex - 1.8, ey + 0.3]), R([ex, ey + 0.8]), R([ex + 1.8, ey + 0.3])], 0.75, 320 + sd, { taper: 0.2 });
    else {
      c.els.push(<ellipse key={K.n++} cx={e[0] + gx * 0.9} cy={e[1] + gy * 0.6 + lid * 0.5} rx={1.05} ry={1.25 * (1 - lid * 0.5) * (1 - blink)} fill={INK} />);
      ink(c, [R([ex - 2.2, ey - 0.6 + lid * 0.4]), R([ex, ey - 1.6 + lid * 0.9]), R([ex + 2.2, ey - 0.6 + lid * 0.4])], 0.55, 322 + sd, { taper: 0.3 });
    }
    if (S.bags) { ink(c, [R([ex - 2.2, ey + 2.2]), R([ex, ey + 3.3]), R([ex + 2, ey + 2.4])], 0.45, 324 + sd, { taper: 0.4 }); ink(c, [R([ex - 1.5, ey + 3.9]), R([ex + 0.3, ey + 4.6]), R([ex + 1.8, ey + 4])], 0.35, 326 + sd, { taper: 0.5 }); }
    // eyebrows (distinctive, thick on Alex)
    const bh = ey - 4.2 - brow * 1.2 - (sd * (P.browAsym ?? 0)) * 1; const inner = sd > 0 ? -1 : 1;
    const bw2 = S.hair === "untidy" ? 1.6 : 1.0;
    ink(c, [R([ex + inner * 2.6, bh + 0.2 + (brow < 0 ? brow * 0.9 : 0)]), R([ex, bh - 0.8]), R([ex - inner * 2.8, bh + 0.6 - (brow < 0 ? brow * 0.4 : 0)])], bw2, 328 + sd, { taper: 0.35 });
  }
  // glasses
  if (S.glasses) {
    for (const sd of [-1, 1]) {
      const ex = fx + sd * es * (1 - sd * tu * 0.18);
      const g = S.glasses === "rect" ? [[ex - 3.3, ey - 2], [ex + 3.3, ey - 2], [ex + 3.1, ey + 1.9], [ex - 3.1, ey + 1.9]] : smooth([[ex - 3, ey], [ex, ey - 2.8], [ex + 3, ey], [ex, ey + 2.8]], 4, true).map((p) => [p[0], p[1]]);
      ink(c, [...g, g[0]].map((p) => R(p as Pt)), 0.55, 340 + sd, { taper: 0 });
    }
    ink(c, [R([fx - es + 3.3, ey - 1]), R([fx, ey - 1.6]), R([fx + es - 3.3, ey - 1])], 0.5, 343);
    ink(c, [R([fx - es - 3.3, ey - 1.3]), R([l * 1.0, ey - 0.8])], 0.5, 344); ink(c, [R([fx + es + 3.3, ey - 1.3]), R([r * 1.0, ey - 0.8])], 0.5, 345);
  }
  // nose (3/4 hook toward the turned side)
  const nz = S.nose ?? 1; const ns = tu >= 0 ? 1 : -1;
  ink(c, [R([fx + ns * 0.4, ey + 0.5]), R([fx + ns * (1.6 + Math.abs(tu) * 1.6) * nz, ey + 6.5 * nz]), R([fx + ns * 0.2, ey + 7.6 * nz]), R([fx - ns * 1.3, ey + 7.2 * nz])], 0.8, 350, { taper: 0.25 });
  // mouth (phoneme shapes)
  const M = MOUTH[P.mouth ?? "rest"]; const my = ey + 7.8 * nz + (chinY - ey - 7.8 * nz) * 0.42; const mx = fx * 0.8;
  if (S.moustache) c.els.push(<path key={K.n++} d={polyD(smooth([R([mx - 4.5, my - 1]), R([mx, my - 3]), R([mx + 4.5, my - 1]), R([mx, my - 0.6])], 3, true))} fill={INK2} />);
  if (M.o < 0.3) ink(c, [R([mx - M.w / 2, my - (M.up ?? 0) * 0.6]), R([mx, my + (M.up ?? 0) * 0.5]), R([mx + M.w / 2, my - (M.up ?? 0) * 0.6])], 0.8, 360, { taper: 0.3 });
  else {
    const o = M.o; const mw = M.w / 2;
    const mp: Pt[] = M.round ? [[mx - mw, my], [mx, my - o * 0.5], [mx + mw, my], [mx, my + o * 0.6]] : [[mx - mw, my - 0.3], [mx, my - o * 0.25], [mx + mw, my - 0.3], [mx + mw * 0.5, my + o * 0.6], [mx - mw * 0.5, my + o * 0.6]];
    const msm = smooth(mp.map(R), 3, true); c.els.push(<path key={K.n++} d={polyD(msm)} fill={INK2} />);
    if (M.teeth) c.els.push(<path key={K.n++} d={polyD([R([mx - mw * 0.7, my - 0.2]), R([mx + mw * 0.7, my - 0.2]), R([mx + mw * 0.6, my + o * 0.25]), R([mx - mw * 0.6, my + o * 0.25])])} fill={PAPER} />);
    ink(c, [...msm, msm[0]], 0.55, 361, { taper: 0 });
  }
  // cheek / age lines
  if ((S.lines ?? 0) >= 1) { ink(c, [R([fx - es - 1.5, ey + 5]), R([mx - M.w / 2 - 1.6, my + 0.5])], 0.4, 370, { taper: 0.5 }); ink(c, [R([fx + es + 1.5, ey + 5]), R([mx + M.w / 2 + 1.6, my + 0.5])], 0.4, 371, { taper: 0.5 }); }
  if ((S.lines ?? 0) >= 1) ink(c, [R([fx - 3, ey - 7.5 - brow]), R([fx + 3, ey - 7.8 - brow])], 0.35, 372, { taper: 0.5 });
  hair(c, S, R, w, h, tu, false);
};
const hair = (c: Ctx, S: Spec, R: (p: number[]) => Pt, w: number, h: number, tu: number, back: boolean) => {
  const top = -h * 0.55; const hw = w / 2;
  switch (S.hair) {
    case "untidy": { // short, slightly untidy: cap mass + tufts
      const pts: Pt[] = [[-hw * 1.05, -h * 0.05], [-hw * 1.08, top * 0.6], [-hw * 0.7, top * 1.08], [-hw * 0.2, top * 1.16], [hw * 0.35, top * 1.18], [hw * 0.8, top * 1.02], [hw * 1.08, top * 0.6], [hw * 1.05, -h * 0.02], [hw * 0.93, top * 0.42], [hw * 0.55, top * 0.62], [hw * 0.1, top * 0.55 + 1], [-hw * 0.25, top * 0.7], [-hw * 0.6, top * 0.55], [-hw * 0.92, top * 0.38]];
      const src = back ? [[-hw * 1.05, h * 0.15], ...pts.slice(1, 7), [hw * 1.05, h * 0.15], [0, h * 0.22]] as Pt[] : pts;
      const sm = smooth(src.map(R), 4, true); fill(c, sm, GREY_M, 0.6); ink(c, sm, 0.9, 401, { closed: true });
      for (let k = 0; k < 6; k++) { const x = -hw * 0.75 + k * hw * 0.3; ink(c, [R([x, top * 0.9 - (k % 2)]), R([x + 2.2, top * 0.66])], 0.5, 402 + k, { taper: 0.5 }); }
      ink(c, [R([hw * 0.25, top * 1.15]), R([hw * 0.55, top * 1.4]), R([hw * 0.45, top * 1.12])], 0.6, 409, { taper: 0.3 });
      break;
    }
    case "receding": { // high forehead, sides and a few thin strands on top
      for (const sd of [-1, 1]) { const side: Pt[] = [[sd * hw * 0.98, -h * 0.02], [sd * hw * 1.08, top * 0.5], [sd * hw * 0.78, top * 0.85], [sd * hw * 0.88, top * 0.5], [sd * hw * 0.9, -h * 0.06]]; const sm = smooth(side.map(R), 3, true); fill(c, sm, GREY_M, 0.55); ink(c, sm, 0.7, 411 + sd, { closed: true }); }
      for (let k = 0; k < 3; k++) ink(c, [R([-hw * 0.55 + k * 3.4, top * 0.9]), R([-hw * 0.1 + k * 3.2, top * 0.99]), R([hw * 0.35 + k * 1.2, top * 0.9])], 0.3, 415 + k, { taper: 0.6, color: INK2 });
      if (back) { const sm = smooth([[-hw, -h * 0.02], [-hw * 0.9, top * 0.5], [hw * 0.9, top * 0.5], [hw, -h * 0.02], [0, h * 0.18]].map((p) => R(p as Pt)), 4, true); fill(c, sm, GREY_M, 0.55); ink(c, sm, 0.7, 419, { closed: true }); }
      break;
    }
    case "bun": {
      const pts: Pt[] = [[-hw * 1.06, -h * 0.02], [-hw * 1.02, top * 0.75], [-hw * 0.3, top * 1.1], [hw * 0.5, top * 1.08], [hw * 1.05, top * 0.7], [hw * 1.06, -h * 0.02], [hw * 0.8, top * 0.55], [0, top * 0.82], [-hw * 0.8, top * 0.55]];
      const sm = smooth(pts.map(R), 4, true); fill(c, sm, GREY_L, 0.9); ink(c, sm, 0.9, 421, { closed: true });
      const bun = smooth([[hw * 0.2, top * 1.05], [hw * 0.55, top * 1.5], [hw * 1.0, top * 1.35], [hw * 0.9, top * 0.95]].map(R), 4, true); fill(c, bun, GREY_L, 0.9); ink(c, bun, 0.9, 422, { closed: true });
      for (let k = 0; k < 3; k++) ink(c, [R([-hw * 0.5 + k * 4, top * 0.95]), R([hw * 0.2 + k * 3, top * 0.75])], 0.4, 423 + k, { taper: 0.5 });
      break;
    }
    case "bald": {
      for (const sd of [-1, 1]) { const sm = smooth([[sd * hw * 1.0, h * 0.02], [sd * hw * 1.06, -h * 0.2], [sd * hw * 0.85, -h * 0.3], [sd * hw * 0.9, -h * 0.05]].map((p) => R(p as Pt)), 3, true); fill(c, sm, GREY_M, 0.6); ink(c, sm, 0.6, 431 + sd, { closed: true }); }
      ink(c, [R([-hw * 0.4, top * 0.8]), R([-hw * 0.2, top * 0.9])], 0.4, 434, { taper: 0.5 });
      break;
    }
    case "curly": {
      const ring: Pt[] = []; for (let k = 0; k <= 12; k++) { const a = Math.PI * (1.05 + k / 12 * 0.9); ring.push([Math.cos(a) * hw * 1.18, top * 0.25 + Math.sin(a) * h * 0.42]); }
      ring.forEach((p, k) => { const sm = smooth([[p[0] - 2.4, p[1]], [p[0], p[1] - 2.6], [p[0] + 2.4, p[1]], [p[0], p[1] + 2.2]].map((q) => R(q as Pt)), 3, true); fill(c, sm, GREY_M, 0.55); ink(c, sm, 0.55, 441 + k, { closed: true }); });
      break;
    }
    case "parted": {
      const pts: Pt[] = [[-hw * 1.04, -h * 0.05], [-hw * 1.04, top * 0.7], [-hw * 0.4, top * 1.08], [hw * 0.6, top * 1.02], [hw * 1.05, top * 0.65], [hw * 1.02, -h * 0.05], [hw * 0.9, top * 0.5], [-hw * 0.35, top * 0.72], [-hw * 0.85, top * 0.5]];
      const sm = smooth(pts.map(R), 4, true); fill(c, sm, PAPER); ink(c, sm, 0.8, 451, { closed: true });
      ink(c, [R([-hw * 0.35, top * 1.06]), R([-hw * 0.35, top * 0.72])], 0.5, 452);
      for (let k = 0; k < 4; k++) ink(c, [R([-hw * 0.2 + k * 3, top * 1.0]), R([hw * 0.3 + k * 2.4, top * 0.65])], 0.35, 453 + k, { taper: 0.5 });
      break;
    }
    case "bob": {
      const pts: Pt[] = [[-hw * 1.2, h * 0.3], [-hw * 1.18, top * 0.6], [-hw * 0.4, top * 1.12], [hw * 0.5, top * 1.1], [hw * 1.18, top * 0.6], [hw * 1.2, h * 0.3], [hw * 0.95, h * 0.28], [hw * 0.92, top * 0.35], [-hw * 0.3, top * 0.62], [-hw * 0.92, top * 0.35], [-hw * 0.95, h * 0.28]];
      const sm = smooth(pts.map(R), 4, true); fill(c, sm, GREY_M, 0.75); ink(c, sm, 0.9, 461, { closed: true });
      break;
    }
  }
};

// ------------------------------------------------------------------ component
export type FigProps = { spec: Spec; pose: Pose; x: number; y: number; s: number; boil?: number; seed?: number; flip?: boolean; lw?: number; front?: (J: Joints) => React.ReactNode; behind?: (J: Joints) => React.ReactNode; frame?: number };
export const Figure: React.FC<FigProps> = ({ spec, pose, x, y, s, boil = 0, seed = 1, flip, lw = 2.3, front, behind, frame = 0 }) => {
  const J = joints(spec, pose); const c: Ctx = { lw: lw / s, seed: seed * 31 + boil * 977, els: [] };
  const P = pose; const sleeve = spec.jacket ? 2 : spec.cardigan || spec.vest ? (spec.vest ? 0 : 1) : spec.shirtTone ?? 0;
  const order = ["armB", "legs", "torso", "neck", "head", "armF"];
  // back arm = the one raised across the body draws in front; default: left behind, right in front
  const crossL = (P.armL?.el ?? 0) > 60, crossR = (P.armR?.el ?? 0) > 60;
  let nk: Pt[] = [];
  const parts: Record<string, () => void> = {
    legs: () => { if (!P.sit) { drawLeg(c, spec, J.legL, -1, 1); drawLeg(c, spec, J.legR, 1, 2); if (spec.skirt) { const h = J.hip; const hw2 = spec.hip / 2, L2 = 0.25 * spec.H; const sk = smooth([[h[0] - hw2 - 1, h[1] - 5], [h[0] + hw2 + 1, h[1] - 5], [h[0] + hw2 + 4, h[1] + L2 * 0.5], [h[0] + hw2 + 6, h[1] + L2], [h[0], h[1] + L2 + 1.5], [h[0] - hw2 - 6, h[1] + L2], [h[0] - hw2 - 4, h[1] + L2 * 0.5]], 4, true); fill(c, sk, GREY_L, 0.7); ink(c, [...sk, sk[0]], 1, 501); ink(c, [[h[0] - 4, h[1] + 4], [h[0] - 6, h[1] + 0.23 * spec.H]], 0.45, 502, { taper: 0.5 }); } } },
    torso: () => { nk = drawTorso(c, spec, J, P); },
    neck: () => { fill(c, nk); ink(c, [nk[0], nk[1]], 0.8, 510); ink(c, [nk[2], nk[3]], 0.8, 511); },
    head: () => drawHead(c, spec, J, P, frame),
    armB: () => { if (!crossL) drawArm(c, spec, J.armL, -1, 1, sleeve); else if (!crossR) drawArm(c, spec, J.armR, 1, 2, sleeve); if (!crossL && !crossR) drawArm(c, spec, J.armR, 1, 2, sleeve); },
    armF: () => { if (crossL) drawArm(c, spec, J.armL, -1, 1, sleeve); if (crossR) drawArm(c, spec, J.armR, 1, 2, sleeve); },
  };
  if (P.back) { parts.legs(); parts.torso(); drawHead(c, spec, J, P, frame); drawArm(c, spec, J.armL, -1, 1, sleeve); drawArm(c, spec, J.armR, 1, 2, sleeve); }
  else order.forEach((k) => parts[k]());
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {behind?.(J)}
      {c.els}
      {front?.(J)}
    </g>
  );
};
export const footShadow = (x: number, y: number, s: number, w = 36) => <ellipse cx={x} cy={y + 2 * s} rx={w * s} ry={w * s * 0.22} fill={GREY_L} opacity={0.55} />;
export { noise };
