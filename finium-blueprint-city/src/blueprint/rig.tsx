/**
 * BlueprintCharacter / CharacterRig / WalkingCycle.
 *
 * A 3D articulated skeleton (pelvis, spine, neck, head, shoulders, elbows, wrists, hips, knees, ankles, toes)
 * posed in world metres and projected through the fixed camera, then drawn as architectural entourage:
 * hull-outlined torso, capsule limbs, shod feet, hair silhouettes, paper fills for hidden-line removal.
 *
 * Walking is driven by distance travelled, not time: each foot is planted at a fixed point on the ground for
 * its stance phase and swings to the next plant, the hips drop to keep both legs within reach, and the knee is
 * solved by two-bone IK. Feet therefore never slide, and the cadence follows each person's speed.
 */
import React from "react";
import { PAPER, qw } from "./core";
import { scr, toCam, type Cam } from "./camera";
import { C, clamp01, lerp, mod, smooth, type V3 } from "./core";
import { TONE, bucketOf } from "./pen";
import { hull } from "./arch";

export type Top = "shirt" | "jacket" | "coat" | "dress" | "apron" | "hoodie" | "vest" | "tee";
export type Bottom = "trousers" | "skirt" | "shorts";
export type Hair = "short" | "bun" | "long" | "cap" | "bald" | "pony" | "curly";
export type BagKind = "none" | "tote" | "backpack" | "shoulder" | "briefcase";
export type Spec = { s: number; build: number; child?: boolean; top: Top; bottom: Bottom; hair: Hair; bag: BagKind; glasses?: boolean; seed: number };
export type Act = "idle" | "phone" | "talk" | "wait" | "read" | "sip" | "reach" | "pay" | "watch" | "water" | "serve" | "look" | "type" | "receive" | "handover" | "lead" | "led" | "wave" | "carry" | "eat" | "scan" | "stock" | "door";
export type Hold = "none" | "cup" | "bag" | "shopbag" | "box" | "phone" | "tray" | "can" | "basket";

/** What a controller supplies each frame (compatible with routes.sample()). */
export type PoseIn = {
  x: number; z: number; y?: number; h: number; dist: number; v: number;
  kind: "walk" | "stand" | "sit" | "reach" | "hidden"; act: string; hold: string; k: number; sitK: number; seat: number; t: number; seed: number;
  /** optional cycling pose: crank angle (rad) and bike frame dims */
  bike?: { crank: number; lean: number };
};

type J = V3;
type Part = { depth: number; d: string; fill: "paper" | "ink" | "none"; fo?: number; lines?: string; w?: number; tube?: number };

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export type Skeleton = {
  F: V3; R: V3; pelvis: J; chest: J; neck: J; head: J; headR: number;
  hipL: J; hipR: J; kneeL: J; kneeR: J; ankL: J; ankR: J; toeL: J; toeR: J; heelL: J; heelR: J;
  shL: J; shR: J; elL: J; elR: J; haL: J; haR: J; pitch: number; twist: number; lean: number; dims: ReturnType<typeof dimsOf>;
};
const dimsOf = (sp: Spec) => {
  const s = sp.s, b = sp.build;
  const headK = sp.child ? 1.32 : 1;
  return {
    s, b, footH: 0.075 * s, shin: 0.44 * s, thigh: 0.45 * s, hipOff: 0.088 * s * b, torso: 0.5 * s, shW: 0.19 * s * b,
    chestD: 0.11 * s * b, pelW: 0.15 * s * b, neck: 0.075 * s, headR: 0.108 * s * headK, ua: 0.3 * s, fa: 0.26 * s, foot: 0.25 * s,
    limbR: { thigh: 0.072 * s * b, shin: 0.052 * s * b, ua: 0.046 * s * b, fa: 0.038 * s * b },
  };
};

/** Two-bone IK: knee/elbow position bending toward `bend`. */
const ik = (a: V3, c: V3, l1: number, l2: number, bend: V3): V3 => {
  const dv = sub(c, a);
  const d = Math.min(len(dv), (l1 + l2) * 0.9995);
  const dir = norm(dv);
  const ca = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  let perp = sub(bend, mul(dir, dot(bend, dir)));
  if (len(perp) < 1e-4) perp = [0, 0, 1];
  perp = norm(perp);
  return add(a, add(mul(dir, l1 * ca), mul(perp, l1 * sa)));
};

