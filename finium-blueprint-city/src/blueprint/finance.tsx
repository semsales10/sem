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
const G = 0.03; // ground height for paths
const CAFE_TERM: V3 = [14.27, 1.12, 5.45];
const GROC_TERM: V3 = [12.62, 1.04, 12.05];
const REST_TERM: V3 = [-8.95, 1.08, 4.0];
const NODE_R: V3 = [8.6, G, 45.6];
const NODE_L: V3 = [-8.6, G, 45.6];
const HOME: V3 = [10.5, G, 29.25];
const ALLOC: V3 = [9.2, G, 29.25];

export const FinanceLayer: React.FC<{ cam: Cam; t: number }> = ({ cam, t }) => {
  const tc = eventTime("coffee"), tg = eventTime("grocery"), tr = eventTime("restaurant");
  const boards = eventTimes("board");
  const nodeR = Math.max(env(t, tc + 1.5, tc + 6.5, 0.6, 1.5), env(t, tg + 1.5, tg + 6.5, 0.6, 1.5), env(t, 27.5, 33.5, 0.6, 1.5), env(t, 41.5, 50, 0.6, 2));
  const nodeL = env(t, tr + 1.4, tr + 6.5, 0.6, 1.5);
  const ti = 21.6, ta = 26.4, rec = [41.0, 43.6, 46.2];
  return (
    <g>
      {/* 0–10 s: coffee */}
      <TransactionPulse cam={cam} at={CAFE_TERM} t={t} t0={tc} r={0.32} />
      <FinancialAnnotation cam={cam} at={CAFE_TERM} t={t} t0={tc} text="+$4.50" dx={-58} dy={-34} />
      <FinancialConnection cam={cam} t={t} t0={tc + 0.6} dur={4.2} life={6.4} pts={[CAFE_TERM, [13.6, G, 5.45], [11.6, G, 8.4], [10.5, G, 8.4], [8.6, G, 8.6], NODE_R]} />
      <FinancialConnection cam={cam} t={t} t0={tc + 3.8} dur={3.2} life={5.4} w={0.7} pts={[NODE_R, [8.6, G, 58], [8.6, G, 110]]} />
      {/* 10–20 s: grocery checkout, transit */}
      <TransactionPulse cam={cam} at={GROC_TERM} t={t} t0={tg} r={0.32} />
      <FinancialAnnotation cam={cam} at={GROC_TERM} t={t} t0={tg} text="$42.80" dx={-62} dy={-30} />
      <FinancialConnection cam={cam} t={t} t0={tg + 0.6} dur={4.0} life={6.2} pts={[GROC_TERM, [12.0, G, 12.4], [10.5, G, 12.9], [8.6, G, 13.4], NODE_R]} />
      <FinancialConnection cam={cam} t={t} t0={tg + 3.6} dur={3.2} life={5.4} w={0.7} pts={[NODE_R, [8.6, G, 58], [8.6, G, 110]]} />
      {boards.map((b, i) => <TransactionPulse key={i} cam={cam} at={[BUS.door[0] + 0.25, 1.3, BUS.door[1]]} t={t} t0={b} r={0.22} life={2.4} />)}
      <Tick cam={cam} at={[BUS.door[0] + 0.25, 1.95, BUS.door[1]]} t={t} t0={boards[0]} />
      {/* 20–30 s: income from the office to home, then allocation into finer paths */}
      <TransactionPulse cam={cam} at={[-10.5, 9.6, 33.0]} t={t} t0={ti} r={0.45} life={3.6} />
      <FinancialConnection cam={cam} t={t} t0={ti + 0.2} dur={4.4} life={6.6} w={1.0} pts={[[-10.5, 9.6, 33.0], [-10.5, G, 33.0], [-7.0, G, 33.0], [7.0, G, 30.4], [ALLOC[0], G, ALLOC[2]]]} />
      <FinancialAnnotation cam={cam} at={[-10.5, 9.6, 33.0]} t={t} t0={ti} text="income" dx={14} dy={-14} life={3.4} />
      <TransactionPulse cam={cam} at={ALLOC} t={t} t0={ta} r={0.55} life={4.6} />
      <FinancialRoutingNode cam={cam} at={ALLOC} o={env(t, ta - 0.4, ta + 6.4, 0.5, 1.5)} t={t} />
      <FinancialConnection cam={cam} t={t} t0={ta + 0.3} dur={2.2} life={5.2} w={0.6} pts={[ALLOC, HOME, [10.5, 7.6, 29.25]]} />
      <FinancialConnection cam={cam} t={t} t0={ta + 0.5} dur={3.4} life={5.2} w={0.6} pts={[ALLOC, [9.2, G, 13.6], [10.5, G, 12.9]]} />
      <FinancialConnection cam={cam} t={t} t0={ta + 0.7} dur={3.0} life={5.2} w={0.6} pts={[ALLOC, [6.4, G, 27.4], [-6.4, G, 23.2], [-7.2, G, BUS.z - 2]]} />
      <FinancialConnection cam={cam} t={t} t0={ta + 0.9} dur={2.8} life={5.2} w={0.6} pts={[ALLOC, NODE_R]} />
      {/* 30–40 s: restaurant terrace */}
      <TransactionPulse cam={cam} at={REST_TERM} t={t} t0={tr} r={0.32} />
      <FinancialAnnotation cam={cam} at={REST_TERM} t={t} t0={tr} text="+$28.60" dx={18} dy={-34} />
      <FinancialConnection cam={cam} t={t} t0={tr + 0.6} dur={4.0} life={6.0} pts={[REST_TERM, [-8.6, G, 4.0], [-8.6, G, 20], NODE_L]} />
      <FinancialConnection cam={cam} t={t} t0={tr + 3.6} dur={3.0} life={5.2} w={0.7} pts={[NODE_L, [-8.6, G, 58], [-8.6, G, 110]]} />
      {/* 40–50 s: recurring obligation from the residential entrance */}
      {rec.map((r, i) => <TransactionPulse key={i} cam={cam} at={[10.2, 1.2, 29.25]} t={t} t0={r} r={0.42} life={2.6} />)}
      {rec.map((r, i) => <FinancialConnection key={`c${i}`} cam={cam} t={t} t0={r + 0.3} dur={3.6} life={4.4 + (i === 2 ? 1.5 : 0)} w={0.7} pts={[[10.5, G, 29.25], [9.0, G, 29.6], [9.0, G, 45], [9.0, G, 104]]} />)}
      <FinancialAnnotation cam={cam} at={[10.2, 1.2, 29.25]} t={t} t0={rec[0]} life={rec[2] - rec[0] + 2.8} text="↻ monthly" dx={18} dy={-28} />
      <FinancialRoutingNode cam={cam} at={NODE_R} o={nodeR} t={t} />
      <FinancialRoutingNode cam={cam} at={NODE_L} o={nodeL} t={t} />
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
