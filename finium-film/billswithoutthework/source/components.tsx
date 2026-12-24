import React from "react";
import { font } from "../film/tokens";
import { clamp01, type Cents } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { AnimatedCurrency, K, SHADOW, SHADOW_LOW } from "../purpose/components";

export { AnimatedCurrency, K };
export { BrandEndCard, ClipHeadline, FlowParticle } from "../purpose/components";
export { ConnectionPath } from "../one/components";

export const AMBER = "#C7791F";
export const AMBER_MIST = "#FBF0E1";
export type Box = { x: number; y: number; w: number; h: number };
export type Obligation = { id: string; name: string; icon: IconName; amt: Cents; due: string; day: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------------------------------------------------------- status
export type Status = "none" | "identified" | "reserved" | "ready" | "scheduled" | "authorized" | "initiated" | "confirmed" | "price" | "decision" | "cancelReq";
const STATUS: Record<Exclude<Status, "none">, { label: string; fg: string; bg: string; dot?: boolean }> = {
  identified: { label: "Identified", fg: K.slate, bg: "#F1EEF6" },
  reserved: { label: "Reserved", fg: K.blue, bg: K.blueMist },
  ready: { label: "Ready for payment", fg: K.blue, bg: K.blueMist, dot: true },
  scheduled: { label: "Scheduled · reserved", fg: K.lavDeep, bg: "#EFEAFA" },
  authorized: { label: "Authorized", fg: K.white, bg: K.blue },
  initiated: { label: "Payment initiated", fg: K.blue, bg: K.blueMist },
  confirmed: { label: "Confirmed", fg: K.emerald, bg: K.emeraldMist },
  price: { label: "Price change", fg: AMBER, bg: AMBER_MIST, dot: true },
  decision: { label: "Awaiting your decision", fg: AMBER, bg: AMBER_MIST, dot: true },
  cancelReq: { label: "Cancellation request sent", fg: AMBER, bg: AMBER_MIST },
};

/** Status pill. `t` (0..1) is how long the current state has been live, so each change pops in. */
export const BillStatusPill: React.FC<{ status: Status; t: number; s: number; frame: number }> = ({ status, t, s, frame }) => {
  if (status === "none") return <div style={{ height: 30 * s }} />;
  const st = STATUS[status];
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 7 * s, height: 30 * s, padding: `0 ${12 * s}px`, borderRadius: 999, background: st.bg, color: st.fg, fontFamily: font.ui, fontSize: 16 * s, fontWeight: 700, whiteSpace: "nowrap", opacity: clamp01(t * 2), transform: `translateY(${(1 - t) * 6 * s}px) scale(${0.9 + 0.1 * t})`, transformOrigin: "100% 50%" }}>
      {status === "confirmed" ? <CheckDisc size={18 * s} fill={1} draw={clamp01(t * 1.4)} color={K.emerald} /> : null}
      {status === "initiated" ? (
        <svg width={16 * s} height={16 * s} viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="none" stroke={K.blue} strokeOpacity={0.2} strokeWidth="3" /><path d="M10 3 A7 7 0 0 1 17 10" fill="none" stroke={K.blue} strokeWidth="3" strokeLinecap="round" transform={`rotate(${frame * 12} 10 10)`} /></svg>
      ) : null}
      {status === "authorized" ? <Icon name="check" size={16 * s} color={K.white} stroke={2.6} /> : null}
      {st.dot ? <span style={{ width: 8 * s, height: 8 * s, borderRadius: "50%", background: st.fg }} /> : null}
      {st.label}
    </div>
  );
};

