import React from "react";
import { font } from "../film/tokens";
import { clamp01, type Cents } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { AnimatedCurrency, FiniumAllocationHub, FundingProgress, K, SHADOW, SHADOW_LOW, type Fund } from "../purpose/components";

export { BrandEndCard, ClipHeadline as KineticHeadline, FinancialFlowPath, FlowParticle as DataPulse, curveH, curveV } from "../purpose/components";
export { AnimatedCurrency, K };

export const NAVY = "#131725";
export const AMBER = "#C7791F", AMBER_MIST = "#FBF0E1";
export type Box = { x: number; y: number; w: number; h: number };
export const usd = (c: Cents, d = 2) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;

const card = (b: Box, s: number, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 24 * s,
  background: K.white, border: `1px solid ${K.border}`, boxShadow: SHADOW, ...extra,
});
export const Tx: React.FC<{ s: number; size: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, size, w = 600, c = K.charcoal, children, style }) => (
  <div style={{ fontFamily: font.ui, fontSize: size * s, fontWeight: w, color: c, whiteSpace: "nowrap", lineHeight: 1.2, ...style }}>{children}</div>
);
export const Cap: React.FC<{ s: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, c = K.slate, children, style }) => (
  <Tx s={s} size={14.5} w={700} c={c} style={{ letterSpacing: "0.1em", textTransform: "uppercase", ...style }}>{children}</Tx>
);
export const Pill: React.FC<{ s: number; t?: number; c: string; bg: string; icon?: IconName; children: React.ReactNode }> = ({ s, t = 1, c, bg, icon, children }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 * s, height: 30 * s, padding: `0 ${12 * s}px`, borderRadius: 999, background: bg, color: c, fontFamily: font.ui, fontSize: 15 * s, fontWeight: 700, whiteSpace: "nowrap", opacity: clamp01(t * 2), fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
    {icon ? <Icon name={icon} size={15 * s} color={c} stroke={2.4} /> : null}
    {children}
  </span>
);

// ---------------------------------------------------------------- hub + network
/** Approved Finium symbol with two concentric outlines; `amber` shows a restrained alert pulse. */
export const FiniumAutopilotHub: React.FC<{ cx: number; cy: number; size: number; t: number; ring: number; pulse: number; frame: number; amber?: number; dark?: boolean }> = ({ amber = 0, ...p }) => (
  <>
    <svg style={{ position: "absolute", left: p.cx - p.size * 2, top: p.cy - p.size * 2, overflow: "visible", opacity: clamp01(p.t * 1.4) }} width={p.size * 4} height={p.size * 4}>
      <circle cx={p.size * 2} cy={p.size * 2} r={p.size * 1.22} fill="none" stroke={p.dark ? "rgba(255,255,255,0.22)" : "rgba(145,121,203,0.35)"} strokeWidth={1.2} />
      {amber > 0 && amber < 1 ? <circle cx={p.size * 2} cy={p.size * 2} r={p.size * (0.75 + 0.8 * amber)} fill="none" stroke={AMBER} strokeWidth={3 * (1 - amber)} opacity={1 - amber} /> : null}
    </svg>
    <FiniumAllocationHub {...p} />
  </>
);

