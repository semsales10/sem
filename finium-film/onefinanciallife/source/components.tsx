import React from "react";
import { getLength, getPointAtLength } from "@remotion/paths";
import { font } from "../film/tokens";
import { clamp01, type Cents } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { AnimatedCurrency, K, SHADOW, SHADOW_LOW } from "../purpose/components";

export { AnimatedCurrency, K };
export { FiniumAllocationHub as FinancialHub, BrandEndCard, FlowParticle, ClipHeadline } from "../purpose/components";

export type Account = { key: string; label: string; icon: IconName; amt: Cents; liability: boolean; sub: string; cat: number };
export type Box = { x: number; y: number; w: number; h: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Animated dotted relationship: the rail draws by path length, dashes travel inside a mask of the drawn part. */
export const ConnectionPath: React.FC<{ id: string; d: string; draw: number; color: string; frame: number; width?: number; opacity?: number; reverse?: boolean }> = ({ id, d, draw, color, frame, width = 2.5, opacity = 1, reverse }) => {
  const len = getLength(d);
  const shown = len * clamp01(draw);
  if (shown <= 0.5) return null;
  return (
    <g opacity={opacity}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-500} y={-500} width={4000} height={4000}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={width * 4} strokeLinecap="round" strokeDasharray={`${shown} ${len + 10}`} />
        </mask>
      </defs>
      <path d={d} fill="none" stroke={color} strokeOpacity={0.2} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${shown} ${len + 10}`} />
      <g mask={`url(#${id})`}>
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="2 9" strokeDashoffset={(reverse ? 1 : -1) * frame * 1.2} />
      </g>
    </g>
  );
};

/** Isolated (independent blink, one rhythm per card) → connected (blue check). */
export const AccountStateIndicator: React.FC<{ s: number; frame: number; seed: number; connected: number; showText: boolean; warn?: boolean }> = ({ s, frame, seed, connected, showText, warn }) => {
  const period = 34 + seed * 11;
  const blink = 0.45 + 0.55 * (0.5 + 0.5 * Math.cos(((frame + seed * 13) / period) * Math.PI * 2));
  return (
    <div style={{ position: "relative", height: 26 * s, minWidth: 26 * s, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
      <div style={{ position: "absolute", right: 0, display: "flex", alignItems: "center", gap: 7 * s, opacity: 1 - connected, fontFamily: font.ui, fontSize: 14 * s, fontWeight: 600, color: K.slate, whiteSpace: "nowrap" }}>
        {showText ? (seed === 0 ? "Separate app" : warn ? "Due soon" : "Not linked") : null}
        <span style={{ width: 10 * s, height: 10 * s, borderRadius: "50%", background: warn ? "#D98A3D" : "#B7B1C2", opacity: blink, boxShadow: `0 0 0 ${4 * s * blink}px ${warn ? "rgba(217,138,61,0.15)" : "rgba(129,123,140,0.14)"}` }} />
      </div>
      <div style={{ position: "absolute", right: 0, display: "flex", alignItems: "center", gap: 7 * s, opacity: connected, transform: `scale(${0.8 + 0.2 * connected})`, transformOrigin: "100% 50%", fontFamily: font.ui, fontSize: 14 * s, fontWeight: 700, color: K.blue, whiteSpace: "nowrap" }}>
        {showText ? "Connected" : null}
        <CheckDisc size={22 * s} fill={connected} draw={clamp01(connected * 1.3 - 0.3)} color={K.blue} />
      </div>
    </div>
  );
};

const cardBase = (b: Box, r: number): React.CSSProperties => ({ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: r, background: K.white, border: `1px solid ${K.border}` });

/** Account card; `compact` (0..1) morphs it into the secondary row used once the summary exists. */
export const FinancialAccountCard: React.FC<{ a: Account; b: Box; s: number; frame: number; seed: number; connected: number; outline: number; bump: number; compact: number; info?: number; opacity?: number; rot?: number }> = ({ a, b, s, frame, seed, connected, outline, bump, compact, info = 1, opacity = 1, rot = 0 }) => {
  const accent = a.liability ? K.charcoal : a.cat === 1 ? K.lav : K.blue;
  const pad = lerp(18, 13, compact) * s;
  return (
    <div
      style={{
        ...cardBase(b, 22 * s),
        padding: `${pad}px ${18 * s}px`,
        boxShadow: `${SHADOW}${outline > 0 ? `, 0 0 0 ${2 * outline}px rgba(66,104,255,${0.55 * outline})` : ""}`,
        opacity,
        transform: `rotate(${rot}deg) scale(${1 + 0.03 * bump})`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {a.liability ? <div style={{ position: "absolute", left: 0, top: 18 * s, bottom: 18 * s, width: 4 * s, borderRadius: 4, background: K.charcoal, opacity: 0.85 }} /> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s, opacity: info }}>
        <IconChip name={a.icon} size={lerp(44, 38, compact) * s} bg={a.liability ? "#ECEAF0" : "#F1EEF6"} fg={K.charcoal} radius={13 * s} />
        <div style={{ flex: 1, minWidth: 0, fontFamily: font.ui, fontSize: 20 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>{a.label}</div>
        <AccountStateIndicator s={s} frame={frame} seed={seed} connected={connected} showText={compact < 0.5} warn={a.key === "cc"} />
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 * s, opacity: info }}>
        <AnimatedCurrency cents={a.amt} size={lerp(40, 30, compact) * s} color={K.charcoal} />
        {a.liability ? <span style={{ fontFamily: font.ui, fontSize: 14.5 * s, fontWeight: 700, color: K.charcoal, opacity: 0.6, whiteSpace: "nowrap" }}>Balance owed</span> : null}
      </div>
      <div style={{ height: lerp(20, 0, compact) * s, opacity: (1 - compact) * info, overflow: "hidden", fontFamily: font.ui, fontSize: 16.5 * s, fontWeight: 500, color: K.slate, whiteSpace: "nowrap" }}>{a.sub}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3 * s, background: accent, opacity: 0.0 + 0.9 * connected * (a.liability ? 0 : 1) }} />
    </div>
  );
};
/** Liability variant: same card system, charcoal rule and "Balance owed" tag. */
export const LiabilityCard: React.FC<React.ComponentProps<typeof FinancialAccountCard>> = (p) => <FinancialAccountCard {...p} />;

export const RelationshipLabel: React.FC<{ s: number; text: string }> = ({ s, text }) => (
  <span style={{ display: "inline-flex", alignItems: "center", padding: `${3 * s}px ${10 * s}px`, borderRadius: 999, background: "#ECE6F8", color: K.lavDeep, fontFamily: font.ui, fontSize: 13.5 * s, fontWeight: 700, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{text}</span>
);

/** Relationship card that unfolds (scaleY from its top) beneath its account. */
export const RelationshipCard: React.FC<{ b: Box; s: number; t: number; labels: string[]; title: string; detail: string; icon: IconName }> = ({ b, s, t, labels, title, detail, icon }) => (
  <div style={{ ...cardBase(b, 18 * s), background: "rgba(255,255,255,0.82)", border: "1px solid rgba(255,255,255,0.95)", boxShadow: SHADOW_LOW, padding: `${12 * s}px ${16 * s}px`, opacity: clamp01(t * 1.8), transform: `scaleY(${0.4 + 0.6 * t}) translateY(${(1 - t) * -12}px)`, transformOrigin: "50% 0", display: "flex", gap: 12 * s, alignItems: "center", overflow: "hidden" }}>
    <IconChip name={icon} size={36 * s} bg="#EFEAFA" fg={K.lavDeep} radius={11 * s} />
    <div style={{ minWidth: 0 }}>
      <div style={{ display: "flex", gap: 6 * s, marginBottom: 5 * s }}>{labels.map((l) => <RelationshipLabel key={l} s={s} text={l} />)}</div>
      <div style={{ fontFamily: font.ui, fontSize: 18 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>{title}</div>
      <div style={{ fontFamily: font.ui, fontSize: 15 * s, fontWeight: 500, color: K.slate, whiteSpace: "nowrap" }}>{detail}</div>
    </div>
  </div>
);

/** Category summary (cash / investments / debt). Value is the sum of account balances that have arrived. */
export const FinancialStateSummary: React.FC<{ b: Box; s: number; t: number; label: string; detail: string; icon: IconName; accent: string; tint: string; value: Cents; bump: number; opacity?: number; origin: { x: number; y: number } }> = ({ b, s, t, label, detail, icon, accent, tint, value, bump, opacity = 1, origin }) => {
  const ox = origin.x - (b.x + b.w / 2), oy = origin.y - (b.y + b.h / 2);
  return (
    <div style={{ ...cardBase(b, 24 * s), boxShadow: SHADOW, padding: `${20 * s}px ${20 * s}px ${16 * s}px`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: clamp01(t * 1.6) * opacity, transform: `translate(${ox * (1 - t)}px,${oy * (1 - t)}px) scale(${(0.3 + 0.7 * t) * (1 + 0.03 * bump)})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 5 * s, background: accent }} />
      <IconChip name={icon} size={44 * s} bg={tint} fg={accent} radius={13 * s} />
      <div>
        <div style={{ fontFamily: font.ui, fontSize: 19 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>{label}</div>
        <AnimatedCurrency cents={value} size={40 * s} color={value ? K.charcoal : "#B9B4C2"} style={{ display: "block", marginTop: 6 * s }} />
      </div>
      <div style={{ fontFamily: font.ui, fontSize: 14.5 * s, fontWeight: 550, color: K.slate, whiteSpace: "nowrap" }}>{detail}</div>
    </div>
  );
};

export const PermissionIndicator: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translateX(-50%) translateY(${(1 - t) * 14}px)`, opacity: t, display: "flex", alignItems: "center", gap: 10 * s, padding: `${10 * s}px ${20 * s}px`, borderRadius: 999, background: "rgba(255,255,255,0.9)", border: `1px solid ${K.border}`, boxShadow: SHADOW_LOW, fontFamily: font.ui, fontSize: 17 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>
    <Icon name="lock" size={20 * s} color={K.blue} stroke={2} />
    Connected with your permission
  </div>
);

export const ConceptDisclosure: React.FC<{ W: number; y: number; s: number; dark?: boolean }> = ({ W, y, s, dark }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 20 * s, fontWeight: 550, letterSpacing: "0.02em", color: dark ? "rgba(255,255,255,0.8)" : "rgba(41,36,54,0.62)" }}>
    Product concept — in development. Accounts and balances are illustrative.
  </div>
);

export const pointOn = (d: string, k: number) => getPointAtLength(d, getLength(d) * clamp01(k))!;
