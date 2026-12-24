import React from "react";
import { font } from "../film/tokens";
import { clamp01, type Cents } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { AnimatedCurrency, FiniumAllocationHub, K, SHADOW, SHADOW_LOW } from "../purpose/components";

export { BrandEndCard, ClipHeadline, FinancialFlowPath, FlowParticle, RuleChip, curveH, curveV } from "../purpose/components";
export { AnimatedCurrency, K };

export const AMBER = "#C7791F";
export const AMBER_MIST = "#FBF0E1";
export const SEG = { cc: K.blue, loan: K.lavDeep, add: K.lav };
export type Box = { x: number; y: number; w: number; h: number };

const card = (b: Box, s: number, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 26 * s,
  background: K.white, border: `1px solid ${K.border}`, boxShadow: SHADOW, ...extra,
});
const Tx: React.FC<{ s: number; size: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, size, w = 600, c = K.charcoal, children, style }) => (
  <div style={{ fontFamily: font.ui, fontSize: size * s, fontWeight: w, color: c, whiteSpace: "nowrap", lineHeight: 1.2, ...style }}>{children}</div>
);
const Cap: React.FC<{ s: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, c = K.slate, children, style }) => (
  <Tx s={s} size={14.5} w={700} c={c} style={{ letterSpacing: "0.1em", textTransform: "uppercase", ...style }}>{children}</Tx>
);
const usd = (c: Cents) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

export const Pill: React.FC<{ s: number; t?: number; c: string; bg: string; icon?: IconName; children: React.ReactNode }> = ({ s, t = 1, c, bg, icon, children }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 * s, height: 32 * s, padding: `0 ${13 * s}px`, borderRadius: 999, background: bg, color: c, fontFamily: font.ui, fontSize: 15.5 * s, fontWeight: 700, whiteSpace: "nowrap", opacity: clamp01(t * 2), transform: `scale(${0.9 + 0.1 * clamp01(t)})`, transformOrigin: "0 50%", fontVariantNumeric: "tabular-nums" }}>
    {icon ? <Icon name={icon} size={16 * s} color={c} stroke={2.4} /> : null}
    {children}
  </span>
);

