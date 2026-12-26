import React from "react";
import { font } from "../film/tokens";
import { clamp01 } from "../film/motion";
import { Icon, type IconName } from "../film/components/Icon";
import { P as P0, SH, SH_LOW, Tx, lerp, type Box, ResearchSourceFooter, FiniumEndCard } from "../workload40/components";
import { ALLOCATIONS, PAYCHECK, POLICY, POLICY_RESULT, RESEARCH, TRACKING, fmt, pct, unallocated, type Cents } from "./money";

export { ResearchSourceFooter, FiniumEndCard, Tx, SH, lerp };
export type { Box };
/** Palette: muted lavender for tracking, stronger lavender for automation. Amber only for the policy block. */
export const P = { ...P0, track: "#B9AEDA", trackSoft: "#F1EDF9", auto: "#7A5FD0", autoSoft: "#ECE6FB", ok: "#5A8F7B" };
export const BW = 900, BH = 860; // panel design size (scaled as a whole by the film)
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };

// ---------------------------------------------------------------- small parts
const Chip: React.FC<{ icon: IconName; c: string; bg: string; size?: number }> = ({ icon, c, bg, size = 38 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.3, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name={icon} size={size * 0.5} color={c} stroke={2.2} /></div>
);
const Pill: React.FC<{ c: string; bg: string; icon?: IconName; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ c, bg, icon, children, size = 15, style }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: size * 1.9, padding: `0 ${size * 0.75}px`, borderRadius: 999, background: bg, color: c, fontFamily: font.ui, fontSize: size, fontWeight: 700, whiteSpace: "nowrap", ...style }}>
    {icon ? <Icon name={icon} size={size * 0.95} color={c} stroke={2.4} /> : null}{children}
  </span>
);
const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; o?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, ...style }}>{children}</div>
);
const Section: React.FC<{ x: number; y: number; w: number; h: number; title: string; right?: React.ReactNode; children?: React.ReactNode; tint?: string; o?: number }> = ({ x, y, w, h, title, right, children, tint = "#FBFAFD", o = 1 }) => (
  <Abs x={x} y={y} w={w} h={h} o={o} style={{ borderRadius: 20, background: tint, border: `1px solid ${P.line}` }}>
    <Abs x={20} y={16} w={w - 40} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Tx s={1} size={16} w={700} c={P.slate}>{title}</Tx>{right}</Abs>
    {children}
  </Abs>
);

// ---------------------------------------------------------------- PaycheckEvent
export const PaycheckEvent: React.FC<{ b: Box; t: number; opacity?: number; tint?: string; amount?: Cents; sub?: string }> = ({ b, t, opacity = 1, tint = P.lav, amount = PAYCHECK, sub = "Direct deposit · Illustrative" }) => {
  const s = b.h / 96;
  return (
    <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, opacity: opacity * clamp01(t * 2), transform: `scale(${lerp(0.92, 1, smooth(t))})`, borderRadius: 22 * s, background: P.white, boxShadow: SH, border: `1px solid ${P.line}`, display: "flex", alignItems: "center", gap: 14 * s, padding: `0 ${20 * s}px`, boxSizing: "border-box" }}>
      <Chip icon="wallet" c={tint} bg={P.lavSoft} size={46 * s} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Tx s={s} size={19} w={750}>Paycheck received</Tx>
        <Tx s={s} size={14} w={600} c={P.slate} style={{ marginTop: 3 * s }}>{sub}</Tx>
      </div>
      <Tx s={s} size={26} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>+{fmt(amount)}</Tx>
    </div>
  );
};

