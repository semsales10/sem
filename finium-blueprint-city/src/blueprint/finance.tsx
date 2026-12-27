/**
 * Finance layer (fictional, illustrative): FinancialTransaction, TransactionPulse, FinancialAnnotation,
 * FinancialConnection and FinancialRoutingNode. Thin dotted construction-style lavender paths drawn in world space,
 * stroke-dashoffset pulses, small receipts and opacity fades. Invisible most of the loop; each element is tied to the
 * moment the matching character acts (payment reach, boarding), read from the compiled routes.
 */
import React from "react";
import { scr, toCam, type Cam } from "./camera";
import { C, clamp01, since, smooth, type V3, qw } from "./core";
import { eventTime, eventTimes, BUS } from "./cast";
import { FinancialNetwork, ambientTx, nodeScreen, type NetEvents } from "./network";

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const S = (cam: Cam, p: V3) => { const q = toCam(cam, p); return q[2] < 0.8 ? null : { s: scr(cam, q), k: cam.f / q[2] }; };
/** Envelope: 0 before a, ramps in over `fi`, holds, fades out by b. Signed loop time, so it wraps across the seam. */
const env = (t: number, a: number, b: number, fi = 0.4, fo = 1.2) => { const u = since(t, a), L = b - a; return u < 0 || u > L ? 0 : Math.min(smooth(u / fi), smooth((L - u) / fo)); };

const polyScreen = (cam: Cam, pts: V3[]) => {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.5));
    for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n; const p = S(cam, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); if (p) out.push(p.s); }
  }
  let len = 0; for (let i = 1; i < out.length; i++) len += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]);
  return { d: out.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join(""), len };
};

/** FinancialConnection: dotted construction path; a pulse travels along it between t0 and t0+dur. */
export const FinancialConnection: React.FC<{ cam: Cam; pts: V3[]; t: number; t0: number; dur: number; life: number; w?: number; color?: string }> = ({ cam, pts, t, t0, dur, life, w = 0.9, color = C.fin }) => {
  const o = env(t, t0 - 0.2, t0 + life, 0.5, 1.6);
  if (o <= 0.001) return null;
  const { d, len } = polyScreen(cam, pts);
  if (len < 2) return null;
  const u = clamp01(since(t, t0) / dur);
  const seg = Math.min(70, len * 0.18);
  const drawn = len * smooth(clamp01(since(t, t0) / (dur * 0.7)));
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={color} strokeOpacity={0.55 * o} strokeWidth={w} strokeDasharray="1.2 4.2" />
      <path d={d} stroke={color} strokeOpacity={0.35 * o} strokeWidth={w * 0.6} strokeDasharray={`${drawn} ${len + 10}`} />
      {u > 0 && u < 1 ? <path d={d} stroke={C.fin} strokeOpacity={0.95 * o} strokeWidth={w * 1.7} strokeDasharray={`${seg} ${len + seg}`} strokeDashoffset={seg - u * (len + seg)} /> : null}
    </g>
  );
};

/** TransactionPulse: expanding lavender ring at a point plus a small settled dot. */
export const TransactionPulse: React.FC<{ cam: Cam; at: V3; t: number; t0: number; life?: number; r?: number }> = ({ cam, at, t, t0, life = 4.5, r = 0.5 }) => {
  const p = S(cam, at); if (!p) return null;
  const u = since(t, t0);
  if (u < -0.3 || u > life) return null;
  const o = env(t, t0 - 0.3, t0 + life, 0.3, 1.4);
  const rings = [0, 0.45].map((d, i) => { const v = clamp01((u - d) / 1.3); return v > 0 && v < 1 ? <circle key={i} cx={p.s[0]} cy={p.s[1]} r={Math.max(2, r * p.k * (0.25 + v))} fill="none" stroke={C.fin} strokeWidth={0.9} strokeOpacity={(1 - v) * 0.9 * o} /> : null; });
  return (
    <g>
      {rings}
      <circle cx={p.s[0]} cy={p.s[1]} r={Math.max(1.6, 0.07 * p.k)} fill={C.fin} fillOpacity={0.9 * o} />
      <circle cx={p.s[0]} cy={p.s[1]} r={Math.max(3.2, 0.16 * p.k)} fill="none" stroke={C.fin2} strokeWidth={0.6} strokeOpacity={0.7 * o} />
    </g>
  );
};

