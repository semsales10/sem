import React from "react";
import { font } from "../film/tokens";
import { clamp01, type Cents } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { FinMark } from "../film/components/brand";
import { AnimatedCurrency } from "../purpose/components";

export { AnimatedCurrency, FinMark };
export { BrandEndCard as FiniumBrandEndCard, ClipHeadline, FlowParticle } from "../purpose/components";
export { ConnectionPath } from "../one/components";

/** Dark "Protect" palette (master film) */
export const D = {
  navy: "#131725",
  navy2: "#1A1F33",
  surface: "linear-gradient(160deg, rgba(255,255,255,0.085), rgba(255,255,255,0.03))",
  border: "rgba(255,255,255,0.12)",
  hair: "rgba(255,255,255,0.08)",
  white: "#FFFFFF",
  slate: "rgba(228,230,240,0.62)",
  lav: "#B8A7F5",
  lavMist: "rgba(184,167,245,0.14)",
  blue: "#5B7CFF",
  blueMist: "rgba(91,124,255,0.18)",
  emerald: "#4FC3A1",
  emeraldMist: "rgba(79,195,161,0.15)",
  amber: "#E2A75A",
  amberMist: "rgba(226,167,90,0.15)",
  red: "#E0707F",
  redMist: "rgba(224,112,127,0.14)",
  shadow: "0 40px 80px -40px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04)",
};
export type Box = { x: number; y: number; w: number; h: number };
const surf = (b: Box, s: number, r = 24, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: r * s,
  background: D.surface, border: `1px solid ${D.border}`, boxShadow: D.shadow, ...extra,
});
const T: React.FC<{ s: number; size: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, size, w = 600, c = D.white, children, style }) => (
  <div style={{ fontFamily: font.ui, fontSize: size * s, fontWeight: w, color: c, whiteSpace: "nowrap", lineHeight: 1.2, ...style }}>{children}</div>
);

// ---------------------------------------------------------------- manifest
export const PermissionToggle: React.FC<{ s: number; on: number }> = ({ s, on }) => (
  <div style={{ width: 52 * s, height: 30 * s, borderRadius: 999, background: on > 0.5 ? D.blue : "rgba(255,255,255,0.16)", position: "relative", transition: "none" }}>
    <div style={{ position: "absolute", top: 3 * s, left: (3 + 22 * on) * s, width: 24 * s, height: 24 * s, borderRadius: "50%", background: D.white }} />
  </div>
);

export type Rule = { key: string; label: string; value: string; icon: IconName; toggle?: boolean };
/** One rule row. `t` reveals it (slide + clipped text); `mark` tints it while an action is checked against it. */
export const AuthorizationRule: React.FC<{ r: Rule; b: Box; s: number; t: number; mark?: { color: string; t: number } }> = ({ r, b, s, t, mark }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, display: "flex", alignItems: "center", gap: 14 * s, padding: `0 ${20 * s}px`, boxSizing: "border-box", borderRadius: 16 * s, background: mark && mark.t > 0 ? `rgba(255,255,255,${0.04 + 0.04 * mark.t})` : "transparent", boxShadow: mark && mark.t > 0 ? `inset 0 0 0 ${1.5 * mark.t}px ${mark.color}` : "none", opacity: clamp01(t * 2), transform: `translateX(${(1 - t) * -40 * s}px)` }}>
    <IconChip name={r.icon} size={42 * s} bg="rgba(255,255,255,0.08)" fg={D.lav} radius={12 * s} />
    <div style={{ flex: 1, overflow: "hidden", paddingBottom: 2 }}>
      <div style={{ transform: `translateY(${(1 - t) * 110}%)` }}><T s={s} size={20} w={650}>{r.label}</T></div>
    </div>
    {r.toggle ? (
      <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}><T s={s} size={17} w={650} c={D.blue}>{r.value}</T><PermissionToggle s={s} on={clamp01(t * 1.6 - 0.6)} /></div>
    ) : (
      <div style={{ padding: `${6 * s}px ${12 * s}px`, borderRadius: 999, background: D.lavMist, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${(1 - t) * 120}%)` }}><T s={s} size={17} w={650} c={D.lav}>{r.value}</T></div>
      </div>
    )}
  </div>
);

export const PermissionManifest: React.FC<{ b: Box; s: number; t: number; markT: number; opacity?: number; children?: React.ReactNode }> = ({ b, s, t, markT, opacity = 1, children }) => (
  <div style={{ ...surf(b, s, 28), opacity: clamp01(t * 1.5) * opacity }}>
    <div style={{ height: 84 * s, display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${24 * s}px`, borderBottom: `1px solid ${D.hair}` }}>
      <div>
        <T s={s} size={14} w={700} c={D.slate} style={{ letterSpacing: "0.12em", textTransform: "uppercase" }}>Permission manifest</T>
        <T s={s} size={24} w={700} style={{ marginTop: 3 * s }}>Your financial rules</T>
      </div>
      <div style={{ opacity: markT, transform: `scale(${0.8 + 0.2 * markT})` }}><FinMark size={50 * s} bg={D.blue} fg={D.white} /></div>
    </div>
    {children}
  </div>
);