// ---------------------------------------------------------------- TrackingPanel (observation · categorisation · data updates)
const CHART = [0.42, 0.55, 0.38, 0.6, 0.5, 0.66, 0.48, 0.62, 0.45, 0.58, 0.52];
export const TrackingPanel: React.FC<{ frame: number; intro: number; payT: number; tasksT: number; dim?: number }> = ({ frame, intro, payT, tasksT, dim = 0 }) => {
  const pay = smooth(payT);
  const bal = TRACKING.balanceBefore + Math.floor(PAYCHECK * pay);
  const income = TRACKING.incomeBefore + Math.floor(PAYCHECK * pay);
  const cw = 796, ch = 118;
  const pts = [...CHART, lerp(CHART[CHART.length - 1], 0.95, pay)].map((v, i, a) => [i * (cw / (a.length - 1)), ch - v * ch] as const);
  const drawn = Math.max(2, Math.ceil(pts.length * smooth(intro)));
  const vis = pts.slice(0, drawn);
  const line = vis.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  const area = `${line} L ${vis[vis.length - 1][0]} ${ch} L 0 ${ch} Z`;
  const rows: [string, string, IconName][] = [["Grocery market", "−$64.20", "cart"], ["Electric utility", "−$88.00", "bolt"], ["Transit pass", "−$45.00", "car"], ["Coffee", "−$4.80", "receipt"]];
  const cats: [string, number][] = [["Housing", 0.52], ["Groceries", 0.21], ["Transport", 0.15], ["Other", 0.12]];
  const tasks: [string, IconName][] = [["Review obligations", "doc"], ["Calculate available money", "chart"], ["Allocate savings", "piggy"], ["Organize payments", "calendar"]];
  const ups: [string, string, string][] = [["Rent", "Jun 1", "$900.00"], ["Card payment", "Jun 14", "$300.00"], ["Phone", "Jun 18", "$45.00"]];
  const glow = Math.sin(frame / 9) * 0.5 + 0.5;
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: P.white, boxShadow: SH, border: `1px solid ${P.line}`, overflow: "hidden", filter: dim ? `saturate(${1 - 0.5 * dim})` : undefined }}>
      <Abs x={28} y={22} w={BW - 56} style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Chip icon="chart" c={P.track} bg={P.trackSoft} />
        <Tx s={1} size={22} w={750}>Tracking</Tx>
        <div style={{ flex: 1 }} />
        <Pill c={P.slate} bg={P.trackSoft} icon="eyeOff" size={14}>Visibility</Pill>
      </Abs>
      {/* balance */}
      <Section x={28} y={80} w={BW - 56} h={118} title="Checking balance" right={pay > 0.02 ? <Pill c={P.lavDeep} bg={P.trackSoft} icon="arrowRight" size={14}>+$1,800.00 · Paycheck</Pill> : null}>
        <Abs x={20} y={44}><Tx s={1} size={48} w={800} style={{ fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>{fmt(bal)}</Tx></Abs>
        <Abs x={BW - 56 - 230} y={64} w={210} style={{ textAlign: "right" }}><Tx s={1} size={14} w={600} c={P.slate}>Updated {pay > 0.5 ? "just now" : "this morning"}</Tx></Abs>
      </Section>
      {/* cash flow */}
      <Section x={28} y={212} w={BW - 56} h={186} title="Cash flow" right={<Tx s={1} size={14} w={600} c={P.slate}>Last 11 weeks</Tx>}>
        <svg width={cw} height={ch + 6} style={{ position: "absolute", left: 20, top: 50, overflow: "visible" }}>
          <defs><linearGradient id="tgA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={P.track} stopOpacity={0.35} /><stop offset="1" stopColor={P.track} stopOpacity={0} /></linearGradient></defs>
          {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={cw} y1={ch * g} y2={ch * g} stroke={P.line} strokeDasharray="3 6" />)}
          <path d={area} fill="url(#tgA)" />
          <path d={line} fill="none" stroke={P.track} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
          {pay > 0 ? <circle cx={vis[vis.length - 1][0]} cy={vis[vis.length - 1][1]} r={6 + 3 * glow * (1 - pay)} fill={P.white} stroke={P.lav} strokeWidth={3} /> : null}
        </svg>
      </Section>
      {/* transactions */}
      <Section x={28} y={412} w={416} h={230} title="Transactions">
        {[["Paycheck · Direct deposit", "+$1,800.00", "wallet"] as [string, string, IconName], ...rows].map(([n, a, ic], i) => {
          const y = 48 + (i - 1 + pay) * 42;
          const o = i === 0 ? pay : 1 - clamp01((y - 180) / 30);
          return (
            <Abs key={n} x={20} y={y} w={376} o={o} style={{ display: "flex", alignItems: "center", gap: 10, height: 36 }}>
              <Chip icon={ic} c={i === 0 ? P.lavDeep : P.slate} bg={i === 0 ? P.lavSoft : "#F3F1F7"} size={30} />
              <Tx s={1} size={15} w={650} style={{ flex: 1 }}>{n}</Tx>
              <Tx s={1} size={15} w={750} c={i === 0 ? P.lavDeep : P.charcoal} style={{ fontVariantNumeric: "tabular-nums" }}>{a}</Tx>
            </Abs>
          );
        })}
      </Section>
      {/* spending overview */}
      <Section x={456} y={412} w={416} h={230} title="Spending overview" right={<Tx s={1} size={14} w={650} c={P.slate} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(TRACKING.spent).replace(".00", "")} of {fmt(income).replace(".00", "")}</Tx>}>
        <Abs x={20} y={50} w={376} h={10} style={{ borderRadius: 5, background: "#EFECF5", overflow: "hidden" }}>
          <div style={{ width: `${(TRACKING.spent / income) * 100 * smooth(intro)}%`, height: "100%", background: P.track, borderRadius: 5 }} />
        </Abs>
        {cats.map(([n, v], i) => (
          <Abs key={n} x={20} y={78 + i * 36} w={376} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Tx s={1} size={14.5} w={650} c={P.charcoal} style={{ width: 92 }}>{n}</Tx>
            <div style={{ flex: 1, height: 8, borderRadius: 4, background: "#F1EEF6" }}><div style={{ width: `${v * 180 * smooth(intro - i * 0.08)}%`, maxWidth: "100%", height: "100%", borderRadius: 4, background: P.track, opacity: 0.55 + 0.45 * (1 - i / 4) }} /></div>
            <Tx s={1} size={14} w={650} c={P.slate} style={{ width: 40, textAlign: "right" }}>{Math.round(v * 100)}%</Tx>
          </Abs>
        ))}
      </Section>
      {/* upcoming + manual tasks */}
      <Section x={28} y={656} w={330} h={178} title="Upcoming">
        {ups.map(([n, d, a], i) => (
          <Abs key={n} x={20} y={50 + i * 40} w={290} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Tx s={1} size={15} w={650} style={{ flex: 1 }}>{n}</Tx><Tx s={1} size={13.5} w={600} c={P.slate}>{d}</Tx><Tx s={1} size={14.5} w={700} style={{ width: 70, textAlign: "right" }}>{a}</Tx>
          </Abs>
        ))}
      </Section>
      <Section x={370} y={656} w={502} h={178} title="Still yours to coordinate" tint={tasksT > 0 ? "#FBF9FF" : "#FBFAFD"} right={tasksT > 0.3 ? <Pill c={P.slate} bg="#F1EEF6" icon="clock" size={13}>Manual</Pill> : null}>
        {tasks.map(([n, ic], i) => {
          const k = smooth((tasksT - i * 0.15) / 0.4);
          return (
            <Abs key={n} x={20 + (1 - k) * 24} y={48 + i * 31} o={k} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${P.track}`, boxShadow: `0 0 0 ${3 * glow * k}px rgba(185,174,218,0.25)` }} />
              <Icon name={ic} size={16} color={P.slate} stroke={2.2} />
              <Tx s={1} size={16} w={650}>{n}</Tx>
            </Abs>
          );
        })}
      </Section>
    </div>
  );
};

// ---------------------------------------------------------------- automation geometry (panel space)
export const AUTO = {
  income: { x: 280, y: 82, w: 340, h: 92 } as Box,
  engine: { x: 450, y: 300, r: 54 },
  cont: ALLOCATIONS.map((_, i) => ({ x: 28 + i * 214, y: 470, w: 202, h: 286 })) as Box[],
};
type Pt = { x: number; y: number };
export type Cubic = [Pt, Pt, Pt, Pt];
export const bez = (c: Cubic, t: number): Pt => {
  const u = 1 - t;
  return { x: u * u * u * c[0].x + 3 * u * u * t * c[1].x + 3 * u * t * t * c[2].x + t * t * t * c[3].x, y: u * u * u * c[0].y + 3 * u * u * t * c[1].y + 3 * u * t * t * c[2].y + t * t * t * c[3].y };
};
const cubicD = (c: Cubic) => `M ${c[0].x} ${c[0].y} C ${c[1].x} ${c[1].y}, ${c[2].x} ${c[2].y}, ${c[3].x} ${c[3].y}`;
const cubicLen = (c: Cubic) => { let l = 0, p = c[0]; for (let i = 1; i <= 24; i++) { const q = bez(c, i / 24); l += Math.hypot(q.x - p.x, q.y - p.y); p = q; } return l; };
export const ROUTE_IN: Cubic = [{ x: 450, y: 174 }, { x: 450, y: 210 }, { x: 450, y: 220 }, { x: 450, y: 246 }];
export const ROUTES: Cubic[] = AUTO.cont.map((c) => {
  const e = { x: c.x + c.w / 2, y: c.y }, s = { x: 450, y: 354 };
  return [s, { x: s.x, y: s.y + 70 }, { x: e.x, y: e.y - 70 }, e];
});

/** A routing path with travelling financial tokens (deterministic: token positions are pure functions of frame). */
export const AllocationRoute: React.FC<{ c: Cubic; draw: number; flow: number; frame: number; active: boolean; done: boolean; color?: string }> = ({ c, draw, flow, frame, active, done, color = P.auto }) => {
  const L = cubicLen(c);
  const tokens = active ? [0, 1, 2, 3].map((k) => ((frame * 0.045 + k / 4) % 1)).filter((t) => t < flow + 0.02) : [];
  return (
    <g>
      <path d={cubicD(c)} fill="none" stroke={P.line} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${L * draw} ${L}`} />
      <path d={cubicD(c)} fill="none" stroke={color} strokeWidth={done || active ? 3 : 2} strokeLinecap="round" strokeDasharray={`${L * draw} ${L}`} opacity={done ? 0.55 : active ? 0.9 : 0.25} />
      {tokens.map((t, i) => { const p = bez(c, t); return <g key={i}><circle cx={p.x} cy={p.y} r={10} fill={color} opacity={0.18} /><circle cx={p.x} cy={p.y} r={5.5} fill={color} /></g>; })}
    </g>
  );
};

/** Purpose-based container; fill is allocated / target (exact cents). */
export const PurposeContainer: React.FC<{ b: Box; i: number; allocated: Cents; active: boolean; frame: number; o?: number; hideBody?: number }> = ({ b, i, allocated, active, frame, o = 1, hideBody = 0 }) => {
  const a = ALLOCATIONS[i];
  const fill = allocated / a.cents;
  const done = allocated === a.cents;
  const tank = { x: 18, y: 112, w: b.w - 36, h: b.h - 112 - 48 };
  return (
    <Abs x={b.x} y={b.y} w={b.w} h={b.h} o={o} style={{ borderRadius: 22, background: P.white, border: `1.5px solid ${active ? P.auto : done ? "#D9CFF3" : P.line}`, boxShadow: active ? `0 0 0 6px rgba(122,95,208,0.10), ${SH_LOW}` : SH_LOW }}>
      <div style={{ opacity: 1 - hideBody }}>
        <Abs x={16} y={16} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 24, height: 24, borderRadius: 8, background: done || active ? P.auto : "#EEEAF7", color: done || active ? P.white : P.slate, fontFamily: font.ui, fontWeight: 800, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
          <Icon name={a.icon} size={18} color={P.auto} stroke={2.2} />
        </Abs>
        <Abs x={16} y={50} w={b.w - 32}><Tx s={1} size={17} w={750}>{a.label}</Tx></Abs>
        <Abs x={16} y={76} w={b.w - 32}><Tx s={1} size={22} w={800} c={done ? P.auto : P.charcoal} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(allocated)}</Tx></Abs>
        <Abs x={tank.x} y={tank.y} w={tank.w} h={tank.h} style={{ borderRadius: 14, background: P.autoSoft, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: `linear-gradient(180deg, #9C86E0, ${P.auto})` }}>
            {fill > 0 && fill < 1 ? <svg width={tank.w} height={10} style={{ position: "absolute", top: -6, left: 0 }}><path d={`M 0 6 ${Array.from({ length: 9 }, (_, k) => `Q ${k * tank.w / 8 + tank.w / 16} ${6 + 4 * Math.sin(frame / 5 + k)} ${(k + 1) * tank.w / 8} 6`).join(" ")} V 10 H 0 Z`} fill="#9C86E0" /></svg> : null}
          </div>
          {[0.25, 0.5, 0.75].map((g) => <div key={g} style={{ position: "absolute", left: 0, right: 0, bottom: `${g * 100}%`, height: 1, background: "rgba(255,255,255,0.55)" }} />)}
        </Abs>
        <Abs x={16} y={b.h - 36} w={b.w - 32} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Tx s={1} size={13.5} w={650} c={P.slate}>of {fmt(a.cents).replace(".00", "")}</Tx>
          {done ? <Pill c={P.auto} bg={P.autoSoft} icon="check" size={12.5}>Planned</Pill> : null}
        </Abs>
      </div>
    </Abs>
  );
};