export const FinancialEventCard: React.FC<{ b: Box; s: number; t: number; icon: IconName; title: string; sub: string; tone: string; tint: string; opacity?: number; tx?: number; ty?: number; scale?: number }> = ({ b, s, t, icon, title, sub, tone, tint, opacity = 1, tx = 0, ty = 0, scale = 1 }) => (
  <div style={{ ...card(b, s, { borderRadius: 20 * s, boxShadow: SHADOW_LOW }), display: "flex", alignItems: "center", gap: 12 * s, padding: `0 ${18 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translate(${tx}px,${ty + (1 - t) * 24 * s}px) scale(${scale * (0.94 + 0.06 * t)})` }}>
    <IconChip name={icon} size={40 * s} bg={tint} fg={tone} radius={12 * s} />
    <div style={{ minWidth: 0 }}>
      <Tx s={s} size={18} w={650}>{title}</Tx>
      <Tx s={s} size={14.5} w={550} c={K.slate} style={{ marginTop: 2 * s }}>{sub}</Tx>
    </div>
  </div>
);
/** A connected financial object in the network. Connection is information, not authority. */
export const FinancialAccountCard: React.FC<{ b: Box; s: number; t: number; icon: IconName; title: string; sub: string; tone: string; tint: string; opacity?: number }> = ({ b, s, t, icon, title, sub, tone, tint, opacity = 1 }) => (
  <div style={{ ...card(b, s, { borderRadius: 999, boxShadow: SHADOW_LOW }), display: "flex", alignItems: "center", gap: 10 * s, padding: `0 ${16 * s}px 0 ${8 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `scale(${0.9 + 0.1 * t})` }}>
    <IconChip name={icon} size={b.h - 16 * s} bg={tint} fg={tone} radius={(b.h - 16 * s) / 2} />
    <div style={{ minWidth: 0 }}>
      <Tx s={s} size={b.h > 70 * s ? 18 : 15} w={650}>{title}</Tx>
      {b.h > 70 * s ? <Tx s={s} size={14} w={550} c={K.slate} style={{ marginTop: 2 * s }}>{sub}</Tx> : null}
    </div>
  </div>
);

// ---------------------------------------------------------------- income + funds
export const IncomeAllocation: React.FC<{ b: Box; s: number; t: number; received: Cents; unallocated: Cents; allocT: number; slim: number; opacity?: number; tx?: number }> = ({ b, s, t, received, unallocated, allocT, slim, opacity = 1, tx = 0 }) => (
  <div style={{ ...card(b, s), padding: `${(16 - 6 * slim) * s}px ${22 * s}px`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 * s * (1 - slim), opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${tx + (1 - t) * -80 * s}px)` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
      <IconChip name="briefcase" size={(46 - 10 * slim) * s} bg={K.emeraldMist} fg={K.emerald} radius={14 * s} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Tx s={s} size={20} w={650}>Paycheck received</Tx>
        <Tx s={s} size={15} w={550} c={K.slate} style={{ marginTop: 2 * s, opacity: 1 - slim, height: 18 * s * (1 - slim) }}>Direct deposit · Checking</Tx>
      </div>
      <AnimatedCurrency cents={received} size={(36 - 8 * slim) * s} color={K.emerald} sign />
    </div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", opacity: clamp01(allocT * 2) * (1 - slim), height: 30 * s * (1 - slim), overflow: "hidden" }}>
      <Pill s={s} c={K.lavDeep} bg={K.lavSoft} icon="check">Allocated according to your priorities</Pill>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 * s }}>
        <Tx s={s} size={15} w={600} c={K.slate}>Unallocated</Tx>
        <AnimatedCurrency cents={unallocated} size={20 * s} color={unallocated === 0 ? K.emerald : K.charcoal} />
      </div>
    </div>
  </div>
);