// ---------------------------------------------------------------- actions
export type ActionState = "proposed" | "checking" | "authorized" | "executing" | "completed" | "blocked" | "pending" | "declined";
const STATE: Record<ActionState, { label: string; fg: string; bg: string }> = {
  proposed: { label: "Proposed", fg: D.slate, bg: "rgba(255,255,255,0.08)" },
  checking: { label: "Checking your rules", fg: D.lav, bg: D.lavMist },
  authorized: { label: "Authorized", fg: D.white, bg: D.blue },
  executing: { label: "Executing (illustrative)", fg: D.blue, bg: D.blueMist },
  completed: { label: "Completed (illustrative)", fg: D.emerald, bg: D.emeraldMist },
  blocked: { label: "Blocked", fg: D.red, bg: D.redMist },
  pending: { label: "Pending your approval", fg: D.amber, bg: D.amberMist },
  declined: { label: "Declined", fg: D.slate, bg: "rgba(255,255,255,0.08)" },
};
export const StatePill: React.FC<{ st: ActionState; t: number; s: number }> = ({ st, t, s }) => {
  const c = STATE[st];
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 * s, height: 32 * s, padding: `0 ${13 * s}px`, borderRadius: 999, background: c.bg, color: c.fg, fontFamily: font.ui, fontSize: 16 * s, fontWeight: 700, whiteSpace: "nowrap", opacity: clamp01(t * 2), transform: `scale(${0.9 + 0.1 * t})`, transformOrigin: "0 50%" }}>
      {st === "authorized" ? <Icon name="check" size={16 * s} color={D.white} stroke={2.6} /> : null}
      {st === "completed" ? <CheckDisc size={18 * s} fill={1} draw={clamp01(t * 1.4)} color={D.emerald} outline="transparent" /> : null}
      {st === "blocked" || st === "declined" ? <Icon name="x" size={15 * s} color={c.fg} stroke={2.6} /> : null}
      {st === "pending" ? <span style={{ width: 8 * s, height: 8 * s, borderRadius: "50%", background: D.amber }} /> : null}
      {c.label}
    </div>
  );
};