// ---------------------------------------------------------------- debt
export const OutstandingBalance: React.FC<{ s: number; cents: Cents; note?: number }> = ({ s, cents, note = 0 }) => (
  <div>
    <Tx s={s} size={15.5} w={600} c={K.slate}>Outstanding balance<span style={{ opacity: note }}> · unchanged</span></Tx>
    <div style={{ marginTop: 4 * s }}><AnimatedCurrency cents={cents} size={42 * s} color={K.charcoal} /></div>
  </div>
);
export const RequiredPaymentCard: React.FC<{ s: number; cents: Cents; planned: number; color: string }> = ({ s, cents, planned, color }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 * s, padding: `${10 * s}px ${14 * s}px`, borderRadius: 14 * s, background: planned > 0 ? `rgba(145,121,203,${0.1 * planned})` : "rgba(41,36,54,0.035)", boxShadow: planned > 0 ? `inset 0 0 0 ${1.5 * planned}px ${color}` : "none" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8 * s }}>
      <span style={{ width: 10 * s, height: 10 * s, borderRadius: 3 * s, background: color, opacity: 0.35 + 0.65 * planned }} />
      <Tx s={s} size={16} w={600} c={K.slate}>{planned > 0.5 ? "Required payment · planned" : "Required monthly payment"}</Tx>
    </div>
    <Tx s={s} size={18} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>{usd(cents)}</Tx>
  </div>
);
export const DebtObligationCard: React.FC<{ b: Box; s: number; name: string; icon: IconName; due: string; balance: Cents; required: Cents; color: string; planned: number; note: number; opacity?: number; tx?: number; ty?: number; scale?: number; rot?: number }> = ({ b, s, name, icon, due, balance, required, color, planned, note, opacity = 1, tx = 0, ty = 0, scale = 1, rot = 0 }) => (
  <div style={{ ...card(b, s), padding: `${18 * s}px ${20 * s}px`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity, transform: `translate(${tx}px,${ty}px) scale(${scale}) rotate(${rot}deg)` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
      <IconChip name={icon} size={42 * s} bg={K.lavSoft} fg={K.lavDeep} radius={12 * s} />
      <Tx s={s} size={20} w={650} style={{ flex: 1 }}>{name}</Tx>
      <Tx s={s} size={15} w={600} c={K.slate}>{due}</Tx>
    </div>
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
      <OutstandingBalance s={s} cents={balance} note={note} />
    </div>
    <RequiredPaymentCard s={s} cents={required} planned={planned} color={color} />
  </div>
);

export const ObligationChip: React.FC<{ x: number; y: number; s: number; icon: IconName; label: string; t: number; tx?: number; ty?: number; opacity?: number }> = ({ x, y, s, icon, label, t, tx = 0, ty = 0, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 9 * s, height: 46 * s, padding: `0 ${16 * s}px 0 ${8 * s}px`, borderRadius: 999, background: K.white, border: `1px solid ${K.border}`, boxShadow: SHADOW_LOW, opacity: clamp01(t * 1.6) * opacity, transform: `translate(${tx}px,${ty + (1 - t) * 18 * s}px) scale(${0.92 + 0.08 * t})` }}>
    <IconChip name={icon} size={30 * s} bg={K.porcelain} fg={K.slate} radius={15 * s} />
    <Tx s={s} size={16} w={600} c={K.slate}>{label}</Tx>
  </div>
);

// ---------------------------------------------------------------- plan
/**
 * Segmented repayment bar on a fixed $-scale (`scale` cents = full width). Required segments, then the
 * additional segment. `freed` draws an amber outline for money no longer available to repayment.
 */
export const RepaymentAllocationBar: React.FC<{ w: number; s: number; scale: Cents; cc: Cents; loan: Cents; additional: Cents; tCC: number; tLoan: number; tAdd: number; freed?: Cents; freedT?: number; dashed?: boolean; h?: number }> = ({ w, s, scale, cc, loan, additional, tCC, tLoan, tAdd, freed = 0, freedT = 0, dashed, h = 30 }) => {
  const px = (c: Cents) => (c / scale) * w;
  const gap = 3 * s;
  const seg = (x: number, width: number, color: string, t: number, stripes = false) => (
    <div style={{ position: "absolute", left: x, top: 0, width: Math.max(0, width * t - (width > 0 ? gap : 0)), height: h * s, borderRadius: 8 * s, background: stripes ? `repeating-linear-gradient(135deg, ${color} 0 ${7 * s}px, rgba(145,121,203,0.78) ${7 * s}px ${14 * s}px)` : color, opacity: dashed ? 0.92 : 1 }} />
  );
  const xLoan = px(cc), xAdd = px(cc + loan), xFree = px(cc + loan + additional);
  return (
    <div style={{ position: "relative", width: w, height: h * s }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 8 * s, background: K.track, outline: dashed ? `1.5px dashed rgba(41,36,54,0.25)` : "none", outlineOffset: 3 * s }} />
      {seg(0, px(cc), SEG.cc, tCC)}
      {seg(xLoan, px(loan), SEG.loan, tLoan)}
      {seg(xAdd, px(additional), SEG.add, tAdd, true)}
      {freed > 0 && freedT > 0 ? <div style={{ position: "absolute", left: xFree, top: 0, width: px(freed) - gap, height: h * s, borderRadius: 8 * s, boxSizing: "border-box", border: `2px dashed ${AMBER}`, background: AMBER_MIST, opacity: freedT }} /> : null}
    </div>
  );
};
export const segCenters = (x0: number, w: number, scale: Cents, cc: Cents, loan: Cents, additional: Cents) => ({
  cc: x0 + ((cc / 2) / scale) * w,
  loan: x0 + ((cc + loan / 2) / scale) * w,
  add: x0 + ((cc + loan + additional / 2) / scale) * w,
});