/** Exact arithmetic readout: allocated + unallocated = paycheck, in integer cents. */
export const MoneyConservationCounter: React.FC<{ b: Box; allocated: Cents[]; o?: number }> = ({ b, allocated, o = 1 }) => {
  const sum = allocated.reduce((a, c) => a + c, 0);
  const un = unallocated(allocated);
  return (
    <Abs x={b.x} y={b.y} w={b.w} h={b.h} o={o} style={{ borderRadius: 18, background: "#FAF8FE", border: `1px solid ${P.line}`, display: "flex", alignItems: "center", gap: 18, padding: "0 20px", boxSizing: "border-box" }}>
      <Tx s={1} size={15} w={650} c={P.slate}>Allocated</Tx><Tx s={1} size={19} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(sum)}</Tx>
      <Tx s={1} size={18} w={500} c={P.slate}>+</Tx>
      <Tx s={1} size={15} w={650} c={P.slate}>Unallocated</Tx><Tx s={1} size={19} w={800} c={un ? P.auto : P.charcoal} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(un)}</Tx>
      <div style={{ flex: 1 }} />
      <Tx s={1} size={18} w={500} c={P.slate}>=</Tx><Tx s={1} size={19} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(sum + un)}</Tx>
      {sum + un === PAYCHECK ? <Icon name="check" size={18} color={P.ok} stroke={2.8} /> : null}
    </Abs>
  );
};