/** CharacterRig: pose a skeleton for this frame. */
export const pose = (sp: Spec, p: PoseIn): Skeleton => {
  const D = dimsOf(sp);
  const F: V3 = [Math.sin(p.h), 0, Math.cos(p.h)];
  const R: V3 = [Math.cos(p.h), 0, -Math.sin(p.h)];
  const base: V3 = [p.x, p.y ?? 0, p.z];
  const L = (x: number, y: number, z: number): V3 => [base[0] + R[0] * x + F[0] * z, base[1] + y, base[2] + R[2] * x + F[2] * z];
  const walkW = p.kind === "walk" ? clamp01(p.v / 0.45) : 0;
  const S = 1.22 * D.s;               // stride per cycle (two steps)
  const sigma = 0.6;
  const legs = [1, -1].map((sg) => {
    const ph = p.dist / S + (sg > 0 ? 0 : 0.5);
    const u = mod(ph, 1);
    let rel: number, lift: number;
    if (u < sigma) { rel = S * (sigma / 2 - u); lift = 0; }
    else { const q = (u - sigma) / (1 - sigma); rel = -S * sigma / 2 + smooth(q) * S * sigma; lift = 0.12 * D.s * Math.sin(Math.PI * q); }
    return { sg, u, rel: rel * walkW, lift: lift * walkW };
  });
  // idle weight shift (stand) so nobody is frozen
  const idle = p.kind === "walk" ? 0 : Math.sin(p.t * qw(0.9) + p.seed * 2.1);
  const Lleg = D.thigh + D.shin;
  let hipY = D.footH + Lleg * 0.985 - 0.012 * D.s * walkW;
  for (const g of legs) hipY = Math.min(hipY, D.footH + g.lift * 0.5 + Math.sqrt(Math.max(0, (Lleg * 0.998) ** 2 - g.rel ** 2)));
  const sway = 0.018 * D.s * walkW * Math.sin(2 * Math.PI * (p.dist / S)) + 0.012 * D.s * idle;
  let pelvis = L(sway, hipY, 0);
  const sitK = p.kind === "sit" ? p.sitK : 0;
  const bike = p.bike;
  let lean = 0.05 * walkW + (p.act === "phone" ? 0.06 : 0) + (p.act === "type" ? 0.12 : 0) + (p.act === "stock" ? 0.25 : 0);
  if (bike) lean = 0.42;
  const twist = 0.13 * walkW * Math.sin(2 * Math.PI * (p.dist / S));
  // seated pelvis
  if (sitK > 0) pelvis = [lerp(pelvis[0], base[0], sitK), lerp(pelvis[1], base[1] + p.seat + 0.06 * D.s, sitK), lerp(pelvis[2], base[2], sitK)];
  if (bike) pelvis = L(0, 0.95 * D.s + 0.02, -0.05);
  const up = (k: number, l: number): V3 => [F[0] * Math.sin(k) * l, Math.cos(k) * l, F[2] * Math.sin(k) * l];
  const chest = add(pelvis, up(lean, D.torso));
  const tw = (x: number, z: number): V3 => { const c = Math.cos(twist), s = Math.sin(twist); return add(mul(R, x * c + z * s), mul(F, -x * s + z * c)); };
  const shR = add(chest, tw(D.shW, 0)), shL = add(chest, tw(-D.shW, 0));
  const neck = add(chest, [0, D.neck, 0]);
  let pitch = p.act === "phone" || p.act === "read" ? 0.35 : p.act === "type" ? 0.15 : p.act === "look" ? -0.12 : 0;
  if (p.act === "pay" || p.act === "scan") pitch = 0.22;
  const head = add(add(neck, [0, D.headR * 0.95, 0]), mul(F, D.headR * 0.18 + Math.sin(pitch) * D.headR * 0.5));
  // ---------------- legs
  const hipR = add(pelvis, mul(R, D.hipOff)), hipL = add(pelvis, mul(R, -D.hipOff));
  const legOut = legs.map((g) => {
    const hip = g.sg > 0 ? hipR : hipL;
    let ank: V3 = L(g.sg * 0.1 * D.s * D.b * 0.9 + sway * 0.3, D.footH + g.lift, g.rel);
    if (sitK > 0) {
      const kneeS = add(add(hip, mul(F, D.thigh * 0.97)), [0, -0.02, 0]);
      const ankS: V3 = [kneeS[0] + F[0] * 0.08, base[1] + D.footH, kneeS[2] + F[2] * 0.08];
      ank = [lerp(ank[0], ankS[0], sitK), lerp(ank[1], ankS[1], sitK), lerp(ank[2], ankS[2], sitK)];
    }
    if (bike) {
      const a = bike.crank + (g.sg > 0 ? 0 : Math.PI);
      ank = L(g.sg * 0.12 * D.s, 0.36 + 0.17 * Math.sin(a) + 0.05, 0.17 + 0.17 * Math.cos(a));
    }
    const knee = ik(hip, ank, D.thigh, D.shin, F);
    const flat = sitK > 0.5 || p.kind !== "walk" ? 0 : g.lift > 0 ? -0.25 : 0;
    const toe = add(ank, add(mul(F, D.foot * 0.72 * Math.cos(flat)), [0, -D.footH * 0.75 + D.foot * 0.3 * Math.sin(-flat), 0]));
    const heel = add(ank, add(mul(F, -D.foot * 0.22), [0, -D.footH * 0.75, 0]));
    return { knee, ank, toe, heel };
  });
  // ---------------- arms
  const swingR = -0.38 * walkW * Math.cos(2 * Math.PI * legs[0].u);
  const swingL = -0.38 * walkW * Math.cos(2 * Math.PI * legs[1].u);
  const arm = (sg: number, sh: V3) => {
    let th = sg > 0 ? swingR : swingL; // forward rotation of upper arm
    let be = 0.18 + 0.3 * Math.max(0, th); // elbow bend
    let ab = 0.07 + 0.03 * idle * sg;     // abduction
    const right = sg > 0;
    const act = p.act, hold = p.hold;
    if (right) {
      if (hold === "cup") { th = 0.25 + 0.05 * th; be = 1.4; }
      if (act === "sip") { const k = Math.max(0, Math.sin(p.t * qw(0.8) + p.seed)); th = 0.25 + 0.5 * k; be = 1.4 + 0.9 * k; }
      if (hold === "shopbag" || hold === "bag" || hold === "basket") { th *= 0.3; be = 0.12; ab = 0.16; }
      if (hold === "phone" || act === "phone") { th = 0.45; be = 1.75; ab = 0.1; }
      if (hold === "umbrella") { th = 0.42; be = 1.25; ab = 0.12; }
      if (act === "pay" || act === "reach" || act === "handover" || act === "receive" || act === "scan") { const k = act === "scan" ? 1 : p.k; th = lerp(th, 1.15, k); be = lerp(be, 0.35, k); }
      if (act === "talk") { th = 0.35 + 0.18 * Math.sin(p.t * qw(2.7) + p.seed); be = 1.05 + 0.35 * Math.sin(p.t * qw(1.9) + p.seed * 2); }
      if (act === "wave") { th = 2.4; be = 0.4 + 0.4 * Math.sin(p.t * qw(9)); ab = 0.4; }
      if (act === "water") { th = 0.75; be = 0.4; }
      if (act === "serve" || hold === "tray") { th = 0.55; be = 1.3; ab = 0.2; }
      if (act === "stock") { th = 1.0 + 0.2 * Math.sin(p.t * qw(1.7)); be = 0.5; }
      if (act === "led") { th = 0.25; be = 0.1; ab = 0.55; }
      if (act === "eat") { const k = Math.max(0, Math.sin(p.t * qw(1.1) + p.seed)); th = 0.45 + 0.25 * k; be = 1.2 + 0.8 * k; }
    } else {
      if (act === "lead") { th = 0.1; be = 0.12; ab = 0.38; }
      if (act === "talk") { th = 0.12; be = 0.35; }
      if (act === "read") { th = 0.4; be = 1.5; }
      if (act === "phone") { th = 0.3; be = 1.4; ab = 0.15; }
    }
    if (hold === "box") { th = 0.6; be = 0.9; ab = 0.12; }
    if (act === "type") { th = 0.38; be = 1.2; ab = 0.12; }
    if (sitK > 0.5 && act === "idle") { th = 0.35; be = 0.95; ab = 0.1; }
    if (bike) { th = 1.05; be = 0.3; ab = 0.12; }
    const dirU: V3 = norm(add(add(mul(R, sg * Math.sin(ab)), [0, -Math.cos(ab) * Math.cos(th), 0]), mul(F, Math.cos(ab) * Math.sin(th))));
    const el = add(sh, mul(dirU, D.ua));
    const th2 = th + be;
    const dirF: V3 = norm(add(add(mul(R, sg * Math.sin(ab) * 0.6), [0, -Math.cos(th2), 0]), mul(F, Math.sin(th2))));
    const ha = add(el, mul(dirF, D.fa));
    return { el, ha };
  };
  const aR = arm(1, shR), aL = arm(-1, shL);
  return {
    F, R, pelvis, chest, neck, head, headR: D.headR, hipL, hipR,
    kneeR: legOut[0].knee, kneeL: legOut[1].knee, ankR: legOut[0].ank, ankL: legOut[1].ank,
    toeR: legOut[0].toe, toeL: legOut[1].toe, heelR: legOut[0].heel, heelL: legOut[1].heel,
    shL, shR, elL: aL.el, elR: aR.el, haL: aL.ha, haR: aR.ha, pitch, twist, lean, dims: D,
  };
};