/** FinancialAnnotation: small receipt with a leader line (merchant-side amounts, monospace). */
export const FinancialAnnotation: React.FC<{ cam: Cam; at: V3; t: number; t0: number; life?: number; text: string; dx?: number; dy?: number; sub?: string }> = ({ cam, at, t, t0, life = 3.6, text, dx = 26, dy = -30, sub }) => {
  const p = S(cam, at); if (!p) return null;
  const o = env(t, t0 + 0.25, t0 + life, 0.45, 1.0);
  if (o <= 0.001) return null;
  const lift = 4 * smooth(clamp01(since(t, t0 + 0.25) / 1.2));
  const x = p.s[0] + dx, y = p.s[1] + dy - lift;
  const fs = 11.5;
  return (
    <g opacity={o}>
      <path d={`M${f1(p.s[0])} ${f1(p.s[1])}L${f1(x - 3)} ${f1(y + 4)}L${f1(x + text.length * fs * 0.62)} ${f1(y + 4)}`} fill="none" stroke={C.fin2} strokeWidth={0.6} strokeDasharray="2 2" />
      <text x={x} y={y} fill={C.fin} fontFamily="JetBrains Mono, DejaVu Sans Mono, monospace" fontSize={fs} letterSpacing={0.4}>{text}</text>
      {sub ? <text x={x} y={y + 15} fill={C.fin2} fontFamily="Inter, sans-serif" fontSize={8.5} letterSpacing={0.8} opacity={0.85}>{sub}</text> : null}
    </g>
  );
};

/** FinancialRoutingNode: small construction node (double circle + cross ticks) that wakes when paths pass. */
export const FinancialRoutingNode: React.FC<{ cam: Cam; at: V3; o: number; t: number }> = ({ cam, at, o, t }) => {
  if (o <= 0.001) return null;
  const p = S(cam, at); if (!p) return null;
  const r = Math.max(4, 0.42 * p.k);
  const spin = t * qw(0.6);
  const ticks = [0, 1, 2, 3].map((i) => { const a = spin + (i * Math.PI) / 2; return `M${f1(p.s[0] + Math.cos(a) * r * 1.25)} ${f1(p.s[1] + Math.sin(a) * r * 0.6 * 1.25)}L${f1(p.s[0] + Math.cos(a) * r * 1.6)} ${f1(p.s[1] + Math.sin(a) * r * 0.6 * 1.6)}`; }).join("");
  return (
    <g opacity={o} fill="none" stroke={C.fin}>
      <ellipse cx={p.s[0]} cy={p.s[1]} rx={r} ry={r * 0.6} strokeWidth={0.9} />
      <ellipse cx={p.s[0]} cy={p.s[1]} rx={r * 0.45} ry={r * 0.27} strokeWidth={0.6} strokeDasharray="1.5 2" />
      <path d={ticks} strokeWidth={0.6} />
    </g>
  );
};

// ----------------------------------------------------------------------------- the choreography
const CAFE_TERM: V3 = [14.27, 1.12, 5.45];
const GROC_TERM: V3 = [12.62, 1.04, 12.05];
const REST_TERM: V3 = [-8.95, 1.08, 4.0];
const HOME_DOOR: V3 = [10.2, 1.2, 29.25];