// ---------------------------------------------------------------- PolicyBoundary + scenario
export const PolicyBoundary: React.FC<{ x: number; y1: number; y2: number; active: number; frame: number }> = ({ x, y1, y2, active, frame }) => {
  const c = active > 0.5 ? P.amber : P.auto;
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs><linearGradient id="pbG" x1="0" x2="1"><stop offset="0" stopColor={P.amber} stopOpacity={0} /><stop offset="1" stopColor={P.amber} stopOpacity={0.22} /></linearGradient></defs>
      <rect x={x - 46} y={y1} width={46} height={y2 - y1} fill="url(#pbG)" opacity={active} />
      <line x1={x} x2={x} y1={y1} y2={y2} stroke={c} strokeWidth={2 + 2 * active} strokeDasharray={active > 0.5 ? "0" : "8 8"} strokeDashoffset={-frame * 0.8} />
      {[0, 1, 2, 3, 4].map((k) => { const y = y1 + ((y2 - y1) * (k + 0.5)) / 5; return <rect key={k} x={x - 5} y={y - 5} width={10} height={10} transform={`rotate(45 ${x} ${y})`} fill={P.white} stroke={c} strokeWidth={2} />; })}
      <g transform={`translate(${x} ${(y1 + y2) / 2})`}>
        <circle r={30 + 10 * active * (0.5 + 0.5 * Math.sin(frame / 4))} fill={c} opacity={0.12 * active} />
        <circle r={26} fill={P.white} stroke={c} strokeWidth={2.5} />
      </g>
    </svg>
  );
};