// ----------------------------------------------------------------------------- drawing helpers (screen space)
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const pathOf = (pts: [number, number][], close = true) => pts.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("") + (close ? "Z" : "");
/** Capsule outline between two screen points with radii (tapered limb). */
const capsule = (a: [number, number], ra: number, b: [number, number], rb: number): [number, number][] => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const pts: [number, number][] = [];
  const n = 6;
  for (let i = 0; i <= n; i++) { const t = ang + Math.PI / 2 - (Math.PI * i) / n; pts.push([b[0] + rb * Math.cos(t), b[1] + rb * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = ang - Math.PI / 2 - (Math.PI * i) / n; pts.push([a[0] + ra * Math.cos(t), a[1] + ra * Math.sin(t)]); }
  return pts;
};
const circle = (c: [number, number], r: number, n = 14): [number, number][] => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i / n) * Math.PI * 2), c[1] + r * Math.sin((i / n) * Math.PI * 2)]);

/** BlueprintCharacter: draw a posed skeleton. Returns null when off-screen. */
export const Figure: React.FC<{ cam: Cam; sp: Spec; p: PoseIn; tone?: number; ink?: string }> = ({ cam, sp, p, tone, ink }) => {
  if (p.kind === "hidden") return null;
  const sk = pose(sp, p);
  return drawSkeleton(cam, sp, p, sk, tone, ink);
};