/** Every street-level moment feeds the network; wires and deals run through it on their own beat. */
const program = (): NetEvents => {
  const tc = eventTime("coffee"), tg = eventTime("grocery"), tr = eventTime("restaurant");
  const boards = eventTimes("board");
  const ti = 21.6, ta = 26.4, rec = [41.0, 43.6, 46.2];
  return {
    tx: [
      { a: "cafeT", b: "cafe>gR0>gR3>hub", t0: tc + 0.5, dur: 5.2 },
      { a: "grocT", b: "grocery>gR1>gL1>gL3>hub", t0: tg + 0.5, dur: 5.2 },
      ...boards.map((b) => ({ a: "busT", b: "hub", t0: b + 0.2, dur: 4.2, w: 1.1 })),
      { a: "restT", b: "restaurant>gL0>gR0>gR3>hub", t0: tr + 0.5, dur: 5.4 },
      // allocation: the payroll lands at home and splits into finer flows
      { a: "home", b: "homeT", t0: ta + 0.3, dur: 1.4, w: 1.1, trail: 50 },
      { a: "home", b: "grocT", t0: ta + 0.5, dur: 2.2, w: 1.0, trail: 60 },
      { a: "home", b: "busT", t0: ta + 0.7, dur: 2.6, w: 1.0, trail: 60 },
      { a: "home", b: "hub", t0: ta + 0.9, dur: 4.0, w: 1.0, trail: 70 },
      ...rec.map((r) => ({ a: "homeT", b: "home>R4>gR2>gR3>hub", t0: r + 0.3, dur: 4.6, w: 1.2 })),
      // background settlement traffic from the far blocks
      { a: "R6", b: "hub", t0: 3.5, dur: 3.0, w: 1.0 },
      { a: "L5", b: "hub", t0: 14.0, dur: 3.0, w: 1.0 },
      { a: "R7", b: "hub", t0: 33.0, dur: 2.6, w: 1.0 },
      { a: "L4", b: "hub", t0: 44.0, dur: 3.2, w: 1.0 },
      { a: "gL0", b: "gR0>gR3>hub", t0: 57.0, dur: 3.6, w: 1.0 },
      { a: "gR0", b: "gL0>gL3>hub", t0: 25.0, dur: 3.6, w: 1.0 },
      { a: "gL1", b: "gR1>gR3>hub", t0: 39.5, dur: 3.4, w: 1.0 },
      ...ambientTx(),
    ],
    wires: [
      { a: "hub", b: "gL3>gL0>office", t0: 4.2, dur: 2.4, label: "WIRE · RECEIVED", ref: "REF 0418-7A", dx: 22, dy: -10 },
      { a: "hub", b: "R6", t0: 11.0, dur: 1.6, label: "WIRE · SETTLED", ref: "REF 0418-7F", dx: 16, dy: -12 },
      { a: "officeT", b: "home", t0: ti, dur: 1.6, label: "PAYROLL · WIRE", ref: "income → allocation", dx: 18, dy: -16 },
      { a: "R6", b: "office", t0: 30.4, dur: 1.9, label: "WIRE · RECEIVED", ref: "REF 0419-02", dx: 22, dy: -10 },
      { a: "hub", b: "L5", t0: 37.0, dur: 1.6, label: "WIRE · SETTLED", ref: "REF 0419-0C", dx: -16, dy: -12 },
      { a: "office", b: "hub", t0: 49.6, dur: 2.2, label: "CLEARED", ref: "batch 14 · settled", dx: 18, dy: -14 },
      { a: "hub", b: "gR3>gR0>gR2>R4", t0: 54.6, dur: 2.6, label: "WIRE · RECEIVED", ref: "REF 0419-1D", dx: 18, dy: -12 },
      { a: "hub", b: "R7", t0: 1.0, dur: 1.5, label: "WIRE · SETTLED", ref: "REF 0418-6C", dx: 16, dy: -12 },
      { a: "L4", b: "gL3>gL1>flats", t0: 8.4, dur: 2.0, label: "WIRE · RECEIVED", ref: "REF 0418-81", dx: -18, dy: -12 },
      { a: "hub", b: "gR3>gR1>grocery", t0: 16.0, dur: 2.4, label: "SUPPLIER · PAID", ref: "REF 0418-90", dx: 18, dy: -12 },
      { a: "R5", b: "service", t0: 26.8, dur: 1.6, label: "WIRE · SETTLED", ref: "REF 0419-05", dx: -16, dy: -12 },
      { a: "hub", b: "gL3>gL0>restaurant", t0: 34.4, dur: 2.4, label: "WIRE · RECEIVED", ref: "REF 0419-0A", dx: 18, dy: -14 },
      { a: "office", b: "R6", t0: 42.4, dur: 1.8, label: "WIRE · SENT", ref: "REF 0419-11", dx: 16, dy: -12 },
      { a: "hub", b: "L7", t0: 46.8, dur: 1.4, label: "WIRE · SETTLED", ref: "REF 0419-14", dx: -16, dy: -12 },
    ],
    deals: [
      { a: "office", b: "R6", t0: 7.6, label: "DEAL · MATCHED", ref: "2 parties · confirmed" },
      { a: "R4", b: "L5", t0: 17.2, label: "DEAL · MATCHED", ref: "terms locked" },
      { a: "office", b: "R4", t0: 33.6, label: "DEAL · CLOSED", ref: "both sides signed" },
      { a: "R5", b: "L7", t0: 45.0, label: "DEAL · MATCHED", ref: "2 parties · confirmed" },
      { a: "grocery", b: "office", t0: 52.2, label: "INVOICE · MATCHED", ref: "net 30 · approved" },
      { a: "home", b: "L4", t0: 2.6, label: "DEAL · MATCHED", ref: "lease · signed" },
      { a: "cafe", b: "flats", t0: 12.6, label: "ORDER · MATCHED", ref: "standing order" },
      { a: "R7", b: "L5", t0: 24.4, label: "DEAL · MATCHED", ref: "2 parties · confirmed" },
      { a: "restaurant", b: "R4", t0: 39.0, label: "DEAL · CLOSED", ref: "catering · signed" },
      { a: "R8", b: "service", t0: 57.2, label: "DEAL · MATCHED", ref: "terms locked" },
    ],
  };
};
const PROGRAM = program();