export const PolicyScenario: React.FC<{ frame: number; t: number; approach: number; active: number; resultT: number; settle: number }> = ({ frame, t, approach, active, resultT, settle }) => {
  const bx = 560; // boundary x (panel space)
  const cardX = lerp(28, bx - 330 - 14, approach) - 40 * settle;
  const bump = active > 0 && settle === 0 ? -6 * Math.sin(Math.min(1, active) * Math.PI) : 0;
  const gaugeW = 336;
  const blocked = !POLICY_RESULT.allowed;
  return (
    <Abs x={0} y={0} w={BW} h={BH} o={t}>
      <Section x={28} y={196} w={492} h={250} title="Spending · available funds" right={<Pill c={P.auto} bg={P.autoSoft} icon="lock" size={13}>Your rule</Pill>}>
        <Abs x={20} y={46}><Tx s={1} size={40} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(POLICY.available)}</Tx></Abs>
        <Abs x={20} y={112} w={gaugeW + 100} h={40}>
          <div style={{ position: "absolute", left: 0, top: 10, width: gaugeW, height: 18, borderRadius: 9, background: P.autoSoft, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: gaugeW * (POLICY.protectedMin / POLICY.available), background: "repeating-linear-gradient(135deg, rgba(122,95,208,0.28) 0 6px, rgba(122,95,208,0.12) 6px 12px)" }} />
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: gaugeW, borderRight: `3px solid ${P.auto}` }} />
          </div>
          <div style={{ position: "absolute", left: gaugeW * (POLICY.protectedMin / POLICY.available) - 1, top: 2, width: 3, height: 34, background: P.charcoal, borderRadius: 2 }} />
          <div style={{ position: "absolute", left: gaugeW * ((POLICY.available - POLICY.proposed) / POLICY.available) - 1, top: 4, width: 2, height: 30, background: P.amber, opacity: resultT, borderRadius: 2 }} />
        </Abs>
        <Abs x={20} y={162} style={{ display: "flex", gap: 10, alignItems: "center" }}><div style={{ width: 12, height: 12, borderRadius: 3, background: "repeating-linear-gradient(135deg, rgba(122,95,208,0.4) 0 3px, rgba(122,95,208,0.15) 3px 6px)" }} /><Tx s={1} size={15} w={650} c={P.slate}>Protected minimum</Tx><Tx s={1} size={15} w={800}>{fmt(POLICY.protectedMin)}</Tx></Abs>
        <Abs x={20} y={192} o={resultT} style={{ display: "flex", gap: 10, alignItems: "center" }}><div style={{ width: 12, height: 3, background: P.amber }} /><Tx s={1} size={15} w={650} c={P.slate}>Balance if transferred</Tx><Tx s={1} size={15} w={800} c="#9A6A22">{fmt(POLICY_RESULT.after)}</Tx></Abs>
      </Section>
      {/* proposed transfer card (never executes) */}
      <Abs x={cardX + bump} y={500} w={330} h={132} o={smooth(t * 1.5)} style={{ borderRadius: 22, background: P.white, boxShadow: SH, border: `1.5px solid ${active > 0.5 ? "#E6C79A" : P.line}` }}>
        <Abs x={18} y={16} style={{ display: "flex", alignItems: "center", gap: 10 }}><Chip icon="arrowRight" c={P.auto} bg={P.autoSoft} size={32} /><Tx s={1} size={16} w={700} c={P.slate}>Proposed transfer</Tx></Abs>
        <Abs x={18} y={58}><Tx s={1} size={34} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(POLICY.proposed)}</Tx></Abs>
        <Abs x={18} y={100} w={294} style={{ display: "flex", justifyContent: "space-between" }}>
          <Tx s={1} size={14} w={650} c={P.slate}>Would leave {fmt(POLICY_RESULT.after)}</Tx>
          {settle > 0.2 ? <Pill c="#9A6A22" bg={P.amberMist} icon="pause" size={12.5} style={{ opacity: smooth(settle * 2) }}>Not executed</Pill> : null}
        </Abs>
      </Abs>
      <PolicyBoundary x={bx} y1={196} y2={836} active={active} frame={frame} />
      <Abs x={bx - 13} y={(196 + 836) / 2 - 13}><Icon name={active > 0.5 ? "shield" : "shieldCheck"} size={26} color={active > 0.5 ? P.amber : P.auto} stroke={2.2} /></Abs>
      {/* validation */}
      <Section x={600} y={196} w={272} h={640} title="Policy check" tint={P.white}>
        {[
          ["Rule", "Keep ≥ " + fmt(POLICY.protectedMin), 0.0],
          ["Available", fmt(POLICY.available), 0.15],
          ["Transfer", "− " + fmt(POLICY.proposed), 0.3],
          ["Result", "= " + fmt(POLICY_RESULT.after), 0.45],
        ].map(([k, v, d], i) => (
          <Abs key={k as string} x={20} y={54 + i * 58} w={232} o={smooth((resultT - (d as number)) / 0.3)} style={{ borderBottom: `1px solid ${P.line}`, paddingBottom: 10 }}>
            <Tx s={1} size={13.5} w={650} c={P.slate}>{k}</Tx>
            <Tx s={1} size={19} w={800} c={i === 3 ? "#9A6A22" : P.charcoal} style={{ marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{v}</Tx>
          </Abs>
        ))}
        {blocked ? (
          <Abs x={16} y={300} w={240} o={smooth((resultT - 0.6) / 0.3)} style={{ borderRadius: 16, background: P.amberMist, border: "1.5px solid #E6C79A", padding: "14px 14px", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="x" size={18} color="#9A6A22" stroke={2.8} /><Tx s={1} size={17} w={800} c="#8A5D1A">Blocked</Tx></div>
            <Tx s={1} size={15} w={650} c="#8A5D1A" style={{ marginTop: 6 }}>Protected balance</Tx>
          </Abs>
        ) : null}
        <Abs x={20} y={420} w={232} o={smooth((resultT - 0.8) / 0.3)}>
          {[["lock", "Your rules"], ["user", "Your permissions"], ["check", `Available stays ${fmt(POLICY.available)}`]].map(([ic, l], i) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}><Icon name={ic as IconName} size={17} color={P.auto} stroke={2.3} /><Tx s={1} size={15} w={650} c={i === 2 ? P.slate : P.charcoal}>{l}</Tx></div>
          ))}
        </Abs>
      </Section>
    </Abs>
  );
};