export const ProposedActionCard: React.FC<{ b: Box; s: number; t: number; title: string; amount: string; detail: string; icon: IconName; st: ActionState; stT: number; ring?: { color: string; t: number }; opacity?: number }> = ({ b, s, t, title, amount, detail, icon, st, stT, ring, opacity = 1 }) => (
  <div style={{ ...surf(b, s, 22), padding: `${16 * s}px ${20 * s}px`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 40 * s}px)`, boxShadow: `${D.shadow}${ring && ring.t > 0 ? `, 0 0 0 ${2 * ring.t}px ${ring.color}` : ""}` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
      <IconChip name={icon} size={42 * s} bg="rgba(255,255,255,0.08)" fg={D.white} radius={12 * s} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <T s={s} size={14} w={700} c={D.slate} style={{ letterSpacing: "0.1em", textTransform: "uppercase" }}>Proposed action</T>
        <T s={s} size={20} w={650} style={{ marginTop: 2 * s }}>{title}</T>
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10 * s }}>
      <div>
        <div style={{ fontFamily: font.display, fontSize: 36 * s, fontWeight: 600, color: D.white, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{amount}</div>
        <T s={s} size={15} w={500} c={D.slate} style={{ marginTop: 5 * s }}>{detail}</T>
      </div>
      <StatePill st={st} t={stT} s={s} />
    </div>
  </div>
);

/** The thing a payment would reach. It lights only if an authorized execution actually arrives. */
export const RecipientNode: React.FC<{ b: Box; s: number; t: number; lit: number; label: string; sub: string; opacity?: number }> = ({ b, s, t, lit, label, sub, opacity = 1 }) => (
  <div style={{ ...surf(b, s, 20), padding: `${14 * s}px ${16 * s}px`, display: "flex", alignItems: "center", gap: 12 * s, opacity: clamp01(t * 1.5) * opacity, boxShadow: `${D.shadow}${lit > 0 ? `, 0 0 0 ${2 * lit}px rgba(79,195,161,${0.7 * lit})` : ""}` }}>
    <IconChip name="cart" size={38 * s} bg={lit > 0.5 ? D.emeraldMist : "rgba(255,255,255,0.08)"} fg={lit > 0.5 ? D.emerald : D.slate} radius={11 * s} />
    <div style={{ minWidth: 0 }}>
      <T s={s} size={17} w={650}>{label}</T>
      <T s={s} size={14} w={500} c={D.slate} style={{ marginTop: 2 * s }}>{sub}</T>
    </div>
  </div>
);

/** Horizontal ceiling: fill to `value`, boundary at `limit`. The part beyond the limit is red. */
export const SpendingLimit: React.FC<{ w: number; s: number; value: Cents; limit: Cents; max: Cents; t: number }> = ({ w, s, value, limit, max, t }) => {
  const v = value * clamp01(t);
  const lx = (limit / max) * w, vx = (v / max) * w;
  const over = v > limit;
  return (
    <div style={{ position: "relative", width: w, height: 70 * s }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 30 * s, height: 12 * s, borderRadius: 999, background: "rgba(255,255,255,0.08)" }} />
      <div style={{ position: "absolute", left: 0, top: 30 * s, width: Math.min(vx, lx), height: 12 * s, borderRadius: 999, background: over ? D.lav : D.emerald }} />
      {over ? <div style={{ position: "absolute", left: lx, top: 30 * s, width: vx - lx, height: 12 * s, borderRadius: "0 999px 999px 0", background: `repeating-linear-gradient(135deg, ${D.red} 0 ${6 * s}px, rgba(224,112,127,0.55) ${6 * s}px ${12 * s}px)` }} /> : null}
      <div style={{ position: "absolute", left: lx - 1.5 * s, top: 18 * s, width: 3 * s, height: 36 * s, borderRadius: 2, background: D.white }} />
      <div style={{ position: "absolute", left: lx, top: 0, transform: "translateX(-50%)" }}><T s={s} size={14} w={700} c={D.white}>Your limit $150.00</T></div>
      <div style={{ position: "absolute", left: Math.max(0, vx - 1), top: 50 * s, transform: "translateX(-50%)" }}>
        <span style={{ fontFamily: font.ui, fontSize: 14 * s, fontWeight: 700, color: over ? D.red : D.emerald, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{`$${(v / 100).toFixed(2)}`}</span>
      </div>
    </div>
  );
};

export type Check = { label: string; detail: string; at: number; pass: boolean };
/** Sequential checks: each row resolves at its own frame, pass (emerald ✓) or fail (red ✕). */
export const PolicyEvaluation: React.FC<{ b: Box; s: number; t: number; frame: number; checks: Check[]; bar?: React.ReactNode; opacity?: number }> = ({ b, s, t, frame, checks, bar, opacity = 1 }) => (
  <div style={{ ...surf(b, s, 24), padding: `${16 * s}px ${22 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 26 * s}px)` }}>
    <T s={s} size={14} w={700} c={D.slate} style={{ letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 * s }}>Policy evaluation</T>
    {bar}
    {checks.map((c, i) => {
      const k = clamp01((frame - c.at) / 8);
      const appear = clamp01((frame - c.at + 10) / 8);
      return (
        <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 12 * s, height: 50 * s, borderTop: i ? `1px solid ${D.hair}` : "none", opacity: 0.25 + 0.75 * appear }}>
          {k > 0 ? <CheckDisc size={26 * s} fill={k} draw={k} color={c.pass ? D.emerald : D.red} kind={c.pass ? "check" : "x"} outline="rgba(255,255,255,0.25)" /> : <div style={{ width: 26 * s, height: 26 * s, borderRadius: "50%", border: `2px solid rgba(255,255,255,0.2)`, boxSizing: "border-box" }} />}
          <T s={s} size={18} w={650} c={k > 0 && !c.pass ? D.red : D.white} style={{ flex: 1 }}>{c.label}</T>
          <T s={s} size={16} w={600} c={k > 0 ? (c.pass ? D.emerald : D.red) : D.slate} style={{ fontVariantNumeric: "tabular-nums", opacity: k > 0 ? 1 : 0.6 }}>{c.detail}</T>
        </div>
      );
    })}
  </div>
);

export const IllustrativeExecutionReceipt: React.FC<{ b: Box; s: number; t: number; opacity?: number }> = ({ b, s, t, opacity = 1 }) => (
  <div style={{ ...surf(b, s, 22), padding: `${16 * s}px ${22 * s}px`, display: "flex", alignItems: "center", gap: 16 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 20 * s}px)` }}>
    <CheckDisc size={44 * s} fill={clamp01(t * 1.5)} draw={clamp01(t * 1.6 - 0.4)} color={D.emerald} outline="transparent" />
    <div style={{ flex: 1, minWidth: 0 }}>
      <T s={s} size={14} w={700} c={D.emerald} style={{ letterSpacing: "0.1em", textTransform: "uppercase" }}>Illustrative execution record</T>
      <T s={s} size={20} w={650} style={{ marginTop: 3 * s }}>Grocery purchase · completed</T>
      <T s={s} size={15} w={500} c={D.slate} style={{ marginTop: 3 * s }}>Authorized first, then executed · concept only</T>
    </div>
    <AnimatedCurrency cents={12460} size={30 * s} color={D.white} />
  </div>
);