// ---------------------------------------------------------------- obligation (shared element: notification → row)
/** One obligation, always the same id and amount. `m` morphs a floating BillNotification (0) into a RecurringObligationCard row (1). */
export const RecurringObligationCard: React.FC<{ o: Obligation; b: Box; s: number; m: number; status: Status; statusT: number; frame: number; amber?: number; paidT?: number; dot?: boolean; opacity?: number; enter?: number }> = ({ o, b, s, m, status, statusT, frame, amber = 0, paidT = 0, dot, opacity = 1, enter = 1 }) => (
  <div
    style={{
      position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box",
      borderRadius: lerp(22, 14, m) * s,
      background: amber > 0 ? `rgba(251,240,225,${0.9 * amber})` : `rgba(255,255,255,${1 - 0.0 * m})`,
      border: `1px solid ${amber > 0 ? `rgba(199,121,31,${0.45 * amber})` : `rgba(41,36,54,${lerp(0.08, 0.0, m)})`}`,
      boxShadow: m < 1 ? `0 24px 50px -30px rgba(41,36,54,${0.32 * (1 - m)}), 0 8px 18px -12px rgba(41,36,54,${0.14 * (1 - m)})` : "none",
      display: "flex", alignItems: "center", gap: 14 * s, padding: `0 ${18 * s}px`,
      opacity: opacity * clamp01(enter * 1.5),
    }}
  >
    {paidT > 0 ? <div style={{ position: "absolute", left: 0, top: 14 * s, bottom: 14 * s, width: 4 * s, borderRadius: 4, background: K.emerald, opacity: paidT }} /> : null}
    <IconChip name={o.icon} size={46 * s} bg={amber > 0.5 ? "#F7E3C6" : "#F1EEF6"} fg={amber > 0.5 ? AMBER : K.charcoal} radius={14 * s} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: font.ui, fontSize: 21 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>{o.name}</div>
      <div style={{ fontFamily: font.ui, fontSize: 16 * s, fontWeight: 500, color: K.slate, whiteSpace: "nowrap", marginTop: 2 * s }}>{o.due}</div>
    </div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 * s }}>
      <AnimatedCurrency cents={o.amt} size={27 * s} color={K.charcoal} />
      <div style={{ height: 30 * s * m, overflow: "visible", opacity: m }}>
        <BillStatusPill status={status} t={statusT} s={s} frame={frame} />
      </div>
    </div>
    {dot ? <span style={{ position: "absolute", right: -5 * s, top: -5 * s, width: 14 * s, height: 14 * s, borderRadius: "50%", background: K.blue, border: `${2.5 * s}px solid #fff`, opacity: 1 - m }} /> : null}
  </div>
);
export const BillNotification = RecurringObligationCard;

export const MonthlyObligationsPanel: React.FC<{ b: Box; s: number; t: number; total: Cents; paid: Cents; upcoming: Cents; splitT: number; dividerY: number; headerH: number; footerH: number; opacity?: number }> = ({ b, s, t, total, paid, upcoming, splitT, dividerY, headerH, footerH, opacity = 1 }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 28 * s, background: K.white, border: `1px solid ${K.border}`, boxShadow: SHADOW, opacity: clamp01(t * 1.4) * opacity, transform: `scale(${0.96 + 0.04 * t})` }}>
    <div style={{ height: headerH, display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${24 * s}px`, borderBottom: `1px solid ${K.border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
        <IconChip name="calendar" size={40 * s} bg={K.blueMist} fg={K.blue} radius={12 * s} />
        <div style={{ fontFamily: font.ui, fontSize: 22 * s, fontWeight: 700, color: K.charcoal }}>This month's obligations</div>
      </div>
      <div style={{ fontFamily: font.ui, fontSize: 16 * s, fontWeight: 600, color: K.slate }}>June</div>
    </div>
    <div style={{ position: "absolute", left: 24 * s, right: 24 * s, top: dividerY - b.y, height: 40 * s * splitT, overflow: "hidden", opacity: splitT, display: "flex", alignItems: "center", gap: 10 * s, fontFamily: font.ui, fontSize: 15 * s, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: K.emerald }}>
      <span>Paid this month</span><span style={{ flex: 1, height: 1, background: "rgba(47,143,126,0.3)" }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: footerH, borderTop: `1px solid ${K.border}`, padding: `0 ${24 * s}px`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 4 * s }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: font.ui, fontSize: 19 * s, fontWeight: 650, color: K.charcoal }}>Total obligations</span>
        <AnimatedCurrency cents={total} size={30 * s} />
      </div>
      <div style={{ height: 24 * s * splitT, opacity: splitT, overflow: "hidden", display: "flex", justifyContent: "space-between", fontFamily: font.ui, fontSize: 16 * s, fontWeight: 600, color: K.slate, fontVariantNumeric: "tabular-nums" }}>
        <span style={{ color: K.emerald }}>Paid <AnimatedCurrency cents={paid} size={16 * s} color={K.emerald} weight={650} /></span>
        <span>Upcoming · reserved <AnimatedCurrency cents={upcoming} size={16 * s} color={K.charcoal} weight={650} /></span>
      </div>
    </div>
  </div>
);

const card = (b: Box, s: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 24 * s, background: K.white, border: `1px solid ${K.border}`, boxShadow: SHADOW, ...extra });