export const drawSkeleton = (cam: Cam, sp: Spec, p: PoseIn, sk: Skeleton, toneOverride?: number, inkOverride?: string) => {
  const P = (v: V3) => { const q = toCam(cam, v); return { s: scr(cam, q), z: q[2] }; };
  const pel = P(sk.pelvis);
  if (pel.z < 1) return null;
  if (pel.s[0] < -80 || pel.s[0] > cam.W + 80 || pel.s[1] < -120 || pel.s[1] > cam.H + 160) return null;
  const k = cam.f / pel.z; // px per metre
  if (k * sp.s * 1.75 < 3) return null;
  const D = sk.dims;
  const parts: Part[] = [];
  const limb = (a: V3, b: V3, ra: number, rb: number, fill: Part["fill"] = "paper") => {
    const A = P(a), B = P(b);
    parts.push({ depth: (A.z + B.z) / 2, d: pathOf(capsule(A.s, ra * k, B.s, rb * k)), fill });
  };
  /** Seamless jointed limb: one outlined tube through the joints. */
  const tube = (pts: V3[], r: number, bias = 0) => {
    const S = pts.map(P);
    const d = S.map((q, i) => `${i ? "L" : "M"}${f1(q.s[0])} ${f1(q.s[1])}`).join("");
    parts.push({ depth: S.reduce((m, q) => m + q.z, 0) / S.length + bias, d, fill: "none", tube: Math.max(1.2, 2 * r * k) });
  };
  void limb;
  const trousers = sp.bottom === "trousers";
  const legR = trousers ? D.limbR.thigh * 0.9 : D.limbR.shin * 0.95;
  tube([sk.hipR, sk.kneeR, sk.ankR], legR);
  tube([sk.hipL, sk.kneeL, sk.ankL], legR);
  // shoes: hull of a small block heel..toe
  for (const [heel, toe, ank] of [[sk.heelR, sk.toeR, sk.ankR], [sk.heelL, sk.toeL, sk.ankL]] as [V3, V3, V3][]) {
    const w = mul(sk.R, 0.045 * D.s);
    const pts = [add(heel, w), sub(heel, w), add(toe, w), sub(toe, w), add(add(heel, w), [0, 0.07 * D.s, 0]), sub(add(heel, [0, 0.07 * D.s, 0]), w), add(add(toe, w), [0, 0.04 * D.s, 0]), sub(add(toe, [0, 0.04 * D.s, 0]), w), add(ank, w), sub(ank, w)];
    const sc = pts.map((q) => P(q).s);
    const h = hull(sc);
    const sole = [P(heel).s, P(toe).s];
    parts.push({ depth: P(ank).z - 0.01, d: pathOf(h), fill: "paper", lines: `M${f1(sole[0][0])} ${f1(sole[0][1])}L${f1(sole[1][0])} ${f1(sole[1][1])}` });
  }
  // torso: hull of an 8-point box (pelvis to shoulders); coat and dress extend it
  const ring = (c: V3, hw: number, hd: number, tw = 0, n = 10): V3[] => {
    const cs = Math.cos(tw), sn = Math.sin(tw);
    const Rr = add(mul(sk.R, cs), mul(sk.F, -sn)), Ff = add(mul(sk.F, cs), mul(sk.R, sn));
    return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return add(c, add(mul(Rr, hw * Math.cos(a)), mul(Ff, hd * Math.sin(a)))); });
  };
  const hipTop = add(sk.pelvis, [0, 0.03 * D.s, 0]);
  const spine = (k: number) => add(sk.pelvis, mul(sub(sk.chest, sk.pelvis), k));
  // tapered torso: hip, waist, ribcage, shoulder line, shoulder caps
  const torsoPts = [
    ...ring(hipTop, D.pelW * 1.02, D.chestD * 0.85, 0),
    ...ring(spine(0.42), D.pelW * 0.86, D.chestD * 0.8, sk.twist * 0.4),
    ...ring(spine(0.78), D.shW * 0.92, D.chestD * 0.95, sk.twist * 0.8),
    ...ring(add(sk.chest, [0, 0.005, 0]), D.shW * 1.02, D.chestD * 0.8, sk.twist),
    ...ring(add(sk.chest, [0, 0.04 * D.s, 0]), D.shW * 0.55, D.chestD * 0.6, sk.twist),
  ];
  const longTop = sp.top === "coat" || sp.top === "dress";
  if (longTop) {
    const hemY = sp.top === "dress" ? 0.5 * D.s : 0.62 * D.s;
    const hem: V3 = [sk.pelvis[0], (p.y ?? 0) + hemY + (p.kind === "sit" ? 0.15 : 0), sk.pelvis[2]];
    torsoPts.push(...ring(hem, D.pelW * (sp.top === "dress" ? 1.4 : 1.18), D.chestD * 1.15));
  } else if (sp.bottom === "skirt") {
    const hem: V3 = [sk.pelvis[0], (p.y ?? 0) + 0.55 * D.s + (p.kind === "sit" ? 0.12 : 0), sk.pelvis[2]];
    const sk2 = [...ring(hipTop, D.pelW, D.chestD * 0.85), ...ring(hem, D.pelW * 1.35, D.chestD * 1.15)];
    parts.push({ depth: P(sk.pelvis).z - 0.005, d: pathOf(hull(sk2.map((q) => P(q).s))), fill: "paper" });
  } else if (sp.bottom === "shorts") {
    // nothing extra: legs already narrower below the knee
  }
  const tsc = torsoPts.map((q) => P(q).s);
  const front = dot(sk.F, norm(sub(cam.pos, sk.chest))) > 0.1;
  let det = "";
  const seg = (a: V3, b: V3) => { const A = P(a).s, B = P(b).s; det += `M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}`; };
  const fz = (y: number, x = 0, zf = 1): V3 => add(add(sk.pelvis, [0, y, 0]), add(mul(sk.R, x), mul(sk.F, D.chestD * zf)));
  if (k > 18) {
    seg(fz(0.04 * D.s, -D.pelW), fz(0.04 * D.s, D.pelW)); // waist / belt
    if (front && (sp.top === "jacket" || sp.top === "coat")) { seg(fz(D.torso, 0), fz(longTop ? -0.3 * D.s : 0.02, 0)); seg(fz(D.torso, -0.07 * D.s), fz(D.torso - 0.16 * D.s, 0)); seg(fz(D.torso, 0.07 * D.s), fz(D.torso - 0.16 * D.s, 0)); }
    if (front && (sp.top === "shirt" || sp.top === "vest")) { seg(fz(D.torso, -0.05 * D.s), fz(D.torso - 0.08 * D.s, 0)); seg(fz(D.torso, 0.05 * D.s), fz(D.torso - 0.08 * D.s, 0)); }
    if (front && sp.top === "apron") { seg(fz(D.torso - 0.1 * D.s, -0.1 * D.s), fz(-0.35 * D.s, -0.12 * D.s)); seg(fz(D.torso - 0.1 * D.s, 0.1 * D.s), fz(-0.35 * D.s, 0.12 * D.s)); seg(fz(-0.35 * D.s, -0.12 * D.s), fz(-0.35 * D.s, 0.12 * D.s)); }
    if (sp.top === "hoodie") { const b0 = add(sk.neck, mul(sk.F, -0.08 * D.s)); seg(add(b0, mul(sk.R, -0.08 * D.s)), add(b0, [0, 0.06 * D.s, 0])); seg(add(b0, [0, 0.06 * D.s, 0]), add(b0, mul(sk.R, 0.08 * D.s))); }
  }
  parts.push({ depth: P(sk.chest).z, d: pathOf(hull(tsc)), fill: "paper", lines: det || undefined });
  // backpack
  if (sp.bag === "backpack") {
    const c = add(add(sk.chest, [0, -0.2 * D.s, 0]), mul(sk.F, -D.chestD - 0.09 * D.s));
    const pts = [...ring(add(c, [0, 0.17 * D.s, 0]), 0.15 * D.s, 0.08 * D.s), ...ring(add(c, [0, -0.17 * D.s, 0]), 0.16 * D.s, 0.09 * D.s)];
    parts.push({ depth: P(c).z, d: pathOf(hull(pts.map((q) => P(q).s))), fill: "paper" });
  }
  // arms
  tube([sk.shR, sk.elR, sk.haR], D.limbR.ua * 0.95, -0.01);
  tube([sk.shL, sk.elL, sk.haL], D.limbR.ua * 0.95, -0.01);
  // shoulder bag / tote
  if (sp.bag === "tote" || sp.bag === "shoulder") {
    const side = mul(sk.R, -(D.shW + 0.06 * D.s));
    const top = add(add(sk.pelvis, [0, 0.12 * D.s, 0]), side), bot = add(add(sk.pelvis, [0, -0.2 * D.s, 0]), side);
    const pts = [...ring(top, 0.03 * D.s, 0.15 * D.s), ...ring(bot, 0.04 * D.s, 0.17 * D.s)];
    const A = P(sk.shL).s, Bq = P(top).s;
    parts.push({ depth: P(top).z - 0.02, d: pathOf(hull(pts.map((q) => P(q).s))), fill: "paper", lines: `M${f1(A[0])} ${f1(A[1])}L${f1(Bq[0])} ${f1(Bq[1])}` });
  }
  // held props
  const hand = sk.haR;
  if (p.hold === "cup") { const c = P(add(hand, [0, 0.05 * D.s, 0])); const r = 0.04 * k, h = 0.11 * k; parts.push({ depth: c.z - 0.02, d: pathOf([[c.s[0] - r, c.s[1] - h / 2], [c.s[0] + r, c.s[1] - h / 2], [c.s[0] + r * 0.8, c.s[1] + h / 2], [c.s[0] - r * 0.8, c.s[1] + h / 2]]), fill: "paper", lines: `M${f1(c.s[0] - r)} ${f1(c.s[1] - h / 2 + h * 0.18)}L${f1(c.s[0] + r)} ${f1(c.s[1] - h / 2 + h * 0.18)}` }); }
  if (p.hold === "shopbag" || p.hold === "bag" || p.hold === "basket") {
    const w = 0.17 * D.s, dd = 0.08 * D.s, hh = p.hold === "basket" ? 0.18 * D.s : 0.34 * D.s;
    const top = add(hand, [0, -0.08 * D.s, 0]);
    const pts = [...ring(top, dd, w, 0), ...ring(add(top, [0, -hh, 0]), dd, w, 0)];
    const T = P(top).s, Hs = P(hand).s;
    let ln = `M${f1(T[0] - 3)} ${f1(T[1])}L${f1(Hs[0])} ${f1(Hs[1])}L${f1(T[0] + 3)} ${f1(T[1])}`;
    if (p.hold === "shopbag" && k > 20) { const a = P(add(top, add([0, 0.12 * D.s, 0], mul(sk.F, 0.05 * D.s)))).s; ln += `M${f1(T[0])} ${f1(T[1])}L${f1(a[0])} ${f1(a[1])}`; }
    parts.push({ depth: P(top).z - 0.02, d: pathOf(hull(pts.map((q) => P(q).s))), fill: "paper", lines: ln });
  }
  if (p.hold === "box") {
    const c = add(add(sk.pelvis, [0, 0.32 * D.s, 0]), mul(sk.F, 0.28 * D.s));
    const pts = [...ring(add(c, [0, 0.14 * D.s, 0]), 0.22 * D.s, 0.17 * D.s), ...ring(add(c, [0, -0.14 * D.s, 0]), 0.22 * D.s, 0.17 * D.s)];
    const a = P(add(c, [0, 0.14 * D.s, 0])).s;
    parts.push({ depth: P(c).z - 0.08, d: pathOf(hull(pts.map((q) => P(q).s))), fill: "paper", lines: `M${f1(a[0] - 0.2 * D.s * k)} ${f1(a[1])}L${f1(a[0] + 0.2 * D.s * k)} ${f1(a[1])}` });
  }
  if (p.hold === "phone" || p.act === "phone") { const c = P(add(hand, [0, 0.04, 0])); parts.push({ depth: c.z - 0.02, d: pathOf([[c.s[0] - 0.035 * k, c.s[1] - 0.07 * k], [c.s[0] + 0.035 * k, c.s[1] - 0.07 * k], [c.s[0] + 0.035 * k, c.s[1] + 0.05 * k], [c.s[0] - 0.035 * k, c.s[1] + 0.05 * k]]), fill: "ink", fo: 0.35 }); }
  if (p.hold === "tray") { const c = add(hand, [0, 0.04, 0]); const pts = ring(c, 0.2 * D.s, 0.15 * D.s); parts.push({ depth: P(c).z - 0.02, d: pathOf(hull(pts.map((q) => P(q).s))), fill: "paper" }); }
  if (p.hold === "can") { const c = P(add(hand, [0, -0.08, 0])); parts.push({ depth: c.z - 0.02, d: pathOf([[c.s[0] - 0.07 * k, c.s[1] - 0.06 * k], [c.s[0] + 0.07 * k, c.s[1] - 0.06 * k], [c.s[0] + 0.07 * k, c.s[1] + 0.08 * k], [c.s[0] - 0.07 * k, c.s[1] + 0.08 * k]]), fill: "paper", lines: `M${f1(c.s[0] + 0.07 * k)} ${f1(c.s[1] - 0.04 * k)}L${f1(c.s[0] + 0.2 * k)} ${f1(c.s[1] - 0.12 * k)}` }); }
  // neck
  tube([add(sk.chest, [0, -0.02, 0]), add(sk.neck, [0, 0.03 * D.s, 0])], 0.04 * D.s, 0.002);
  if (p.hold === "umbrella") {
    const tip = add(hand, [0, 1.05 * D.s, 0]);
    const cR = 0.55 * D.s, cy = tip[1] - 0.12 * D.s;
    const rim: V3[] = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return [tip[0] + Math.cos(a) * cR, cy - 0.18 * D.s, tip[2] + Math.sin(a) * cR] as V3; });
    const apex = P(add(tip, [0, 0.08 * D.s, 0])).s;
    const rs = rim.map((q) => P(q).s);
    const H = P(hand).s, T2 = P(tip).s;
    let ribs = `M${f1(H[0])} ${f1(H[1])}L${f1(T2[0])} ${f1(T2[1])}`;
    for (const q of rs) ribs += `M${f1(apex[0])} ${f1(apex[1])}L${f1(q[0])} ${f1(q[1])}`;
    parts.push({ depth: P(tip).z - 1, d: pathOf(hull([...rs, apex])), fill: "paper", lines: ribs });
  }
  // head + hair
  const Hc = P(sk.head);
  const hr = sk.headR * k;
  const headPts = circle(Hc.s, hr, 16);
  // hair silhouette from points on the head sphere, chosen by style
  const hairPts: [number, number][] = [];
  const back = mul(sk.F, -1);
  const sph = (dirv: V3, r = sk.headR * 1.04) => P(add(sk.head, mul(norm(dirv), r))).s;
  const style = sp.hair;
  if (style !== "bald") {
    for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) {
      const a = (i / 18) * Math.PI * 2, e = (j / 6) * Math.PI / 2;
      const d: V3 = add(add(mul(sk.R, Math.cos(a) * Math.cos(e)), mul(sk.F, Math.sin(a) * Math.cos(e))), [0, Math.sin(e), 0]);
      const fwd = dot(d, sk.F);
      const keep = style === "cap" ? d[1] > 0.05 : d[1] > 0.25 - (fwd < 0 ? 0.55 : 0) || (fwd < -0.3 && d[1] > -0.5);
      if (keep) hairPts.push(sph(d, sk.headR * (style === "curly" ? 1.14 : 1.05)));
    }
    if (style === "long") for (const y of [-0.9, -1.8]) for (const x of [-0.85, 0.85]) hairPts.push(P(add(add(sk.head, mul(back, sk.headR * 0.55)), add([0, sk.headR * y, 0], mul(sk.R, sk.headR * x)))).s);
    if (style === "bun") for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; hairPts.push(P(add(add(sk.head, add(mul(back, sk.headR * 0.95), [0, sk.headR * 0.55, 0])), add(mul(sk.R, Math.cos(a) * sk.headR * 0.42), [0, Math.sin(a) * sk.headR * 0.42, 0]))).s); }
    if (style === "pony") hairPts.push(P(add(sk.head, add(mul(back, sk.headR * 1.25), [0, -sk.headR * 0.9, 0]))).s, P(add(sk.head, add(mul(back, sk.headR * 1.1), [0, sk.headR * 0.1, 0]))).s);
  }
  const headLines: string[] = [];
  if (front && k > 22) { const n0 = P(add(sk.head, add(mul(sk.F, sk.headR * 0.98), [0, -sk.headR * 0.05, 0]))).s, n1 = P(add(sk.head, add(mul(sk.F, sk.headR * 1.12), [0, -sk.headR * 0.25, 0]))).s; headLines.push(`M${f1(n0[0])} ${f1(n0[1])}L${f1(n1[0])} ${f1(n1[1])}`); }
  if (sp.glasses && front && k > 26) { const g0 = P(add(sk.head, add(mul(sk.F, sk.headR * 0.95), add([0, sk.headR * 0.1, 0], mul(sk.R, -sk.headR * 0.5))))).s, g1 = P(add(sk.head, add(mul(sk.F, sk.headR * 0.95), add([0, sk.headR * 0.1, 0], mul(sk.R, sk.headR * 0.5))))).s; headLines.push(`M${f1(g0[0])} ${f1(g0[1])}L${f1(g1[0])} ${f1(g1[1])}`); }
  parts.push({ depth: Hc.z, d: pathOf(headPts), fill: "paper", lines: headLines.join("") || undefined });
  if (hairPts.length > 2) {
    const hp = hull(hairPts);
    const brim = style === "cap" ? (() => { const c = add(sk.head, add(mul(sk.F, sk.headR * 0.9), [0, sk.headR * 0.18, 0])); return pathOf(hull(ring(c, sk.headR * 0.75, sk.headR * 0.4).map((q) => P(q).s))); })() : "";
    parts.push({ depth: Hc.z - 0.005 * (dot(sk.F, norm(sub(cam.pos, sk.head))) < 0 ? 1 : -1), d: pathOf(hp) + brim, fill: "ink", fo: style === "cap" ? 0.16 : 0.24 });
  }
  parts.sort((a, b) => b.depth - a.depth);
  const b = toneOverride ?? bucketOf(pel.z);
  const T = TONE[Math.min(TONE.length - 1, b)];
  const col = inkOverride ?? T.c;
  const sw = Math.max(0.45, Math.min(1.0, 0.25 + k * 0.012)) * T.w;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {parts.map((q, i) => q.tube ? (
        <g key={i}>
          <path d={q.d} fill="none" stroke={col} strokeOpacity={T.o} strokeWidth={q.tube + 2 * sw} />
          <path d={q.d} fill="none" stroke={PAPER} strokeWidth={q.tube} />
          <path d={q.d} fill="none" stroke={C.ink} strokeOpacity={0.05} strokeWidth={q.tube} />
        </g>
      ) : (
        <g key={i}>
          <path d={q.d} fill={q.fill === "paper" ? PAPER : q.fill === "ink" ? col : "none"} fillOpacity={q.fill === "ink" ? q.fo ?? 0.2 : 1} stroke={col} strokeWidth={sw} strokeOpacity={T.o} />
          {q.fill === "paper" ? <path d={q.d} fill={C.ink} fillOpacity={0.05} stroke="none" /> : null}
          {q.lines ? <path d={q.lines} fill="none" stroke={col} strokeWidth={sw * 0.75} strokeOpacity={T.o * 0.9} /> : null}
        </g>
      ))}
    </g>
  );
};