// ---------------------------------------------------------------- AutomationPanel
export const AutomationPanel: React.FC<{ frame: number; intro: number; incomeT: number; allocated: Cents[]; active: number; routeO: number; policy?: React.ReactNode; hideSavings?: number }> = ({ frame, intro, incomeT, allocated, active, routeO, policy, hideSavings = 0 }) => {
  const E = AUTO.engine;
  const rot = frame * 1.4;
  const anyActive = active >= 0 && active < 4;
  const validations: [string, number][] = [["Funds received", 0], ["Within your permissions", 1], ["Priorities respected", 2], ["Totals reconcile", 4]];
  const doneCount = allocated.filter((a, i) => a === ALLOCATIONS[i].cents).length;
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: P.white, boxShadow: SH, border: `1px solid ${P.line}`, overflow: "hidden" }}>
      <Abs x={28} y={22} w={BW - 56} style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Chip icon="hexagon" c={P.white} bg={P.auto} />
        <Tx s={1} size={22} w={750}>Automation</Tx>
        <div style={{ flex: 1 }} />
        <Pill c={P.auto} bg={P.autoSoft} icon="doc" size={14}>Illustrative allocation plan</Pill>
      </Abs>
      <div style={{ position: "absolute", inset: 0, opacity: routeO }}>
        {/* income object */}
        <Abs x={AUTO.income.x} y={AUTO.income.y} w={AUTO.income.w} h={AUTO.income.h} style={{ borderRadius: 20, border: `1.5px ${incomeT > 0 ? "solid" : "dashed"} ${incomeT > 0 ? P.auto : P.line}`, background: incomeT > 0 ? "#FBF9FF" : P.white, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", boxSizing: "border-box", opacity: smooth(intro) }}>
          <Chip icon="wallet" c={P.auto} bg={P.autoSoft} size={40} />
          <div style={{ flex: 1 }}><Tx s={1} size={15} w={650} c={P.slate}>Income</Tx><Tx s={1} size={24} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>{incomeT > 0 ? fmt(unallocated(allocated)) : "Awaiting"}</Tx></div>
          {incomeT > 0 ? <Tx s={1} size={13} w={650} c={P.slate}>unallocated</Tx> : null}
        </Abs>
        {/* routes + engine */}
        <svg width={BW} height={BH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <AllocationRoute c={ROUTE_IN} draw={smooth(intro)} flow={1} frame={frame} active={anyActive && incomeT > 0} done={doneCount === 4} />
          {ROUTES.map((c, i) => <AllocationRoute key={i} c={c} draw={smooth(intro * 1.3 - i * 0.1)} flow={1} frame={frame + i * 7} active={active === i} done={allocated[i] === ALLOCATIONS[i].cents} />)}
          <g transform={`translate(${E.x} ${E.y})`}>
            <circle r={E.r + 18} fill="none" stroke={P.autoSoft} strokeWidth={10} opacity={smooth(intro)} />
            <circle r={E.r + 18} fill="none" stroke={P.auto} strokeWidth={2} strokeDasharray="6 10" transform={`rotate(${rot})`} opacity={smooth(intro) * 0.7} />
            <polygon points={Array.from({ length: 6 }, (_, k) => `${Math.cos((k * Math.PI) / 3 + rot / 200) * E.r},${Math.sin((k * Math.PI) / 3 + rot / 200) * E.r}`).join(" ")} fill={P.white} stroke={P.auto} strokeWidth={2.5} opacity={smooth(intro)} />
            <circle r={E.r * 0.42} fill={P.auto} opacity={smooth(intro) * (0.85 + 0.15 * Math.sin(frame / 6))} />
          </g>
        </svg>
        <Abs x={E.x - 60} y={E.y - 9} w={120} style={{ textAlign: "center" }} o={smooth(intro)}><Tx s={1} size={13} w={800} c={P.white}>RULES</Tx></Abs>
        {/* rules (priority hierarchy) */}
        <Abs x={28} y={196} w={300}>
          <Tx s={1} size={14} w={700} c={P.slate} style={{ letterSpacing: "0.08em" }}>PRIORITIES</Tx>
          {ALLOCATIONS.map((a, i) => {
            const shown = active >= i || allocated[i] > 0 ? 1 : 0.32;
            const done = allocated[i] === a.cents;
            return (
              <div key={a.key} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, opacity: shown * smooth(intro * 1.5 - i * 0.15) }}>
                <div style={{ width: 24, height: 24, borderRadius: 7, background: done ? P.auto : active === i ? P.autoSoft : "#F3F0F9", border: `1.5px solid ${active === i ? P.auto : "transparent"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{done ? <Icon name="check" size={14} color={P.white} stroke={3} /> : <Tx s={1} size={12.5} w={800} c={P.auto}>{i + 1}</Tx>}</div>
                <Tx s={1} size={15.5} w={active === i ? 800 : 650} c={active === i ? P.charcoal : P.slate}>{a.rule}</Tx>
              </div>
            );
          })}
        </Abs>
        {/* validation states */}
        <Abs x={610} y={196} w={262}>
          <Tx s={1} size={14} w={700} c={P.slate} style={{ letterSpacing: "0.08em" }}>VALIDATION</Tx>
          {validations.map(([l, need], i) => {
            const on = incomeT > 0 && doneCount >= need;
            return (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, opacity: smooth(intro * 1.5 - i * 0.15) }}>
                <div style={{ width: 20, height: 20, borderRadius: 10, background: on ? P.ok : "transparent", border: `2px solid ${on ? P.ok : "#DCD7E6"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{on ? <Icon name="check" size={12} color={P.white} stroke={3.2} /> : null}</div>
                <Tx s={1} size={15} w={650} c={on ? P.charcoal : P.slate}>{l}</Tx>
              </div>
            );
          })}
        </Abs>
        {AUTO.cont.map((b, i) => <PurposeContainer key={i} b={b} i={i} allocated={allocated[i]} active={active === i} frame={frame} o={smooth(intro * 1.4 - 0.1 - i * 0.08)} hideBody={i === 1 ? hideSavings : 0} />)}
        <MoneyConservationCounter b={{ x: 28, y: 772, w: BW - 56, h: 62 }} allocated={allocated} o={smooth(intro * 1.2 - 0.3) * (incomeT > 0 ? 1 : 0.5)} />
      </div>
      {policy}
    </div>
  );
};

// ---------------------------------------------------------------- HistoricalResearchChart (zero baseline, exact proportions)
export const HistoricalResearchChart: React.FC<{ b: Box; frame: number; at: number; vert: boolean; o?: number }> = ({ b, frame, at, vert, o = 1 }) => {
  const k = (a: number, d: number) => smooth((frame - at - a) / d);
  const s = vert ? 1.25 : 1;
  const plotH = vert ? 560 : 500, axisMax = 150; // 15.0 % in tenths
  const g1 = k(40, 26), g2 = k(62, 46);
  const v1 = RESEARCH.beforeTenths * g1, v2 = RESEARCH.beforeTenths + (RESEARCH.afterTenths - RESEARCH.beforeTenths) * g2;
  const shown2 = Math.round(lerp(RESEARCH.beforeTenths, RESEARCH.afterTenths, g2));
  const chartW = vert ? 760 : 620, barW = vert ? 190 : 160;
  const chart = (
    <div style={{ position: "relative", width: chartW, height: plotH + 70 }}>
      {[0, 50, 100, 150].map((v) => (
        <div key={v} style={{ position: "absolute", left: 0, right: 0, top: plotH - (v / axisMax) * plotH, height: 0, borderTop: v === 0 ? `2px solid ${P.charcoal}` : `1px dashed ${P.line}`, opacity: k(10, 20) }}>
          <Tx s={s} size={14} w={600} c={P.slate} style={{ position: "absolute", left: 0, top: -22 }}>{v / 10}%</Tx>
        </div>
      ))}
      {[{ v: v1, label: "At enrollment", val: pct(RESEARCH.beforeTenths), c: P.track, x: chartW * 0.28, t: g1 }, { v: v2 * (g2 > 0 ? 1 : 0), label: "After 40 months", val: pct(shown2), c: P.auto, x: chartW * 0.68, t: g2 }].map((bar) => (
        <React.Fragment key={bar.label}>
          <div style={{ position: "absolute", left: bar.x - barW / 2, top: plotH - (bar.v / axisMax) * plotH, width: barW, height: (bar.v / axisMax) * plotH, borderRadius: "14px 14px 0 0", background: bar.c }} />
          <div style={{ position: "absolute", left: bar.x - 120, width: 240, textAlign: "center", top: plotH - (bar.v / axisMax) * plotH - 50 * s, opacity: smooth(bar.t * 3) }}><Tx s={s} size={30} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>{bar.val}</Tx></div>
          <div style={{ position: "absolute", left: bar.x - 140, width: 280, textAlign: "center", top: plotH + 14, opacity: k(20, 16) }}><Tx s={s} size={16} w={700} c={P.slate}>{bar.label}</Tx></div>
        </React.Fragment>
      ))}
    </div>
  );
  const text = (
    <div style={{ width: vert ? b.w - 80 : 760 }}>
      <div style={{ display: "flex", gap: 10, opacity: k(0, 14) }}>
        <Pill c={P.charcoal} bg="#EEEBF3" icon="book" size={15 * s}>Historical research · 2004</Pill>
        <Pill c={P.slate} bg="#F4F2F8" size={15 * s}>Not a Finium result</Pill>
      </div>
      <Tx s={s} size={26} w={650} c={P.charcoal} style={{ marginTop: 20 * s, whiteSpace: "normal", opacity: k(8, 16) }}>A study of precommitted retirement saving found:</Tx>
      <div style={{ fontFamily: font.display, fontSize: 92 * s, fontWeight: 600, letterSpacing: "-0.04em", color: P.charcoal, marginTop: 10 * s, opacity: k(60, 14), fontVariantNumeric: "tabular-nums" }}>
        3.5% <span style={{ color: P.auto }}>→ {pct(shown2)}</span>
      </div>
      <Tx s={s} size={22} w={650} c={P.charcoal} style={{ whiteSpace: "normal", opacity: k(96, 16) }}>Average participant savings rate over 40 months.</Tx>
      <Tx s={s} size={17} w={600} c={P.slate} style={{ whiteSpace: "normal", marginTop: 12 * s, opacity: k(108, 16) }}>First program implementation · employees committed in advance to save part of future pay raises.</Tx>
      <ResearchSourceFooter s={s} text={RESEARCH.footer} pending={!RESEARCH.VERIFIED} t={k(118, 14)} style={{ marginTop: 18 * s }} />
    </div>
  );
  return (
    <Abs x={b.x} y={b.y} w={b.w} h={b.h} o={o} style={{ borderRadius: 30, background: P.white, boxShadow: SH, border: `1px solid ${P.line}`, padding: vert ? "44px 40px" : "56px 64px", boxSizing: "border-box", display: "flex", flexDirection: vert ? "column" : "row", gap: vert ? 40 : 70, alignItems: vert ? "stretch" : "center" }}>
      {text}
      <div style={{ alignSelf: vert ? "center" : "center" }}>{chart}</div>
    </Abs>
  );
};