/** Lines of the reserve: the Fund balance is $1,450 − paid; reserved counts unpaid bills only, so nothing is deducted twice. */
export const RemainingReserve: React.FC<{ s: number; reserved: Cents; remaining: Cents; paid: Cents; paidT: number }> = ({ s, reserved, remaining, paid, paidT }) => {
  const row = (label: string, v: Cents, color: string, h = 1) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", height: 38 * s * h, opacity: h, overflow: "hidden", borderTop: `1px solid ${K.border}`, paddingTop: 8 * s }}>
      <span style={{ fontFamily: font.ui, fontSize: 16.5 * s, fontWeight: 600, color: K.slate, whiteSpace: "nowrap" }}>{label}</span>
      <AnimatedCurrency cents={v} size={22 * s} color={color} />
    </div>
  );
  return (
    <div>
      {row("Reserved for obligations", reserved, K.blue)}
      {row("Paid from this Fund", paid, K.emerald, paidT)}
      {row("Remaining allocation", remaining, K.charcoal)}
    </div>
  );
};

export const ReserveBalanceCard: React.FC<{ b: Box; s: number; t: number; balance: Cents; reserved: Cents; remaining: Cents; paid: Cents; paidT: number; opacity?: number }> = ({ b, s, t, balance, reserved, remaining, paid, paidT, opacity = 1 }) => (
  <div style={card(b, s, { padding: `${20 * s}px ${22 * s}px`, opacity: clamp01(t * 1.5) * opacity, transform: `translateY(${(1 - t) * 30 * s}px)`, display: "flex", flexDirection: "column", justifyContent: "space-between" })}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
      <IconChip name="home" size={42 * s} bg={K.blueMist} fg={K.blue} radius={13 * s} />
      <div>
        <div style={{ fontFamily: font.ui, fontSize: 19 * s, fontWeight: 700, color: K.charcoal }}>Essentials Fund</div>
        <div style={{ fontFamily: font.ui, fontSize: 14.5 * s, fontWeight: 500, color: K.slate }}>Illustrative allocation</div>
      </div>
    </div>
    <AnimatedCurrency cents={balance} size={44 * s} />
    <RemainingReserve s={s} reserved={reserved} remaining={remaining} paid={paid} paidT={paidT} />
  </div>
);