export const BlockedActionIndicator: React.FC<{ b: Box; s: number; t: number; opacity?: number }> = ({ b, s, t, opacity = 1 }) => (
  <div style={{ ...surf(b, s, 22), border: `1px solid rgba(224,112,127,${0.55 * t})`, padding: `${16 * s}px ${22 * s}px`, display: "flex", alignItems: "center", gap: 16 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 20 * s}px)` }}>
    <CheckDisc size={44 * s} fill={clamp01(t * 1.5)} draw={clamp01(t * 1.6 - 0.4)} color={D.red} kind="x" outline="transparent" />
    <div>
      <T s={s} size={21} w={700} c={D.white}>Blocked — exceeds your authorized limit.</T>
      <T s={s} size={17} w={600} c={D.slate} style={{ marginTop: 5 * s }}>No money moved.</T>
    </div>
  </div>
);

/** Approval request. `pick` highlights Decline (explicit, simulated); `done` collapses to the result. Approve is never selected. */
export const ApprovalRequest: React.FC<{ b: Box; s: number; t: number; pick: number; press: number; done: number; opacity?: number }> = ({ b, s, t, pick, press, done, opacity = 1 }) => {
  const btn = (label: string, sel: number) => (
    <div style={{ flex: 1, height: 60 * s, borderRadius: 16 * s, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 * s, fontFamily: font.ui, fontSize: 18 * s, fontWeight: 700, color: D.white, background: sel > 0 ? `rgba(255,255,255,${0.1 + 0.12 * sel})` : "rgba(255,255,255,0.06)", border: `1px solid ${sel > 0 ? `rgba(255,255,255,${0.3 + 0.6 * sel})` : D.border}`, boxShadow: sel > 0 ? `0 0 0 ${5 * s * sel}px rgba(255,255,255,0.10)` : "none", transform: sel > 0 ? `scale(${1 - 0.04 * press})` : undefined }}>
      {sel > 0.5 ? <Icon name="x" size={18 * s} color={D.white} stroke={2.6} /> : null}
      {label}
    </div>
  );
  return (
    <div style={{ ...surf(b, s, 24), border: `1px solid rgba(226,167,90,${0.5 * (1 - done)})`, overflow: "hidden", opacity: clamp01(t * 1.6) * opacity, transform: `scaleY(${0.6 + 0.4 * t})`, transformOrigin: "50% 0" }}>
      <div style={{ position: "absolute", inset: 0, padding: `${18 * s}px ${22 * s}px`, opacity: 1 - done }}>
        <T s={s} size={14} w={700} c={D.amber} style={{ letterSpacing: "0.12em", textTransform: "uppercase" }}>Rule: new subscriptions — ask first</T>
        <div style={{ fontFamily: font.display, fontSize: 30 * s, fontWeight: 600, color: D.white, letterSpacing: "-0.02em", margin: `${8 * s}px 0 ${10 * s}px` }}>Your approval is required.</div>
        {[["Proposed recurring cost", "$12.99/month", D.white], ["Status", "Not yet authorized", D.amber]].map(([l, v, c]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: `${7 * s}px 0`, borderTop: `1px solid ${D.hair}` }}>
            <T s={s} size={17} w={600} c={D.slate}>{l}</T>
            <T s={s} size={18} w={700} c={c} style={{ fontVariantNumeric: "tabular-nums" }}>{v}</T>
          </div>
        ))}
        <div style={{ display: "flex", gap: 12 * s, marginTop: 12 * s }}>
          {btn("Decline", pick)}
          {btn("Approve", 0)}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, padding: `${18 * s}px ${22 * s}px`, opacity: done, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 * s }}>
        <T s={s} size={15} w={700} c={D.slate} style={{ letterSpacing: "0.1em", textTransform: "uppercase" }}>Your decision · simulated</T>
        <div style={{ fontFamily: font.display, fontSize: 30 * s, fontWeight: 600, color: D.white, letterSpacing: "-0.02em" }}>Declined.</div>
        <T s={s} size={18} w={600} c={D.slate}>No subscription authorized.</T>
      </div>
    </div>
  );
};

export type AuditRow = { title: string; amount: string; outcome: string; color: string; kind: "check" | "x" };
export const AuditHistory: React.FC<{ b: Box; s: number; t: number; rows: AuditRow[]; rowT: number[]; rowH: number; opacity?: number }> = ({ b, s, t, rows, rowT, rowH, opacity = 1 }) => (
  <div style={{ ...surf(b, s, 24), opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 24 * s}px)` }}>
    <div style={{ height: 64 * s, display: "flex", alignItems: "center", padding: `0 ${22 * s}px`, borderBottom: `1px solid ${D.hair}` }}>
      <T s={s} size={14} w={700} c={D.slate} style={{ letterSpacing: "0.12em", textTransform: "uppercase" }}>Activity record · checked against your rules</T>
    </div>
    {rows.map((r, i) => (
      <div key={r.title + r.amount} style={{ height: rowH, display: "flex", alignItems: "center", gap: 14 * s, padding: `0 ${22 * s}px`, borderTop: i ? `1px solid ${D.hair}` : "none", opacity: clamp01(rowT[i] * 1.5), transform: `translateX(${(1 - rowT[i]) * 24 * s}px)` }}>
        <CheckDisc size={28 * s} fill={1} draw={rowT[i]} color={r.color} kind={r.kind} outline="transparent" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <T s={s} size={19} w={650}>{r.title}</T>
          <T s={s} size={16} w={600} c={r.color} style={{ marginTop: 3 * s }}>{r.outcome}</T>
        </div>
        <T s={s} size={20} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>{r.amount}</T>
      </div>
    ))}
  </div>
);

export const ProtectedBalanceCard: React.FC<{ b: Box; s: number; t: number; cents: Cents; opacity?: number }> = ({ b, s, t, cents, opacity = 1 }) => (
  <div style={{ ...surf(b, s, 22), padding: `${16 * s}px ${22 * s}px`, display: "flex", alignItems: "center", gap: 16 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 20 * s}px)` }}>
    <IconChip name="wallet" size={46 * s} bg={D.lavMist} fg={D.lav} radius={14 * s} />
    <div style={{ flex: 1 }}>
      <T s={s} size={19} w={650}>Protected reserve</T>
      <T s={s} size={15.5} w={600} c={D.emerald} style={{ marginTop: 3 * s }}>Unchanged · rule: protect $1,000</T>
    </div>
    <AnimatedCurrency cents={cents} size={34 * s} color={D.white} />
  </div>
);

export const RulesDisclosure: React.FC<{ W: number; y: number; s: number }> = ({ W, y, s }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 19 * s, fontWeight: 550, color: "rgba(255,255,255,0.66)", padding: "0 40px", boxSizing: "border-box", lineHeight: 1.35 }}>
    Product concept — in development. Rules, actions and outcomes are illustrative; these controls are not yet available.
  </div>
);
