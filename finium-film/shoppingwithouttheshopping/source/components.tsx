import React from "react";
import { font } from "../film/tokens";
import { clamp01, type Cents } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { AnimatedCurrency, K } from "../purpose/components";

export { BrandEndCard, ClipHeadline, FinancialFlowPath, FlowParticle, FiniumAllocationHub, curveH, curveV } from "../purpose/components";
export { AnimatedCurrency, K };

export const AMBER = "#C7791F", AMBER_MIST = "#FBF0E1", RED = "#C95B67", RED_MIST = "#FBE9EB";
export const GLASS = { bg: "linear-gradient(160deg, rgba(255,255,255,0.22), rgba(255,255,255,0.10))", border: "rgba(255,255,255,0.32)" };
export const SH = "0 40px 80px -40px rgba(14,22,80,0.55), 0 12px 28px -16px rgba(14,22,80,0.35)";
export type Box = { x: number; y: number; w: number; h: number };

const card = (b: Box, s: number, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 26 * s,
  background: K.white, border: "1px solid rgba(255,255,255,0.6)", boxShadow: SH, ...extra,
});
const glass = (b: Box, s: number, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 28 * s,
  background: GLASS.bg, border: `1px solid ${GLASS.border}`, boxShadow: "0 30px 70px -40px rgba(10,16,70,0.6)", ...extra,
});
export const Tx: React.FC<{ s: number; size: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, size, w = 600, c = K.charcoal, children, style }) => (
  <div style={{ fontFamily: font.ui, fontSize: size * s, fontWeight: w, color: c, whiteSpace: "nowrap", lineHeight: 1.2, ...style }}>{children}</div>
);
const Cap: React.FC<{ s: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, c = K.slate, children, style }) => (
  <Tx s={s} size={14.5} w={700} c={c} style={{ letterSpacing: "0.1em", textTransform: "uppercase", ...style }}>{children}</Tx>
);
export const usd = (c: Cents) => `$${(c / 100).toFixed(2)}`;
export const Pill: React.FC<{ s: number; t?: number; c: string; bg: string; icon?: IconName; children: React.ReactNode }> = ({ s, t = 1, c, bg, icon, children }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 * s, height: 32 * s, padding: `0 ${13 * s}px`, borderRadius: 999, background: bg, color: c, fontFamily: font.ui, fontSize: 15.5 * s, fontWeight: 700, whiteSpace: "nowrap", opacity: clamp01(t * 2), transform: `scale(${0.9 + 0.1 * clamp01(t)})`, transformOrigin: "0 50%", fontVariantNumeric: "tabular-nums" }}>
    {icon ? <Icon name={icon} size={16 * s} color={c} stroke={2.4} /> : null}
    {children}
  </span>
);
const Check: React.FC<{ s: number; t: number; ok: boolean | "pending"; size?: number }> = ({ s, t, ok, size = 24 }) =>
  ok === "pending" ? (
    <div style={{ width: size * s, height: size * s, borderRadius: "50%", border: `2px solid ${AMBER}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp01(t * 2) }}>
      <span style={{ width: 8 * s, height: 8 * s, borderRadius: "50%", background: AMBER }} />
    </div>
  ) : t > 0 ? (
    <CheckDisc size={size * s} fill={t} draw={t} color={ok ? K.emerald : RED} kind={ok ? "check" : "x"} outline="rgba(41,36,54,0.18)" />
  ) : (
    <div style={{ width: size * s, height: size * s, borderRadius: "50%", border: "2px solid rgba(41,36,54,0.15)", boxSizing: "border-box" }} />
  );

// ---------------------------------------------------------------- task
export const UserPreferenceChip: React.FC<{ s: number; t: number; icon: IconName; label: string; dark?: boolean }> = ({ s, t, icon, label, dark }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 9 * s, height: 44 * s, padding: `0 ${16 * s}px 0 ${10 * s}px`, borderRadius: 999, background: dark ? K.porcelain : "rgba(255,255,255,0.18)", border: `1px solid ${dark ? K.border : "rgba(255,255,255,0.35)"}`, opacity: clamp01(t * 1.8), transform: `translateY(${(1 - t) * 16 * s}px)`, whiteSpace: "nowrap" }}>
    <Icon name={icon} size={20 * s} color={dark ? K.lavDeep : K.white} stroke={2.2} />
    <Tx s={s} size={17} w={650} c={dark ? K.charcoal : K.white}>{label}</Tx>
  </div>
);

/** Translucent task card. `m` morphs it from the full instruction (0) to the compact task header (1). */
export const DelegatedTaskCard: React.FC<{ b: Box; s: number; t: number; m: number; textT: number; chipT: [number, number]; size: number; compactSize: number; status: string; statusT: number }> = ({ b, s, t, m, textT, chipT, size, compactSize, status, statusT }) => {
  const words = "Find our weekly groceries. Keep it under $150.".split(" ");
  return (
    <div style={{ ...glass(b, s), padding: `${lerp(26, 16, m) * s}px ${26 * s}px`, opacity: clamp01(t * 1.6), transform: `translateY(${(1 - t) * 60 * s}px) scaleX(${0.7 + 0.3 * t})`, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
          <Icon name="sparkle" size={20 * s} color={K.white} stroke={2.2} />
          <Cap s={s} c="rgba(255,255,255,0.85)">Delegated task</Cap>
        </div>
        <div style={{ opacity: statusT }}><Pill s={s} c={K.blue} bg={K.white}>{status}</Pill></div>
      </div>
      <div style={{ marginTop: lerp(18, 8, m) * s, fontFamily: font.display, fontSize: lerp(size, compactSize, m), fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.08, color: K.white, display: "flex", flexWrap: m > 0.5 ? "nowrap" : "wrap", columnGap: "0.25em", whiteSpace: "nowrap" }}>
        {words.map((w, i) => {
          const k = clamp01(textT * words.length * 0.6 - i * 0.6 + 0.6);
          return <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.08em" }}><span style={{ display: "inline-block", transform: `translateY(${(1 - k) * 105}%)` }}>{w}</span></span>;
        })}
      </div>
      <div style={{ display: "flex", gap: 12 * s, marginTop: 20 * s, opacity: 1 - m, height: (1 - m) * 46 * s }}>
        <UserPreferenceChip s={s} t={chipT[0]} icon="cart" label="Groceries only" />
        <UserPreferenceChip s={s} t={chipT[1]} icon="clock" label="Ask before placing the order" />
      </div>
    </div>
  );
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const ProductItemRow: React.FC<{ s: number; t: number; name: string; qty: string; first?: boolean }> = ({ s, t, name, qty, first }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 * s, height: 52 * s, borderTop: first ? "none" : `1px solid ${K.border}`, opacity: clamp01(t * 1.8), transform: `translateX(${(1 - t) * -20 * s}px)` }}>
    <span style={{ width: 9 * s, height: 9 * s, borderRadius: "50%", background: K.lav }} />
    <Tx s={s} size={19} w={600} style={{ flex: 1 }}>{name}</Tx>
    <Tx s={s} size={16} w={550} c={K.slate}>{qty}</Tx>
  </div>
);
export const ShoppingBasket: React.FC<{ b: Box; s: number; t: number; rowT: number[]; items: { name: string; qty: string }[]; opacity?: number; style?: React.CSSProperties }> = ({ b, s, t, rowT, items, opacity = 1, style }) => (
  <div style={{ ...card(b, s), padding: `${18 * s}px ${22 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 30 * s}px)`, ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 * s, marginBottom: 8 * s }}>
      <IconChip name="cart" size={38 * s} bg={K.lavSoft} fg={K.lavDeep} radius={11 * s} />
      <div><Cap s={s}>Shopping basket</Cap><Tx s={s} size={19} w={650} style={{ marginTop: 2 * s }}>Weekly groceries</Tx></div>
    </div>
    {items.map((it, i) => <ProductItemRow key={it.name} s={s} t={rowT[i]} name={it.name} qty={it.qty} first={i === 0} />)}
  </div>
);
export const RequirementsPanel: React.FC<{ b: Box; s: number; t: number; rows: { label: string; value: string }[]; rowT: number[]; opacity?: number; style?: React.CSSProperties }> = ({ b, s, t, rows, rowT, opacity = 1, style }) => (
  <div style={{ ...card(b, s), padding: `${18 * s}px ${22 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${(1 - t) * 40 * s}px)`, ...style }}>
    <Cap s={s} style={{ marginBottom: 10 * s }}>Requirements identified</Cap>
    {rows.map((r, i) => (
      <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 12 * s, padding: `${9 * s}px 0`, borderTop: i ? `1px solid ${K.border}` : "none", opacity: 0.3 + 0.7 * clamp01(rowT[i] * 2) }}>
        <Check s={s} t={rowT[i]} ok size={24} />
        <div style={{ minWidth: 0 }}>
          <Tx s={s} size={17} w={650}>{r.label}</Tx>
          <Tx s={s} size={15.5} w={600} c={i === rows.length - 1 ? K.blue : K.slate} style={{ marginTop: 2 * s }}>{r.value}</Tx>
        </div>
      </div>
    ))}
  </div>
);

export const SearchProgress: React.FC<{ b: Box; s: number; t: number; p: number; opacity?: number }> = ({ b, s, t, p, opacity = 1 }) => (
  <div style={{ ...glass(b, s, { borderRadius: 999 }), display: "flex", alignItems: "center", gap: 14 * s, padding: `0 ${22 * s}px`, opacity: clamp01(t * 1.6) * opacity }}>
    <Tx s={s} size={16.5} w={650} c={K.white}>{p < 1 ? "Comparing 3 merchants · same basket" : "3 proposals ready · same basket"}</Tx>
    <div style={{ flex: 1, height: 6 * s, borderRadius: 999, background: "rgba(255,255,255,0.22)" }}>
      <div style={{ width: `${clamp01(p) * 100}%`, height: "100%", borderRadius: 999, background: K.white }} />
    </div>
  </div>
);

// ---------------------------------------------------------------- merchants
export const TotalPriceBreakdown: React.FC<{ s: number; items: Cents; tax: Cents; delivery: Cents; c?: string }> = ({ s, items, tax, delivery, c = K.slate }) => (
  <Tx s={s} size={15} w={550} c={c} style={{ fontVariantNumeric: "tabular-nums" }}>{`Items ${usd(items)} · Tax ${usd(tax)} · Delivery ${usd(delivery)}`}</Tx>
);
export type MStatus = { label: string; c: string; bg: string; icon?: IconName; t: number }[];
export const MerchantComparisonCard: React.FC<{ b: Box; s: number; t: number; wide: boolean; name: string; totalC: Cents; countT: number; items: Cents; tax: Cents; delivery: Cents; rows: { label: string; ok: boolean; t: number }[]; status: MStatus; excluded: number; selected: number; opacity?: number; tx?: number; ty?: number; scale?: number; origin?: string }> = ({ b, s, t, wide, name, totalC, countT, items, tax, delivery, rows, status, excluded, selected, opacity = 1, tx = 0, ty = 0, scale = 1, origin = "50% 50%" }) => {
  const shown = Math.round(totalC * (0.9 + 0.1 * clamp01(countT)));
  const amount = <AnimatedCurrency cents={shown} size={(wide ? 44 : 40) * s} color={excluded > 0.5 ? RED : K.charcoal} />;
  const rowEls = rows.map((r) => (
    <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8 * s, ...(wide ? {} : { height: 40 * s, borderTop: `1px solid ${K.border}` }) }}>
      <Check s={s} t={r.t} ok={r.ok} size={22} />
      <Tx s={s} size={16} w={600} c={r.t > 0 && !r.ok ? RED : K.charcoal}>{r.label}</Tx>
    </div>
  ));
  const pills = <div style={{ display: "flex", gap: 8 * s, flexWrap: "wrap" }}>{status.map((p) => <Pill key={p.label} s={s} t={p.t} c={p.c} bg={p.bg} icon={p.icon}>{p.label}</Pill>)}</div>;
  return (
    <div style={{ ...card(b, s), padding: `${18 * s}px ${22 * s}px`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: clamp01(t * 1.6) * opacity * (1 - 0.45 * excluded), transform: `translate(${tx}px,${ty}px) scale(${(0.6 + 0.4 * t) * scale * (1 - 0.04 * excluded)})`, transformOrigin: origin, filter: excluded > 0 ? `saturate(${1 - 0.6 * excluded})` : undefined, boxShadow: `${SH}${selected > 0 ? `, 0 0 0 ${4 * selected * s}px rgba(255,255,255,0.9), 0 0 0 ${8 * selected * s}px rgba(66,104,255,0.35)` : ""}${excluded > 0 ? `, inset 0 0 0 ${2 * excluded}px ${RED}` : ""}` }}>
      {wide ? (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
              <IconChip name="cart" size={42 * s} bg={K.lavSoft} fg={K.lavDeep} radius={12 * s} />
              <div>
                <Tx s={s} size={21} w={700}>{name}</Tx>
                <TotalPriceBreakdown s={s} items={items} tax={tax} delivery={delivery} />
              </div>
            </div>
            {amount}
          </div>
          <div style={{ display: "flex", gap: 22 * s }}>{rowEls}</div>
          {pills}
        </>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
            <IconChip name="cart" size={38 * s} bg={K.lavSoft} fg={K.lavDeep} radius={11 * s} />
            <Tx s={s} size={20} w={700}>{name}</Tx>
          </div>
          <div>
            {amount}
            <div style={{ marginTop: 4 * s }}><Tx s={s} size={14} w={550} c={K.slate}>Same basket · tax & delivery incl.</Tx></div>
          </div>
          <div>{rowEls}</div>
          {pills}
        </>
      )}
    </div>
  );
};

/** The authorized ceiling as a price scale; each merchant total is a marker. Eligible markers are linked. */
export const SpendingAuthority: React.FC<{ b: Box; s: number; t: number; limit: Cents; min: Cents; max: Cents; marks: { label: string; c: Cents; t: number; ok: boolean; sel: number }[]; linkT: number; opacity?: number }> = ({ b, s, t, limit, min, max, marks, linkT, opacity = 1 }) => {
  const w = b.w - 48 * s;
  const x = (c: Cents) => ((c - min) / (max - min)) * w;
  const okMarks = marks.filter((m) => m.ok);
  const lx0 = Math.min(...okMarks.map((m) => x(m.c))), lx1 = Math.max(...okMarks.map((m) => x(m.c)));
  return (
    <div style={{ ...glass(b, s, { borderRadius: 22 * s }), padding: `${14 * s}px ${24 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * -20 * s}px)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Tx s={s} size={17} w={700} c={K.white}>Maximum order — {usd(limit)}</Tx>
        <Tx s={s} size={15} w={600} c="rgba(255,255,255,0.75)">Your spending authority</Tx>
      </div>
      <div style={{ position: "relative", height: 60 * s, marginTop: 10 * s }}>
        <div style={{ position: "absolute", left: 0, width: x(limit), top: 26 * s, height: 8 * s, borderRadius: 999, background: "rgba(255,255,255,0.55)" }} />
        <div style={{ position: "absolute", left: x(limit), right: 0, top: 26 * s, height: 8 * s, borderRadius: 999, background: `repeating-linear-gradient(135deg, rgba(201,91,103,0.9) 0 ${5 * s}px, rgba(255,255,255,0.25) ${5 * s}px ${10 * s}px)` }} />
        <div style={{ position: "absolute", left: x(limit) - 1.5 * s, top: 12 * s, width: 3 * s, height: 36 * s, borderRadius: 2, background: K.white }} />
        {okMarks.length > 1 ? <div style={{ position: "absolute", left: lx0, width: (lx1 - lx0) * clamp01(linkT), top: 18 * s, height: 3 * s, background: "#BFF0E0", borderRadius: 2 }} /> : null}
        {marks.map((m) => (
          <div key={m.label} style={{ position: "absolute", left: x(m.c), top: 30 * s, opacity: clamp01(m.t * 2), transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * m.t + 0.25 * m.sel})` }}>
            <div style={{ width: 18 * s, height: 18 * s, borderRadius: "50%", background: m.ok ? K.white : RED, border: `3px solid ${m.ok ? K.emerald : K.white}`, boxSizing: "border-box" }} />
          </div>
        ))}
        {marks.map((m) => (
          <div key={m.label + "l"} style={{ position: "absolute", left: x(m.c), top: 44 * s, transform: "translateX(-50%)", opacity: clamp01(m.t * 2) }}>
            <Tx s={s} size={13.5} w={700} c={m.ok ? K.white : "#FFD3D8"}>{m.label}</Tx>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- financial context
export const FinancialAllocationCard: React.FC<{ b: Box; s: number; t: number; current: Cents; full: Cents; order: Cents; projected: Cents; projT: number; confirmedT: number; opacity?: number }> = ({ b, s, t, current, full, order, projected, projT, confirmedT, opacity = 1 }) => {
  const w = b.w - 48 * s;
  const curW = (current / full) * w, projW = (projected / full) * w;
  return (
    <div style={{ ...card(b, s), padding: `${18 * s}px ${24 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 30 * s}px)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <Cap s={s} c={K.lavDeep}>Your Funds</Cap>
          <Tx s={s} size={19} w={650} style={{ marginTop: 3 * s }}>Grocery allocation</Tx>
        </div>
        <div style={{ textAlign: "right" }}>
          <AnimatedCurrency cents={current} size={40 * s} color={K.charcoal} />
          <Tx s={s} size={14.5} w={600} c={confirmedT > 0.5 ? K.emerald : K.slate} style={{ marginTop: 2 * s }}>{confirmedT > 0.5 ? "Updated after confirmed order" : "Current · unchanged"}</Tx>
        </div>
      </div>
      <div style={{ position: "relative", height: 22 * s, marginTop: 16 * s, borderRadius: 8 * s, background: K.track }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: curW, borderRadius: 8 * s, background: K.lav }} />
        {projT > 0 && confirmedT < 1 ? <div style={{ position: "absolute", left: projW + (curW - projW) * (1 - clamp01(projT)), top: 0, height: "100%", width: Math.max(0, (curW - projW) * clamp01(projT)), boxSizing: "border-box", borderRadius: 8 * s, border: `2px dashed ${AMBER}`, background: `repeating-linear-gradient(135deg, ${AMBER_MIST} 0 ${6 * s}px, rgba(199,121,31,0.25) ${6 * s}px ${12 * s}px)`, opacity: 1 - confirmedT }} /> : null}
        {projT > 0 ? <div style={{ position: "absolute", left: projW - 1.5 * s, top: -6 * s, width: 3 * s, height: 34 * s, borderRadius: 2, background: K.charcoal, opacity: clamp01(projT * 2) * (1 - confirmedT) }} /> : null}
      </div>
      <div style={{ display: "flex", gap: 12 * s, marginTop: 14 * s, opacity: clamp01(projT * 2) }}>
        {(confirmedT > 0.5 ? [["Confirmed order", `−${usd(order)}`, K.charcoal], ["Remaining allocation", usd(projected), K.emerald]] : [["Proposed order", `−${usd(order)}`, AMBER], ["Remaining after purchase · projected", usd(projected), K.charcoal]]).map(([l, v, c]) => (
          <div key={l} style={{ flex: 1, padding: `${8 * s}px ${12 * s}px`, borderRadius: 12 * s, background: "rgba(41,36,54,0.04)", border: l.endsWith("projected") ? `1.5px dashed rgba(41,36,54,0.18)` : "none" }}>
            <Tx s={s} size={14.5} w={600} c={K.slate}>{l}</Tx>
            <Tx s={s} size={21} w={700} c={c} style={{ marginTop: 3 * s, fontVariantNumeric: "tabular-nums" }}>{v}</Tx>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PolicyEvaluation: React.FC<{ b: Box; s: number; t: number; frame: number; rows: { label: string; at: number; state: "ok" | "pending"; okLabel?: string }[]; approvedT: number; opacity?: number }> = ({ b, s, t, frame, rows, approvedT, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${24 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 24 * s}px)` }}>
    <Cap s={s} style={{ marginBottom: 6 * s }}>Authorization check</Cap>
    {rows.map((r, i) => {
      const k = clamp01((frame - r.at) / 8);
      const pend = r.state === "pending" && approvedT < 0.5;
      return (
        <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 12 * s, height: 46 * s, borderTop: i ? `1px solid ${K.border}` : "none", opacity: 0.3 + 0.7 * clamp01((frame - r.at + 8) / 8) }}>
          {pend ? <Check s={s} t={k} ok="pending" /> : <Check s={s} t={r.state === "pending" ? approvedT : k} ok />}
          <Tx s={s} size={17} w={650} style={{ flex: 1 }}>{r.label}</Tx>
          {r.state === "pending" ? <Pill s={s} t={k} c={pend ? AMBER : K.emerald} bg={pend ? AMBER_MIST : K.emeraldMist}>{pend ? "Pending" : "Approved by you"}</Pill> : null}
        </div>
      );
    })}
  </div>
);

export const ApprovalRequest: React.FC<{ b: Box; s: number; t: number; pick: number; press: number; order: Cents; remaining: Cents; merchant: string; opacity?: number }> = ({ b, s, t, pick, press, order, remaining, merchant, opacity = 1 }) => {
  const btn = (label: string, primary: boolean) => (
    <div style={{ flex: 1, height: 58 * s, borderRadius: 16 * s, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 * s, fontFamily: font.ui, fontSize: 19 * s, fontWeight: 700, color: primary ? K.white : K.charcoal, background: primary ? K.blue : K.white, border: primary ? "none" : `1.5px solid rgba(41,36,54,0.16)`, boxShadow: primary && pick > 0 ? `0 0 0 ${6 * s * pick}px rgba(66,104,255,0.22)` : "none", transform: `scale(${1 - 0.04 * (primary ? press : 0)})`, whiteSpace: "nowrap" }}>
      {primary && pick > 0.5 ? <Icon name="check" size={18 * s} color={K.white} stroke={2.6} /> : null}
      {label}
    </div>
  );
  return (
    <div style={{ ...card(b, s), padding: `${18 * s}px ${24 * s}px`, display: "flex", flexDirection: "column", opacity: clamp01(t * 1.6) * opacity, transform: `scaleY(${0.55 + 0.45 * t})`, transformOrigin: "50% 0", border: `1.5px solid rgba(199,121,31,${0.5 * (1 - pick)})` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Cap s={s} c={AMBER}>Final approval required</Cap>
        <Pill s={s} c={pick > 0.5 ? K.emerald : AMBER} bg={pick > 0.5 ? K.emeraldMist : AMBER_MIST} icon={pick > 0.5 ? "check" : "clock"}>{pick > 0.5 ? "Approved" : "No order placed"}</Pill>
      </div>
      <div style={{ fontFamily: font.display, fontSize: 32 * s, fontWeight: 600, color: K.charcoal, letterSpacing: "-0.02em", margin: `${8 * s}px 0 ${8 * s}px` }}>Ready to place your order</div>
      {[["Merchant", merchant], ["Order total", usd(order)], ["Remaining grocery allocation after purchase", usd(remaining)]].map(([l, v]) => (
        <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: `${5 * s}px 0`, borderTop: `1px solid ${K.border}`, gap: 10 * s }}>
          <Tx s={s} size={16} w={600} c={K.slate} style={{ whiteSpace: "normal" }}>{l}</Tx>
          <Tx s={s} size={18} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>{v}</Tx>
        </div>
      ))}
      <div style={{ display: "flex", gap: 12 * s, marginTop: "auto" }}>
        {btn("Not now", false)}
        {btn("Approve order", true)}
      </div>
    </div>
  );
};

export const ExecutionConfirmation: React.FC<{ b: Box; s: number; t: number; stage: "executing" | "confirmed"; order: Cents; opacity?: number }> = ({ b, s, t, stage, order, opacity = 1 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${24 * s}px`, display: "flex", alignItems: "center", gap: 16 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 16 * s}px)` }}>
    {stage === "confirmed" ? <CheckDisc size={48 * s} fill={1} draw={1} color={K.emerald} outline="transparent" /> : <div style={{ width: 48 * s, height: 48 * s, borderRadius: "50%", border: `4px solid ${K.blueMist}`, borderTopColor: K.blue, boxSizing: "border-box", transform: `rotate(${t * 720}deg)` }} />}
    <div style={{ flex: 1, minWidth: 0 }}>
      <Cap s={s} c={stage === "confirmed" ? K.emerald : K.blue}>{stage === "confirmed" ? "Merchant B · illustrative" : "Approved · placing order"}</Cap>
      <Tx s={s} size={24} w={700} style={{ marginTop: 4 * s }}>{stage === "confirmed" ? "Order confirmed" : "Placing order…"}</Tx>
    </div>
    <div style={{ textAlign: "right" }}>
      <Tx s={s} size={14.5} w={600} c={K.slate}>Total</Tx>
      <AnimatedCurrency cents={order} size={30 * s} color={K.charcoal} />
    </div>
  </div>
);

export const ActivitySummary: React.FC<{ b: Box; s: number; t: number; rowT: number[]; opacity?: number; ty?: number }> = ({ b, s, t, rowT, opacity = 1, ty = 0 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${24 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${ty + (1 - t) * 30 * s}px)` }}>
    <Cap s={s} style={{ marginBottom: 4 * s }}>Task activity</Cap>
    {["Compared eligible merchants", "Checked spending boundaries", "Received your approval", "Order confirmed"].map((l, i) => (
      <div key={l} style={{ display: "flex", alignItems: "center", gap: 12 * s, height: 50 * s, borderTop: i ? `1px solid ${K.border}` : "none", opacity: clamp01(rowT[i] * 1.8), transform: `translateX(${(1 - rowT[i]) * 20 * s}px)` }}>
        <CheckDisc size={26 * s} fill={1} draw={rowT[i]} color={i === 2 ? K.blue : K.emerald} outline="transparent" />
        <Tx s={s} size={18.5} w={650}>{l}</Tx>
      </div>
    ))}
  </div>
);
export const TransactionReceipt: React.FC<{ b: Box; s: number; t: number; order: Cents; remaining: Cents; opacity?: number; ty?: number }> = ({ b, s, t, order, remaining, opacity = 1, ty = 0 }) => (
  <div style={{ ...card(b, s), padding: `${16 * s}px ${24 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${ty + (1 - t) * 30 * s}px)` }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
        <IconChip name="receipt" size={42 * s} bg={K.emeraldMist} fg={K.emerald} radius={12 * s} />
        <Tx s={s} size={19} w={700}>Merchant B</Tx>
      </div>
      <AnimatedCurrency cents={order} size={30 * s} color={K.charcoal} />
    </div>
    <Tx s={s} size={14.5} w={550} c={K.slate} style={{ marginTop: 6 * s }}>Weekly groceries · Receipt GRC-0612 · illustrative</Tx>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 * s, paddingTop: 10 * s, borderTop: `1px solid ${K.border}` }}>
      <Tx s={s} size={16} w={600} c={K.slate}>Grocery allocation remaining</Tx>
      <Tx s={s} size={18} w={700} c={K.emerald} style={{ fontVariantNumeric: "tabular-nums" }}>{usd(remaining)}</Tx>
    </div>
  </div>
);

export const ConceptDisclosure: React.FC<{ W: number; y: number; s: number }> = ({ W, y, s }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 19 * s, fontWeight: 550, lineHeight: 1.35, color: "rgba(255,255,255,0.8)", padding: "0 40px", boxSizing: "border-box" }}>
    Product concept — in development. Merchant names, baskets, prices and purchase outcomes are fictional.
  </div>
);