/** Compact calendar; due dates light up one after another. */
export const CalendarIndicator: React.FC<{ b: Box; s: number; t: number; lit: number[]; days: number[]; opacity?: number }> = ({ b, s, t, lit, days, opacity = 1 }) => {
  const cell = (b.w - 40 * s) / 7;
  return (
    <div style={card(b, s, { padding: `${16 * s}px ${20 * s}px`, opacity: clamp01(t * 1.5) * opacity, transform: `translateY(${(1 - t) * 24 * s}px)` })}>
      <div style={{ fontFamily: font.ui, fontSize: 17 * s, fontWeight: 700, color: K.charcoal, marginBottom: 6 * s }}>June</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(7, ${cell}px)`, rowGap: 2 * s }}>
        {Array.from({ length: 35 }, (_, i) => {
          const d = i - 0; // June starts on the first column (illustrative)
          const day = d + 1;
          const k = days.indexOf(day);
          const on = k >= 0 ? lit[k] : 0;
          return (
            <div key={i} style={{ height: (b.h - 70 * s) / 5, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {day <= 30 ? (
                <span style={{ width: 30 * s, height: 30 * s, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: font.ui, fontSize: 13.5 * s, fontWeight: on > 0.5 ? 700 : 500, color: on > 0.5 ? K.white : K.slate, background: on > 0 ? `rgba(66,104,255,${on})` : "transparent", transform: `scale(${1 + 0.15 * Math.sin(Math.PI * on) * (on < 1 ? 1 : 0)})`, fontVariantNumeric: "tabular-nums" }}>{day}</span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PaymentConfirmation: React.FC<{ b: Box; s: number; t: number; name: string; amt: Cents; ref: string; date: string; opacity?: number }> = ({ b, s, t, name, amt, ref, date, opacity = 1 }) => (
  <div style={card(b, s, { padding: `${14 * s}px ${18 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${(1 - t) * 30 * s}px)`, display: "flex", gap: 14 * s, alignItems: "center", boxShadow: SHADOW_LOW })}>
    <CheckDisc size={40 * s} fill={clamp01(t * 1.5)} draw={clamp01(t * 1.6 - 0.4)} color={K.emerald} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: font.ui, fontSize: 15 * s, fontWeight: 700, color: K.emerald, whiteSpace: "nowrap" }}>Payment confirmed</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 2 * s }}>
        <span style={{ fontFamily: font.ui, fontSize: 18 * s, fontWeight: 700, color: K.charcoal, whiteSpace: "nowrap" }}>{name}</span>
        <AnimatedCurrency cents={amt} size={22 * s} color={K.charcoal} />
      </div>
      <div style={{ fontFamily: font.ui, fontSize: 14 * s, fontWeight: 500, color: K.slate, whiteSpace: "nowrap", marginTop: 2 * s }}>Receipt {ref} · {date}</div>
    </div>
  </div>
);

export const SubscriptionPriceChange: React.FC<{ b: Box; s: number; t: number; opacity?: number }> = ({ b, s, t, opacity = 1 }) => {
  const line = (label: string, value: string, color: string, i: number) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: `${8 * s}px 0`, borderTop: i ? `1px solid ${K.border}` : "none", opacity: clamp01(t * 2 - i * 0.3) }}>
      <span style={{ fontFamily: font.ui, fontSize: 17 * s, fontWeight: 600, color: K.slate }}>{label}</span>
      <span style={{ fontFamily: font.display, fontSize: 22 * s, fontWeight: 650, color, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
  return (
    <div style={card(b, s, { padding: `${18 * s}px ${22 * s}px`, border: `1px solid rgba(199,121,31,0.4)`, opacity: clamp01(t * 1.5) * opacity, transform: `scaleY(${0.5 + 0.5 * t})`, transformOrigin: "50% 100%", overflow: "hidden" })}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s, marginBottom: 8 * s }}>
        <IconChip name="tv" size={40 * s} bg={AMBER_MIST} fg={AMBER} radius={12 * s} />
        <div style={{ flex: 1, fontFamily: font.ui, fontSize: 19 * s, fontWeight: 700, color: K.charcoal, whiteSpace: "nowrap" }}>Streaming subscription</div>
        <BillStatusPill status="price" t={1} s={s} frame={0} />
      </div>
      {line("Previous price", "$15/month", K.slate, 0)}
      {line("New price", "$20/month", K.charcoal, 1)}
      {line("Price increase detected", "+$5/month", AMBER, 2)}
    </div>
  );
};

/** Approval request with a simulated, clearly visible choice. `pick` 0..1 highlights "Request cancellation"; `done` collapses it into the sent state. */
export const ApprovalRequestCard: React.FC<{ b: Box; s: number; t: number; pick: number; press: number; done: number; opacity?: number }> = ({ b, s, t, pick, press, done, opacity = 1 }) => (
  <div style={card(b, s, { padding: `${20 * s}px ${22 * s}px`, opacity: clamp01(t * 1.5) * opacity, transform: `translateY(${(1 - t) * 30 * s}px)`, overflow: "hidden" })}>
    <div style={{ opacity: 1 - done, position: "absolute", inset: 0, padding: `${20 * s}px ${22 * s}px` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
        <Icon name="lock" size={22 * s} color={AMBER} stroke={2} />
        <span style={{ fontFamily: font.ui, fontSize: 15 * s, fontWeight: 700, color: AMBER, letterSpacing: "0.08em", textTransform: "uppercase" }}>Your decision</span>
      </div>
      <div style={{ fontFamily: font.display, fontSize: 27 * s, fontWeight: 600, color: K.charcoal, letterSpacing: "-0.02em", lineHeight: 1.15, margin: `${12 * s}px 0 ${16 * s}px` }}>Would you like to request cancellation?</div>
      <SimulatedApproval s={s} pick={pick} press={press} />
    </div>
    <div style={{ opacity: done, position: "absolute", inset: 0, padding: `${20 * s}px ${22 * s}px`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 * s }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
        <CheckDisc size={30 * s} fill={done} draw={clamp01(done * 1.4 - 0.3)} color={K.blue} />
        <span style={{ fontFamily: font.ui, fontSize: 16 * s, fontWeight: 700, color: K.blue }}>Approved by you · just now</span>
      </div>
      <div style={{ fontFamily: font.display, fontSize: 25 * s, fontWeight: 600, color: K.charcoal, letterSpacing: "-0.02em" }}>Cancellation request sent.</div>
      <div style={{ fontFamily: font.ui, fontSize: 16 * s, fontWeight: 500, color: K.slate, lineHeight: 1.35 }}>Not cancelled yet. The $20.00 stays reserved until the provider confirms.</div>
    </div>
  </div>
);

export const SimulatedApproval: React.FC<{ s: number; pick: number; press: number }> = ({ s, pick, press }) => {
  const btn = (label: string, sel: number, primary: boolean): React.ReactNode => (
    <div style={{ flex: 1, height: 58 * s, borderRadius: 16 * s, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 * s, fontFamily: font.ui, fontSize: 17 * s, fontWeight: 700, whiteSpace: "nowrap", color: primary && sel > 0.5 ? K.white : K.charcoal, background: primary ? `rgba(66,104,255,${sel})` : "#F4F2F8", border: `1px solid ${primary ? `rgba(66,104,255,${0.4 + 0.6 * sel})` : K.border}`, boxShadow: primary && sel > 0 ? `0 0 0 ${5 * s * sel}px rgba(66,104,255,0.18)` : "none", transform: primary ? `scale(${1 - 0.04 * press})` : undefined }}>
      {primary && sel > 0.5 ? <Icon name="check" size={18 * s} color={K.white} stroke={2.6} /> : null}
      {label}
    </div>
  );
  return (
    <div style={{ display: "flex", gap: 12 * s }}>
      {btn("Keep subscription", 0, false)}
      {btn("Request cancellation", pick, true)}
    </div>
  );
};

export const PermissionIndicator: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, ${(1 - t) * 12}px)`, opacity: t, display: "flex", alignItems: "center", gap: 9 * s, padding: `${9 * s}px ${18 * s}px`, borderRadius: 999, background: K.white, border: `1px solid ${K.border}`, boxShadow: SHADOW_LOW, fontFamily: font.ui, fontSize: 16 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>
    <Icon name="shieldCheck" size={20 * s} color={K.blue} stroke={2} />
    Within your approved rules
  </div>
);

export const STEPS = ["Identify", "Reserve", "Check permissions", "Pay authorized bills", "Ask when required", "Update"];
export const STEPS_SHORT = ["Identify", "Reserve", "Permissions", "Pay", "Approval", "Update"];
/** Workflow rail: each step activates (blue) then completes (check). `state[i]` 0 idle · 0..1 active · 2 done. */
export const WorkflowProgress: React.FC<{ x: number; y: number; w: number; s: number; vertical: boolean; act: number[]; done: number[]; opacity?: number }> = ({ x, y, w, s, vertical, act, done, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 16 * s : 0, opacity }}>
    {(vertical ? STEPS : STEPS_SHORT).map((label, i) => {
      const a = act[i], d = done[i];
      const c = d > 0.5 ? K.emerald : a > 0 ? K.blue : "#B9B4C2";
      return (
        <div key={label} style={{ flex: vertical ? undefined : 1, display: "flex", flexDirection: vertical ? "row" : "column", alignItems: vertical ? "center" : "center", gap: 9 * s, position: "relative" }}>
          {!vertical && i < STEPS.length - 1 ? <div style={{ position: "absolute", left: "50%", right: "-50%", top: 12 * s, height: 2, background: K.track }}><div style={{ width: `${100 * d}%`, height: 2, background: K.emerald }} /></div> : null}
          <div style={{ position: "relative", width: 26 * s, height: 26 * s, borderRadius: "50%", background: d > 0.5 ? K.emerald : K.white, border: `2px solid ${c}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: a > 0 && d < 0.5 ? `0 0 0 ${6 * s * a}px rgba(66,104,255,0.14)` : "none" }}>
            {d > 0.5 ? <Icon name="check" size={15 * s} color={K.white} stroke={3} /> : <span style={{ width: 8 * s, height: 8 * s, borderRadius: "50%", background: c, opacity: a > 0 ? 1 : 0.6 }} />}
          </div>
          <div style={{ fontFamily: font.ui, fontSize: (vertical ? 17 : 15) * s, fontWeight: a > 0 || d > 0.5 ? 700 : 550, color: a > 0 || d > 0.5 ? K.charcoal : K.slate, whiteSpace: "nowrap", textAlign: "center" }}>{label}</div>
        </div>
      );
    })}
  </div>
);

export const BillsDisclosure: React.FC<{ W: number; y: number; s: number; dark?: boolean }> = ({ W, y, s, dark }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 19 * s, fontWeight: 550, letterSpacing: "0.01em", color: dark ? "rgba(255,255,255,0.8)" : "rgba(41,36,54,0.62)", lineHeight: 1.35, padding: "0 40px", boxSizing: "border-box" }}>
    Product concept — in development. All bills, amounts, states and outcomes are fictional examples.
  </div>
);