/** Your Funds card — same identity and look as "Every Dollar Has a Purpose"; `slim` reduces emphasis in focus scenes. */
export const PurposeFundCard: React.FC<{ f: Fund; b: Box; s: number; value: Cents; t: number; slim: number; dim: number; glow: number; sub?: string; badge?: React.ReactNode }> = ({ f, b, s, value, t, slim, dim, glow, sub, badge }) => (
  <div style={{ ...card(b, s, { borderRadius: 22 * s }), padding: `${(12 - 4 * slim) * s}px ${20 * s}px`, display: "flex", flexDirection: "column", justifyContent: "center", opacity: clamp01(t * 1.6) * (1 - 0.5 * dim), transform: `translateY(${(1 - t) * -30 * s}px) scale(${0.92 + 0.08 * t})`, boxShadow: `${SHADOW}${glow > 0 ? `, 0 0 0 ${2.5 * glow}px ${f.color}` : ""}`, overflow: "hidden" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
      <IconChip name={f.icon} size={(44 - 12 * slim) * s} bg={f.tint} fg={f.color} radius={13 * s} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
          <Tx s={s} size={20 - 2 * slim} w={650}>{f.label}</Tx>
          {badge}
        </div>
        <div style={{ height: 20 * s * (1 - slim), opacity: 1 - slim, overflow: "hidden" }}>
          <Tx s={s} size={15} w={550} c={sub ? K.lavDeep : K.slate} style={{ marginTop: 3 * s }}>{sub ?? f.sub}</Tx>
        </div>
      </div>
      <AnimatedCurrency cents={value} size={(34 - 8 * slim) * s} color={value ? K.charcoal : "#B9B4C2"} />
    </div>
    <div style={{ marginTop: 10 * s * (1 - slim), height: 7 * s * (1 - slim), opacity: 1 - slim, overflow: "hidden" }}>
      <FundingProgress t={value / f.amt} w={b.w - 40 * s} color={f.color} h={7 * s} />
    </div>
  </div>
);

// ---------------------------------------------------------------- obligations + spending
const STEPS = ["Identified", "Reserved", "Permission checked", "Payment initiated", "Confirmed"];
export const RecurringObligation: React.FC<{ b: Box; s: number; t: number; icon: IconName; name: string; amt: Cents; due: string; step: number; receipt: string; receiptT: number; opacity?: number }> = ({ b, s, t, icon, name, amt, due, step, receipt, receiptT, opacity = 1 }) => {
  const done = step >= 4;
  const label = step < 0 ? "Upcoming" : STEPS[step];
  return (
    <div style={{ ...card(b, s, { borderRadius: 20 * s }), padding: `${12 * s}px ${20 * s}px`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${(1 - t) * 50 * s}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
        <IconChip name={icon} size={40 * s} bg={K.blueMist} fg={K.blue} radius={12 * s} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <Tx s={s} size={19} w={650}>{name}</Tx>
          <Tx s={s} size={14.5} w={550} c={K.slate} style={{ marginTop: 2 * s }}>{due} · from Essentials</Tx>
        </div>
        <Tx s={s} size={24} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>{usd(amt)}</Tx>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          {STEPS.map((st, i) => (
            <React.Fragment key={st}>
              {i ? <div style={{ width: 16 * s, height: 2 * s, background: i <= step ? K.blue : "rgba(41,36,54,0.15)" }} /> : null}
              <div style={{ width: 12 * s, height: 12 * s, borderRadius: "50%", background: i < step || done ? (done ? K.emerald : K.blue) : i === step ? K.white : "rgba(41,36,54,0.12)", border: i === step && !done ? `3px solid ${K.blue}` : "none", boxSizing: "border-box" }} />
            </React.Fragment>
          ))}
        </div>
        <Pill s={s} c={done ? K.emerald : K.blue} bg={done ? K.emeraldMist : K.blueMist} icon={done ? "check" : undefined}>{label}</Pill>
        <div style={{ marginLeft: "auto", opacity: receiptT }}><Tx s={s} size={14.5} w={600} c={K.slate}>Receipt {receipt}</Tx></div>
      </div>
    </div>
  );
};

export const SpendingEvent: React.FC<{ b: Box; s: number; t: number; recordT: number; opacity?: number }> = ({ b, s, t, recordT, opacity = 1 }) => (
  <div style={{ ...card(b, s, { borderRadius: 20 * s }), padding: `${12 * s}px ${20 * s}px`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${(1 - t) * 50 * s}px)` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
      <IconChip name="cart" size={40 * s} bg="#EFEAFA" fg={K.lav} radius={12 * s} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Tx s={s} size={19} w={650}>Groceries</Tx>
        <Tx s={s} size={14.5} w={550} c={K.slate} style={{ marginTop: 2 * s }}>Card purchase you made · recorded</Tx>
      </div>
      <Tx s={s} size={24} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>−$85.00</Tx>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 10 * s, opacity: recordT }}>
      <Pill s={s} c={K.emerald} bg={K.emeraldMist} icon="check">Confirmed by merchant</Pill>
      <Tx s={s} size={14.5} w={600} c={K.slate}>Transaction record · Jun 5</Tx>
    </div>
  </div>
);
export const GoalCard: React.FC<{ b: Box; s: number; t: number; opacity?: number }> = ({ b, s, t, opacity = 1 }) => (
  <div style={{ ...card(b, s, { borderRadius: 20 * s }), padding: `${12 * s}px ${20 * s}px`, display: "flex", alignItems: "center", gap: 12 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${(1 - t) * 50 * s}px)` }}>
    <IconChip name="plane" size={40 * s} bg="#ECE6F8" fg={K.lavDeep} radius={12 * s} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Tx s={s} size={19} w={650}>Summer trip</Tx>
      <Tx s={s} size={14.5} w={550} c={K.slate} style={{ marginTop: 2 * s }}>Goal · stays assigned to its purpose</Tx>
    </div>
    <Pill s={s} c={K.lavDeep} bg="#ECE6F8">$450 assigned</Pill>
  </div>
);
export const UnexpectedEventCard: React.FC<{ b: Box; s: number; t: number; status: string; statusC: string; statusBg: string; opacity?: number }> = ({ b, s, t, status, statusC, statusBg, opacity = 1 }) => (
  <div style={{ ...card(b, s, { borderRadius: 20 * s, border: `1.5px solid rgba(199,121,31,0.45)` }), padding: `0 ${20 * s}px`, display: "flex", alignItems: "center", gap: 12 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${(1 - t) * 300 * s}px) rotate(${(1 - t) * 3}deg)` }}>
    <IconChip name="home" size={44 * s} bg={AMBER_MIST} fg={AMBER} radius={13 * s} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Cap s={s} c={AMBER}>Unexpected</Cap>
      <Tx s={s} size={19} w={650} style={{ marginTop: 2 * s }}>Essential home repair</Tx>
    </div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 * s }}>
      <Tx s={s} size={24} w={700} c={AMBER} style={{ fontVariantNumeric: "tabular-nums" }}>$200.00</Tx>
      <Pill s={s} c={statusC} bg={statusBg}>{status}</Pill>
    </div>
  </div>
);

// ---------------------------------------------------------------- authority
/** Safety reserve bar: $350 = potential repair $200 + protected $150. The protected portion never moves. */
export const ProtectedReserve: React.FC<{ s: number; w: number; repairT: number; applied: number }> = ({ s, w, repairT, applied }) => {
  const prot = (15000 / 35000) * w, rep = w - prot;
  return (
    <div>
      <div style={{ position: "relative", height: 26 * s, borderRadius: 8 * s, background: K.track }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: prot - 3 * s, height: "100%", borderRadius: 8 * s, background: K.emerald }} />
        <div style={{ position: "absolute", left: prot, top: 0, width: rep * clamp01(repairT), height: "100%", borderRadius: 8 * s, boxSizing: "border-box", border: `2px dashed ${AMBER}`, background: `repeating-linear-gradient(135deg, ${AMBER_MIST} 0 ${6 * s}px, rgba(199,121,31,0.28) ${6 * s}px ${12 * s}px)`, opacity: 1 - applied }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 * s }}>
        <Tx s={s} size={15} w={650} c={K.emerald}>Protected portion $150</Tx>
        <Tx s={s} size={15} w={650} c={AMBER} style={{ opacity: clamp01(repairT * 2) }}>Potential repair amount $200</Tx>
      </div>
    </div>
  );
};
export const ScenarioEvaluation: React.FC<{ b: Box; s: number; t: number; rowT: number[]; repairT: number; opacity?: number }> = ({ b, s, t, rowT, repairT, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${22 * s}px`, display: "flex", flexDirection: "column", gap: 10 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 30 * s}px)` }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Tx s={s} size={20} w={700}>Review available financial resources</Tx>
    </div>
    {[["Safety allocation", "$350.00", K.charcoal], ["Proposed repair payment", "$200.00", AMBER], ["Protected minimum", "$150.00", K.emerald]].map(([l, v, c], i) => (
      <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: `${6 * s}px 0`, borderTop: `1px solid ${K.border}`, opacity: clamp01(rowT[i] * 2) }}>
        <Tx s={s} size={16.5} w={600} c={K.slate}>{l}</Tx>
        <Tx s={s} size={18} w={700} c={c} style={{ fontVariantNumeric: "tabular-nums" }}>{v}</Tx>
      </div>
    ))}
    <ProtectedReserve s={s} w={b.w - 44 * s} repairT={repairT} applied={0} />
    <div style={{ opacity: clamp01(repairT * 2) }}><Pill s={s} c={AMBER} bg={AMBER_MIST} icon="clock">Proposed result: Safety $150 · not applied</Pill></div>
  </div>
);

export const PermissionManifest: React.FC<{ b: Box; s: number; t: number; rowT: number[]; opacity?: number }> = ({ b, s, t, rowT, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${22 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 24 * s}px)` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 * s, marginBottom: 6 * s }}>
      <Icon name="shieldCheck" size={20 * s} color={K.lavDeep} stroke={2.2} />
      <Cap s={s} c={K.lavDeep}>Your financial rules</Cap>
    </div>
    {["Preserve at least $150 in Safety", "Ask before an unexpected repair payment", "Keep other Fund allocations unchanged"].map((r, i) => (
      <div key={r} style={{ display: "flex", alignItems: "center", gap: 12 * s, height: 48 * s, borderTop: i ? `1px solid ${K.border}` : "none", opacity: clamp01(rowT[i] * 1.8), transform: `translateX(${(1 - rowT[i]) * -20 * s}px)` }}>
        <span style={{ width: 8 * s, height: 8 * s, borderRadius: "50%", background: K.lav }} />
        <Tx s={s} size={17.5} w={650}>{r}</Tx>
      </div>
    ))}
  </div>
);
export const AuthorizationChecks: React.FC<{ b: Box; s: number; t: number; frame: number; at: number[]; approved: boolean; opacity?: number }> = ({ b, s, t, frame, at, approved, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `${14 * s}px ${22 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 24 * s}px)` }}>
    <Cap s={s} style={{ marginBottom: 4 * s }}>Evaluating the proposed $200 payment</Cap>
    {["Sufficient Safety allocation", "Protected minimum preserved", "Other allocations unaffected", "Approval required"].map((l, i) => {
      const k = clamp01((frame - at[i]) / 8);
      const pend = i === 3 && !approved;
      return (
        <div key={l} style={{ display: "flex", alignItems: "center", gap: 12 * s, height: 46 * s, borderTop: i ? `1px solid ${K.border}` : "none", opacity: 0.3 + 0.7 * clamp01((frame - at[i] + 8) / 8) }}>
          {pend ? (
            <div style={{ width: 24 * s, height: 24 * s, borderRadius: "50%", border: `2px solid ${AMBER}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", opacity: k }}><span style={{ width: 8 * s, height: 8 * s, borderRadius: "50%", background: AMBER }} /></div>
          ) : k > 0 ? <CheckDisc size={24 * s} fill={k} draw={k} color={K.emerald} outline="transparent" /> : <div style={{ width: 24 * s, height: 24 * s, borderRadius: "50%", border: "2px solid rgba(41,36,54,0.15)", boxSizing: "border-box" }} />}
          <Tx s={s} size={17} w={650} style={{ flex: 1 }}>{l}</Tx>
          {i === 3 ? <Pill s={s} t={k} c={pend ? AMBER : K.emerald} bg={pend ? AMBER_MIST : K.emeraldMist}>{pend ? "Pending" : "Approved by you"}</Pill> : null}
        </div>
      );
    })}
  </div>
);

export const UserApproval: React.FC<{ b: Box; s: number; t: number; pick: number; press: number; opacity?: number }> = ({ b, s, t, pick, press, opacity = 1 }) => {
  const btn = (label: string, primary: boolean) => (
    <div style={{ flex: 1, height: 56 * s, borderRadius: 16 * s, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 * s, fontFamily: font.ui, fontSize: 18.5 * s, fontWeight: 700, whiteSpace: "nowrap", color: primary ? K.white : K.charcoal, background: primary ? K.blue : K.white, border: primary ? "none" : `1.5px solid rgba(41,36,54,0.16)`, boxShadow: primary && pick > 0 ? `0 0 0 ${6 * s * pick}px rgba(66,104,255,0.22)` : "none", transform: `scale(${1 - 0.04 * (primary ? press : 0)})` }}>
      {primary && pick > 0.5 ? <Icon name="check" size={18 * s} color={K.white} stroke={2.6} /> : null}
      {label}
    </div>
  );
  return (
    <div style={{ ...card(b, s), padding: `${18 * s}px ${22 * s}px`, display: "flex", flexDirection: "column", opacity: clamp01(t * 1.6) * opacity, transform: `scaleY(${0.55 + 0.45 * t})`, transformOrigin: "50% 0", border: `1.5px solid rgba(199,121,31,${0.5 * (1 - pick)})` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Cap s={s} c={AMBER}>Your decision</Cap>
        <Pill s={s} c={pick > 0.5 ? K.emerald : AMBER} bg={pick > 0.5 ? K.emeraldMist : AMBER_MIST} icon={pick > 0.5 ? "check" : "clock"}>{pick > 0.5 ? "Approved" : "Nothing paid yet"}</Pill>
      </div>
      <div style={{ fontFamily: font.display, fontSize: 31 * s, fontWeight: 600, color: K.charcoal, letterSpacing: "-0.02em", margin: `${8 * s}px 0` }}>Authorize repair payment?</div>
      {[["Amount", "$200.00"], ["Safety allocation after payment", "$150.00"]].map(([l, v]) => (
        <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: `${6 * s}px 0`, borderTop: `1px solid ${K.border}` }}>
          <Tx s={s} size={16.5} w={600} c={K.slate}>{l}</Tx>
          <Tx s={s} size={18} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>{v}</Tx>
        </div>
      ))}
      <div style={{ display: "flex", gap: 12 * s, marginTop: "auto" }}>
        {btn("Not now", false)}
        {btn("Approve payment", true)}
      </div>
    </div>
  );
};
export const SimulatedExecution: React.FC<{ b: Box; s: number; t: number; confirmed: boolean; spin: number; opacity?: number }> = ({ b, s, t, confirmed, spin, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `0 ${22 * s}px`, display: "flex", alignItems: "center", gap: 16 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 16 * s}px)` }}>
    {confirmed ? <CheckDisc size={46 * s} fill={1} draw={1} color={K.emerald} outline="transparent" /> : <div style={{ width: 46 * s, height: 46 * s, borderRadius: "50%", border: `4px solid ${K.blueMist}`, borderTopColor: K.blue, boxSizing: "border-box", transform: `rotate(${spin * 720}deg)` }} />}
    <div style={{ flex: 1, minWidth: 0 }}>
      <Cap s={s} c={confirmed ? K.emerald : K.blue}>{confirmed ? (b.w < 700 ? "$200 · from Safety · approved by you" : "From Safety · approved by you") : "Approved · initiating"}</Cap>
      <Tx s={s} size={22} w={700} style={{ marginTop: 4 * s }}>{confirmed ? "Payment confirmed — illustrative." : "Initiating repair payment…"}</Tx>
    </div>
    {b.w < 700 ? null : <Tx s={s} size={24} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>$200.00</Tx>}
  </div>
);

/** Boundary marker on an execution path: amber while waiting, emerald once crossed. */
export const AuthorizationGate: React.FC<{ x: number; y: number; s: number; t: number; open: number; vertical: boolean }> = ({ x, y, s, t, open, vertical }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: clamp01(t * 2) }}>
    <div style={{ width: (vertical ? 44 : 6) * s, height: (vertical ? 6 : 44) * s, borderRadius: 3 * s, background: open > 0.5 ? K.emerald : AMBER, boxShadow: `0 0 0 ${4 * s}px rgba(199,121,31,${0.18 * (1 - open)})` }} />
  </div>
);

export const AllocationReconciliation: React.FC<{ b: Box; s: number; t: number; rowT: number[]; received: Cents; spent: Cents; remaining: Cents; history: { label: string; amt: Cents }[]; opacity?: number }> = ({ b, s, t, rowT, received, spent, remaining, history, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${22 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 30 * s}px)` }}>
    <Cap s={s} style={{ marginBottom: 6 * s }}>This month · reconciled</Cap>
    <div style={{ display: "flex", gap: 10 * s }}>
      {[["Received", usd(received), K.emerald], [b.w < 700 ? "Confirmed spent" : "Confirmed spending", `−${usd(spent)}`, K.charcoal], [b.w < 700 ? "Remaining" : "Remaining allocated", usd(remaining), K.lavDeep]].map(([l, v, c], i) => (
        <div key={l} style={{ flex: 1, minWidth: 0, padding: `${10 * s}px ${12 * s}px`, borderRadius: 14 * s, background: "rgba(41,36,54,0.04)", opacity: clamp01(rowT[i] * 2) }}>
          <Tx s={s} size={14.5} w={600} c={K.slate}>{l}</Tx>
          <Tx s={s} size={22} w={700} c={c} style={{ marginTop: 4 * s, fontVariantNumeric: "tabular-nums" }}>{v}</Tx>
        </div>
      ))}
    </div>
    <FinancialActivityHistory s={s} rows={history} t={rowT[3]} />
  </div>
);
export const FinancialActivityHistory: React.FC<{ s: number; rows: { label: string; amt: Cents }[]; t: number }> = ({ s, rows, t }) => (
  <div style={{ marginTop: 10 * s, opacity: clamp01(t * 1.6) }}>
    {rows.map((r, i) => (
      <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 10 * s, height: 38 * s, borderTop: `1px solid ${K.border}`, transform: `translateX(${(1 - clamp01(t * 1.5 - i * 0.12)) * 16 * s}px)` }}>
        <CheckDisc size={20 * s} fill={1} draw={1} color={K.emerald} outline="transparent" />
        <Tx s={s} size={16} w={600} style={{ flex: 1 }}>{r.label}</Tx>
        <Tx s={s} size={16.5} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>{`−${usd(r.amt)}`}</Tx>
      </div>
    ))}
  </div>
);

export const ProductConceptDisclosure: React.FC<{ W: number; y: number; s: number; dark: number }> = ({ W, y, s, dark }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 18.5 * s, fontWeight: 550, lineHeight: 1.35, color: dark > 0.5 ? "rgba(255,255,255,0.8)" : "rgba(41,36,54,0.66)", padding: "0 40px", boxSizing: "border-box" }}>
    Product concept — in development. Finium Personal is prelaunch. All account information, values, workflows and outcomes are fictional examples.
  </div>
);