export const FinanceLayer: React.FC<{ cam: Cam; t: number }> = ({ cam, t }) => {
  const tc = eventTime("coffee"), tg = eventTime("grocery"), tr = eventTime("restaurant");
  const boards = eventTimes("board");
  const ti = 21.6, ta = 26.4, rec = [41.0, 43.6, 46.2];
  const home = nodeScreen(cam, "home");
  const homeP: V3 = [10.65, 4.95, 29.25];
  return (
    <g>
      <FinancialNetwork cam={cam} t={t} ev={PROGRAM} />
      {/* street-level receipts where the money starts */}
      <TransactionPulse cam={cam} at={CAFE_TERM} t={t} t0={tc} r={0.32} />
      <FinancialAnnotation cam={cam} at={CAFE_TERM} t={t} t0={tc} text="+$4.50" dx={-58} dy={-34} />
      <TransactionPulse cam={cam} at={GROC_TERM} t={t} t0={tg} r={0.32} />
      <FinancialAnnotation cam={cam} at={GROC_TERM} t={t} t0={tg} text="$42.80" dx={-62} dy={-30} />
      {boards.map((b, i) => <TransactionPulse key={i} cam={cam} at={[BUS.door[0] + 0.25, 1.3, BUS.door[1]]} t={t} t0={b} r={0.22} life={2.4} />)}
      <Tick cam={cam} at={[BUS.door[0] + 0.25, 1.95, BUS.door[1]]} t={t} t0={boards[0]} />
      <TransactionPulse cam={cam} at={REST_TERM} t={t} t0={tr} r={0.32} />
      <FinancialAnnotation cam={cam} at={REST_TERM} t={t} t0={tr} text="+$28.60" dx={18} dy={-34} />
      <TransactionPulse cam={cam} at={[-10.4, 3.0, 34.5]} t={t} t0={ti} r={0.45} life={3.0} />
      {/* allocation at home */}
      {home ? <FinancialRoutingNode cam={cam} at={homeP} o={env(t, ta - 0.4, ta + 6.4, 0.5, 1.5)} t={t} /> : null}
      <FinancialAnnotation cam={cam} at={homeP} t={t} t0={ta} life={4.4} text="allocate" dx={-84} dy={-22} />
      {/* recurring obligation */}
      {rec.map((r, i) => <TransactionPulse key={`r${i}`} cam={cam} at={HOME_DOOR} t={t} t0={r} r={0.42} life={2.6} />)}
      <FinancialAnnotation cam={cam} at={HOME_DOOR} t={t} t0={rec[0]} life={rec[2] - rec[0] + 2.8} text="↻ monthly" dx={18} dy={-28} />
    </g>
  );
};

/** Subtle transit confirmation: a small lavender tick above the bus door. */
const Tick: React.FC<{ cam: Cam; at: V3; t: number; t0: number }> = ({ cam, at, t, t0 }) => {
  const p = S(cam, at); if (!p) return null;
  const o = env(t, t0 - 0.1, t0 + 2.4, 0.3, 0.9);
  if (o <= 0.001) return null;
  const k = Math.max(3, 0.12 * p.k);
  const draw = smooth(clamp01(since(t, t0) / 0.5));
  return <path d={`M${f1(p.s[0] - k)} ${f1(p.s[1])}L${f1(p.s[0] - k * 0.3)} ${f1(p.s[1] + k * 0.7)}L${f1(p.s[0] + k)} ${f1(p.s[1] - k * 0.8)}`} fill="none" stroke={C.fin} strokeWidth={1} strokeOpacity={o} strokeDasharray={`${draw * k * 4} 99`} strokeLinecap="round" />;
};