const Legend: React.FC<{ s: number; color: string; label: string; cents: Cents; t: number; stripes?: boolean; hl?: number }> = ({ s, color, label, cents, t, stripes, hl = 0 }) => (
  <div style={{ opacity: clamp01(t * 1.6), transform: `translateY(${(1 - t) * 10 * s}px)`, padding: `${6 * s}px ${8 * s}px`, margin: `0 ${-8 * s}px`, borderRadius: 12 * s, background: hl > 0 ? `rgba(199,121,31,${0.1 * hl})` : "transparent" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 7 * s }}>
      <span style={{ width: 12 * s, height: 12 * s, borderRadius: 3 * s, background: stripes ? `repeating-linear-gradient(135deg, ${color} 0 ${3 * s}px, rgba(145,121,203,0.6) ${3 * s}px ${6 * s}px)` : color }} />
      <Tx s={s} size={15.5} w={600} c={K.slate}>{label}</Tx>
    </div>
    <div style={{ marginTop: 4 * s }}><AnimatedCurrency cents={cents} size={24 * s} color={K.charcoal} /></div>
  </div>
);

export const RepaymentPlanCard: React.FC<{ b: Box; s: number; t: number; total: Cents; cc: Cents; loan: Cents; additional: Cents; seg: [number, number, number]; status: { label: string; c: string; bg: string; icon?: IconName; t: number }; hl: number; freed?: Cents; freedT?: number; opacity?: number }> = ({ b, s, t, total, cc, loan, additional, seg, status, hl, freed, freedT, opacity = 1 }) => {
  const inner = b.w - 52 * s;
  return (
    <div style={{ ...card(b, s), padding: `${20 * s}px ${26 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 50 * s}px) scale(${0.94 + 0.06 * t})`, transformOrigin: "50% 100%", boxShadow: `${SHADOW}${hl > 0 ? `, 0 0 0 ${2.5 * hl}px rgba(199,121,31,0.55)` : ""}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <Cap s={s}>Monthly repayment plan</Cap>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 * s, marginTop: 6 * s }}>
            <AnimatedCurrency cents={total} size={44 * s} color={K.charcoal} />
            <Tx s={s} size={18} w={600} c={K.slate}>/ month</Tx>
          </div>
        </div>
        <Pill s={s} t={status.t} c={status.c} bg={status.bg} icon={status.icon}>{status.label}</Pill>
      </div>
      <div style={{ marginTop: 18 * s }}>
        <RepaymentAllocationBar w={inner} s={s} scale={50000} cc={cc} loan={loan} additional={additional} tCC={seg[0]} tLoan={seg[1]} tAdd={seg[2]} freed={freed} freedT={freedT} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.35fr", columnGap: 14 * s, marginTop: 14 * s }}>
        <Legend s={s} color={SEG.cc} label="Credit card · required" cents={cc} t={seg[0]} />
        <Legend s={s} color={SEG.loan} label="Loan · required" cents={loan} t={seg[1]} />
        <Legend s={s} color={SEG.add} label="Additional planned repayment" cents={additional} t={seg[2]} stripes hl={hl} />
      </div>
    </div>
  );
};
export const planBarY = (b: Box, s: number) => b.y + 20 * s + 14.5 * s * 1.2 + 6 * s + 44 * s + 18 * s; // top of bar inside RepaymentPlanCard
export const planBarX = (b: Box, s: number) => b.x + 26 * s;

/** The revised proposal, shown next to (never instead of) the active plan until you approve. */
export const PlanComparison: React.FC<{ b: Box; s: number; t: number; additional: Cents; freedT: number; approved: number; opacity?: number; ty?: number }> = ({ b, s, t, additional, freedT, approved, opacity = 1, ty = 0 }) => {
  const inner = b.w - 52 * s;
  const row = (label: string, a: string, c: React.ReactNode, colr = K.charcoal) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10 * s, flex: 1, justifyContent: "space-between", padding: `${7 * s}px ${12 * s}px`, borderRadius: 12 * s, background: "rgba(41,36,54,0.035)" }}>
      <Tx s={s} size={15.5} w={600} c={K.slate}>{label}</Tx>
      <div style={{ display: "flex", alignItems: "center", gap: 6 * s, fontFamily: font.ui, fontSize: 17 * s, fontWeight: 700, color: colr, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
        <span style={{ color: K.slate, fontWeight: 600 }}>{a}</span><Icon name="arrowRight" size={14 * s} color={K.slate} stroke={2.2} />{c}
      </div>
    </div>
  );
  return (
    <div style={{ ...card(b, s), background: "rgba(255,255,255,0.82)", border: `1.5px dashed rgba(41,36,54,0.2)`, padding: `${18 * s}px ${26 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${ty + (1 - t) * -60 * s}px) scale(${0.96 + 0.04 * t})`, transformOrigin: "50% 0" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 * s }}>
          <Cap s={s} c={AMBER}>Revised proposal</Cap>
          <AnimatedCurrency cents={27000 + additional} size={30 * s} color={K.charcoal} />
        </div>
        {approved > 0.5 ? <Pill s={s} c={K.emerald} bg={K.emeraldMist} icon="check">Approved by you</Pill> : <Pill s={s} c={AMBER} bg={AMBER_MIST} icon="clock">Proposal · not applied</Pill>}
      </div>
      <div style={{ marginTop: 14 * s }}>
        <RepaymentAllocationBar w={inner} s={s} scale={50000} cc={10000} loan={17000} additional={additional} tCC={1} tLoan={1} tAdd={1} freed={23000 - additional} freedT={freedT} dashed h={24} />
      </div>
      <div style={{ display: "flex", gap: 10 * s, marginTop: 14 * s }}>
        {row("Required", "$270", "$270")}
        {row("Additional", "$230", usd(additional), AMBER)}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- system
export const DebtRepaymentHub: React.FC<{ cx: number; cy: number; size: number; t: number; ring: number; pulse: number; frame: number; amber?: number }> = ({ amber = 0, ...p }) => (
  <>
    <FiniumAllocationHub {...p} />
    {amber > 0 && amber < 1 ? (
      <svg style={{ position: "absolute", left: p.cx - p.size * 2, top: p.cy - p.size * 2, overflow: "visible" }} width={p.size * 4} height={p.size * 4}>
        <circle cx={p.size * 2} cy={p.size * 2} r={p.size * (0.75 + 0.7 * amber)} fill="none" stroke={AMBER} strokeWidth={3 * (1 - amber)} opacity={1 - amber} />
      </svg>
    ) : null}
  </>
);

export const FinancialPriorityIndicator: React.FC<{ b: Box; s: number; t: number; icon: IconName; label: string; status: string; tone: string; tint: string; opacity?: number; dir?: number }> = ({ b, s, t, icon, label, status, tone, tint, opacity = 1, dir = 1 }) => (
  <div style={{ ...card(b, s, { borderRadius: 22 * s }), padding: `${16 * s}px ${18 * s}px`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 30 * s * dir}px)` }}>
    <IconChip name={icon} size={44 * s} bg={tint} fg={tone} radius={13 * s} />
    <div>
      <Tx s={s} size={19} w={650}>{label}</Tx>
      <Tx s={s} size={15.5} w={650} c={tone} style={{ marginTop: 4 * s }}>{status}</Tx>
    </div>
  </div>
);

export const UnexpectedExpenseCard: React.FC<{ b: Box; s: number; t: number; settled: number; opacity?: number; tx?: number; stack?: boolean }> = ({ b, s, t, settled, opacity = 1, tx = 0, stack }) => (
  <div style={{ ...card(b, s), border: `1px solid rgba(199,121,31,${0.25 + 0.3 * (1 - settled)})`, padding: `${16 * s}px ${22 * s}px`, display: "flex", alignItems: "center", gap: 16 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${tx}px) rotate(${(1 - t) * 4}deg)` }}>
    <IconChip name="car" size={50 * s} bg={AMBER_MIST} fg={AMBER} radius={15 * s} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Cap s={s} c={AMBER}>Changed circumstances</Cap>
      <Tx s={s} size={21} w={650} style={{ marginTop: 4 * s }}>Unexpected expense</Tx>
      <Tx s={s} size={15.5} w={500} c={K.slate} style={{ marginTop: 3 * s }}>Car repair · this month</Tx>
      {stack ? <div style={{ marginTop: 8 * s }}><AnimatedCurrency cents={15000} size={34 * s} color={AMBER} /></div> : null}
    </div>
    {stack ? null : <AnimatedCurrency cents={15000} size={36 * s} color={AMBER} />}
  </div>
);

/** Approval: "Approve adjustment" is pressed by a simulated choice; nothing changes before that. */
export const ApprovalRequest: React.FC<{ b: Box; s: number; t: number; pick: number; press: number; done: number; opacity?: number; rows: [string, string, string?][] }> = ({ b, s, t, pick, press, done, opacity = 1, rows }) => {
  const btn = (label: string, primary: boolean) => {
    const sel = primary ? pick : 0;
    return (
      <div style={{ flex: 1, height: 54 * s, borderRadius: 16 * s, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 * s, fontFamily: font.ui, fontSize: 18.5 * s, fontWeight: 700, whiteSpace: "nowrap", color: primary ? K.white : K.charcoal, background: primary ? K.blue : K.white, border: primary ? "none" : `1.5px solid rgba(41,36,54,0.16)`, boxShadow: sel > 0 ? `0 0 0 ${6 * s * sel}px rgba(66,104,255,0.2)` : "none", transform: `scale(${1 - 0.04 * (primary ? press : 0)})` }}>
        {primary && sel > 0.5 ? <Icon name="check" size={18 * s} color={K.white} stroke={2.6} /> : null}
        {label}
      </div>
    );
  };
  return (
    <div style={{ ...card(b, s), overflow: "hidden", opacity: clamp01(t * 1.6) * opacity, transform: `scaleY(${0.55 + 0.45 * t})`, transformOrigin: "50% 0" }}>
      <div style={{ position: "absolute", inset: 0, padding: `${16 * s}px ${24 * s}px ${18 * s}px`, opacity: 1 - done, display: "flex", flexDirection: "column" }}>
        <Cap s={s}>Your decision</Cap>
        <div style={{ fontFamily: font.display, fontSize: 29 * s, fontWeight: 600, color: K.charcoal, letterSpacing: "-0.02em", lineHeight: 1.1, margin: `${4 * s}px 0 ${8 * s}px` }}>Adjust this month's repayment plan?</div>
        {rows.map(([l, v, c]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: `${4.5 * s}px 0`, borderTop: `1px solid ${K.border}` }}>
            <Tx s={s} size={16.5} w={600} c={K.slate}>{l}</Tx>
            <Tx s={s} size={17.5} w={700} c={c ?? K.charcoal} style={{ fontVariantNumeric: "tabular-nums" }}>{v}</Tx>
          </div>
        ))}
        <div style={{ display: "flex", gap: 12 * s, marginTop: "auto" }}>
          {btn("Keep current plan", false)}
          {btn("Approve adjustment", true)}
        </div>
      </div>
    </div>
  );
};

export const ScheduleConfirmation: React.FC<{ b: Box; s: number; t: number; opacity?: number }> = ({ b, s, t, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${22 * s}px`, display: "flex", alignItems: "center", gap: 16 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 16 * s}px)` }}>
    <CheckDisc size={46 * s} fill={clamp01(t * 1.5)} draw={clamp01(t * 1.6 - 0.4)} color={K.emerald} outline="transparent" />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Tx s={s} size={22} w={650}>Repayment plan updated.</Tx>
      <Tx s={s} size={15.5} w={550} c={K.slate} style={{ marginTop: 4 * s }}>Approved by you · balances unchanged</Tx>
    </div>
  </div>
);

export const ProductConceptDisclosure: React.FC<{ W: number; y: number; s: number; dark?: number }> = ({ W, y, s, dark = 0 }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 19 * s, fontWeight: 550, lineHeight: 1.35, color: dark > 0.5 ? "rgba(255,255,255,0.8)" : "rgba(41,36,54,0.62)", padding: "0 40px", boxSizing: "border-box" }}>
    Product concept — in development. All balances, financial events and repayment plans are fictional examples.
  </div>
);
