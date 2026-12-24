import React from "react";
import { getLength, getPointAtLength } from "@remotion/paths";
import { Easing, interpolate, spring } from "remotion";
import { C, font, tnum } from "../film/tokens";
import { clamp01, money, type Cents } from "../film/motion";
import { FinMark, Wordmark } from "../film/components/brand";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";

/** Brand palette for this film (brief) + the master film's electric blue. */
export const K = {
  porcelain: "#F8F7FB",
  lavSoft: "#E9E3F6",
  lav: "#9179CB",
  lavDeep: "#6F58AE",
  blue: C.blue,
  blueMist: C.blueMist,
  charcoal: "#292436",
  slate: "#817B8C",
  emerald: "#2F8F7E",
  emeraldMist: "#E3F4F0",
  white: "#FFFFFF",
  border: "rgba(41,36,54,0.08)",
  track: "rgba(41,36,54,0.08)",
};
export const SHADOW = "0 30px 60px -34px rgba(41,36,54,0.32), 0 10px 22px -14px rgba(41,36,54,0.16)";
export const SHADOW_LOW = "0 14px 30px -20px rgba(41,36,54,0.28), 0 4px 10px -6px rgba(41,36,54,0.10)";

// ---------------------------------------------------------------- numbers
export const AnimatedCurrency: React.FC<{ cents: Cents; size: number; color?: string; weight?: number; sign?: boolean; style?: React.CSSProperties }> = ({ cents, size, color = K.charcoal, weight = 600, sign, style }) => (
  <span style={{ fontFamily: font.display, fontSize: size, fontWeight: weight, color, letterSpacing: "-0.035em", lineHeight: 1, whiteSpace: "nowrap", ...tnum, ...style }}>
    {money(cents, { cents: true, sign })}
  </span>
);

// ---------------------------------------------------------------- flows
/** Dashed financial connection: draws on via stroke-dashoffset (path length), carries directional pulses. */
export const FinancialFlowPath: React.FC<{ d: string; draw: number; color: string; frame: number; width?: number; opacity?: number; dash?: boolean; stopShort?: number }> = ({ d, draw, color, frame, width = 2.5, opacity = 1, dash = true, stopShort = 0 }) => {
  const len = getLength(d);
  const shown = len * clamp01(draw) * (1 - stopShort);
  const id = `m${Math.round(len)}${Math.round(getPointAtLength(d, 0)?.x ?? 0)}`;
  return (
    <g opacity={opacity}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-200} y={-200} width={4000} height={4000}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={width * 4} strokeLinecap="round" strokeDasharray={`${shown} ${len + 10}`} />
        </mask>
      </defs>
      <path d={d} fill="none" stroke={color} strokeOpacity={0.22} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${shown} ${len + 10}`} strokeDashoffset={0} />
      {dash ? (
        <g mask={`url(#${id})`}>
          <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="6 10" strokeDashoffset={-frame * 1.6} />
        </g>
      ) : null}
    </g>
  );
};
/** A pulse travelling along a path (k = 0..1 position). */
export const FlowParticle: React.FC<{ d: string; k: number; color: string; r?: number }> = ({ d, k, color, r = 7 }) => {
  if (k <= 0 || k >= 1) return null;
  const len = getLength(d);
  const pt = getPointAtLength(d, len * k)!;
  const tail = getPointAtLength(d, Math.max(0, len * k - 40))!;
  return (
    <g>
      <line x1={tail.x} y1={tail.y} x2={pt.x} y2={pt.y} stroke={color} strokeWidth={r * 0.9} strokeLinecap="round" opacity={0.35} />
      <circle cx={pt.x} cy={pt.y} r={r * 2.2} fill={color} opacity={0.14} />
      <circle cx={pt.x} cy={pt.y} r={r} fill={color} stroke="#fff" strokeWidth={2.5} />
    </g>
  );
};
export const curveV = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const k = (b.y - a.y) * 0.55;
  return `M ${a.x} ${a.y} C ${a.x} ${a.y + k}, ${b.x} ${b.y - k}, ${b.x} ${b.y}`;
};
export const curveH = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const k = (b.x - a.x) * 0.55;
  return `M ${a.x} ${a.y} C ${a.x + k} ${a.y}, ${b.x - k} ${b.y}, ${b.x} ${b.y}`;
};

// ---------------------------------------------------------------- cards
const card = (r: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: "absolute", background: K.white, borderRadius: r, border: `1px solid ${K.border}`, boxShadow: SHADOW, boxSizing: "border-box", ...extra });

export const PaycheckCard: React.FC<{ x: number; y: number; w: number; s: number; amount: Cents; unallocated?: Cents; showUnalloc?: number; opacity?: number; scale?: number }> = ({ x, y, w, s, amount, unallocated, showUnalloc = 0, opacity = 1, scale = 1 }) => (
  <div style={card(24 * s, { left: x, top: y, width: w, padding: `${22 * s}px ${26 * s}px`, opacity, transform: `scale(${scale})`, transformOrigin: "50% 0" })}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 * s }}>
      <IconChip name="briefcase" size={58 * s} bg={K.emeraldMist} fg={K.emerald} radius={18 * s} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: font.ui, fontSize: 24 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>Paycheck received</div>
        <div style={{ fontFamily: font.ui, fontSize: 18 * s, fontWeight: 500, color: K.slate, marginTop: 4 * s, whiteSpace: "nowrap" }}>Direct deposit · just now</div>
      </div>
      <AnimatedCurrency cents={amount} size={38 * s} color={K.emerald} sign />
    </div>
    {showUnalloc > 0 && unallocated !== undefined ? (
      <div style={{ marginTop: 16 * s * showUnalloc, height: 40 * s * showUnalloc, overflow: "hidden", opacity: showUnalloc, display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${K.border}`, paddingTop: 12 * s * showUnalloc, fontFamily: font.ui, fontSize: 20 * s, fontWeight: 600, color: unallocated === 0 ? K.emerald : K.slate }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 * s }}>
          {unallocated === 0 ? <Icon name="check" size={22 * s} color={K.emerald} stroke={2.6} /> : null}
          {unallocated === 0 ? "Every dollar assigned" : "Unallocated"}
        </span>
        <AnimatedCurrency cents={unallocated} size={24 * s} color={unallocated === 0 ? K.emerald : K.charcoal} />
      </div>
    ) : null}
  </div>
);

/** Finium hub: the actual Finium mark with an expanding outline, scale 0.85 → 1. */
export const FiniumAllocationHub: React.FC<{ cx: number; cy: number; size: number; t: number; ring: number; pulse: number; frame: number; dark?: boolean }> = ({ cx, cy, size, t, ring, pulse, frame, dark }) => (
  <div style={{ position: "absolute", left: cx - size, top: cy - size, width: size * 2, height: size * 2, opacity: clamp01(t * 1.4), transform: `scale(${0.85 + 0.15 * t})` }}>
    <svg width={size * 2} height={size * 2} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <circle cx={size} cy={size} r={size * (0.62 + 0.36 * ring)} fill="none" stroke={K.blue} strokeWidth={2} opacity={(1 - ring) * 0.6 * (ring > 0 ? 1 : 0)} />
      <circle cx={size} cy={size} r={size * 0.92} fill="none" stroke={dark ? "rgba(255,255,255,0.3)" : "rgba(66,104,255,0.25)"} strokeWidth={1.5} strokeDasharray="2 8" transform={`rotate(${frame * 0.25} ${size} ${size})`} />
      <circle cx={size} cy={size} r={size * 0.72} fill={K.white} />
      <circle cx={size} cy={size} r={size * 0.72} fill="none" stroke={K.border} />
      {pulse > 0 && pulse < 1 ? <circle cx={size} cy={size} r={size * (0.72 + 0.5 * pulse)} fill="none" stroke={K.blue} strokeWidth={3 * (1 - pulse)} opacity={1 - pulse} /> : null}
    </svg>
    <div style={{ position: "absolute", left: size - size * 0.5, top: size - size * 0.5 }}>
      <FinMark size={size} bg={K.blue} fg={K.white} />
    </div>
  </div>
);

export type Fund = { key: string; label: string; sub: string; amt: Cents; color: string; tint: string; icon: IconName };

export const FundingProgress: React.FC<{ t: number; w: number; color: string; h?: number; marker?: number }> = ({ t, w, color, h = 8, marker }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: h / 2, background: K.track }}>
    <div style={{ width: clamp01(t) * w, height: h, borderRadius: h / 2, background: color }} />
    {marker !== undefined ? <div style={{ position: "absolute", left: marker * w - 1, top: -4, width: 2, height: h + 8, background: K.charcoal, opacity: 0.35 }} /> : null}
  </div>
);

export const PurposeFundCard: React.FC<{ f: Fund; x: number; y: number; w: number; h: number; s: number; value: Cents; t: number; bump: number; compactRow?: boolean; badge?: React.ReactNode; sub?: string; glow?: number }> = ({ f, x, y, w, h, s, value, t, bump, compactRow, badge, sub, glow = 0 }) => {
  const label = <div style={{ fontFamily: font.ui, fontSize: 21 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>{f.label}</div>;
  const subEl = <div style={{ fontFamily: font.ui, fontSize: 15.5 * s, fontWeight: 500, color: sub ? K.lavDeep : K.slate, whiteSpace: compactRow ? "nowrap" : "normal", lineHeight: 1.25, marginTop: 3 * s }}>{sub ?? f.sub}</div>;
  const amount = <AnimatedCurrency cents={value} size={(compactRow ? 34 : 40) * s} color={value ? K.charcoal : "#B9B4C2"} />;
  return (
    <div
      style={card(22 * s, {
        left: x, top: y, width: w, height: h, padding: compactRow ? `${12 * s}px ${20 * s}px` : `${18 * s}px ${20 * s}px`,
        opacity: clamp01(t * 1.6), transform: `translateY(${(1 - t) * -30 * s}px) scale(${(0.9 + 0.1 * t) * (1 + 0.035 * bump)})`,
        transformOrigin: "50% 50%",
        boxShadow: `${SHADOW}${glow > 0 ? `, 0 0 0 ${2.5 * glow}px ${f.color}` : ""}`,
        display: "flex", flexDirection: "column", justifyContent: compactRow ? "center" : "space-between",
      })}
    >
      {compactRow ? (
        <div style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
          <IconChip name={f.icon} size={46 * s} bg={f.tint} fg={f.color} radius={14 * s} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>{label}{badge}</div>
            {subEl}
          </div>
          {amount}
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <IconChip name={f.icon} size={46 * s} bg={f.tint} fg={f.color} radius={14 * s} />
            {badge}
          </div>
          <div>{label}{subEl}</div>
          {amount}
        </>
      )}
      <div style={{ marginTop: compactRow ? 12 * s : 0 }}>
        <FundingProgress t={value / f.amt} w={w - 40 * s} color={f.color} h={7 * s} />
      </div>
    </div>
  );
};

export const Badge: React.FC<{ s: number; t: number; color: string; bg: string; children: React.ReactNode }> = ({ s, t, color, bg, children }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 * s, padding: `${4 * s}px ${11 * s}px`, borderRadius: 999, background: bg, color, fontFamily: font.ui, fontSize: 14.5 * s, fontWeight: 700, whiteSpace: "nowrap", opacity: t, transform: `scale(${0.85 + 0.15 * t})`, fontVariantNumeric: "tabular-nums" }}>{children}</span>
);

export const RuleChip: React.FC<{ x: number; y: number; w: number; s: number; label: string; t: number; check: number; dir?: number; opacity?: number }> = ({ x, y, w, s, label, t, check, dir = 1, opacity = 1 }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: w, height: 58 * s, boxSizing: "border-box", borderRadius: 999,
      background: K.white, border: `1px solid ${K.border}`, boxShadow: SHADOW_LOW,
      display: "flex", alignItems: "center", gap: 12 * s, padding: `0 ${18 * s}px 0 ${12 * s}px`,
      opacity: clamp01(t * 1.5) * opacity, transform: `translateX(${(1 - t) * 40 * dir * s}px)`,
      fontFamily: font.ui, fontSize: 19 * s, fontWeight: 600, color: K.charcoal, whiteSpace: "nowrap",
    }}
  >
    <CheckDisc size={32 * s} fill={check} draw={check} color={K.blue} outline="rgba(41,36,54,0.18)" />
    {label}
  </div>
);

export const AllocationSummary: React.FC<{ x: number; y: number; w: number; s: number; t: number; income: Cents; assigned: Cents; rowsT: number[] }> = ({ x, y, w, s, t, income, assigned, rowsT }) => {
  const rows: [string, Cents, boolean][] = [["Income received", income, false], ["Assigned to Your Funds", assigned, false], ["Unallocated", income - assigned, true]];
  return (
    <div style={card(26 * s, { left: x, top: y, width: w, padding: `${24 * s}px ${28 * s}px`, opacity: clamp01(t * 1.5), transform: `translateY(${(1 - t) * 24 * s}px)` })}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s, marginBottom: 10 * s }}>
        <FinMark size={34 * s} bg={K.blue} fg={K.white} />
        <div style={{ fontFamily: font.ui, fontSize: 21 * s, fontWeight: 700, color: K.charcoal }}>This paycheck</div>
      </div>
      {rows.map(([label, v, last], i) => (
        <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `${12 * s}px 0`, borderTop: i ? `1px solid ${K.border}` : "none", opacity: clamp01(rowsT[i] * 1.4), transform: `translateY(${(1 - rowsT[i]) * 10 * s}px)` }}>
          <span style={{ fontFamily: font.ui, fontSize: 21 * s, fontWeight: 550, color: last ? K.emerald : K.slate, display: "flex", alignItems: "center", gap: 8 * s }}>
            {last ? <Icon name="check" size={22 * s} color={K.emerald} stroke={2.6} /> : null}
            {label}
          </span>
          <AnimatedCurrency cents={v} size={30 * s} color={last ? K.emerald : K.charcoal} />
        </div>
      ))}
    </div>
  );
};

export const ProductConceptDisclosure: React.FC<{ W: number; y: number; s: number; dark?: boolean; opacity?: number }> = ({ W, y, s, dark, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 20 * s, fontWeight: 550, letterSpacing: "0.02em", color: dark ? "rgba(255,255,255,0.78)" : "rgba(41,36,54,0.6)", opacity }}>
    Product concept — in development. Amounts are illustrative.
  </div>
);

/** Brand close on the master film's blue: preserved Wordmark proportions + "Personal". */
export const BrandEndCard: React.FC<{ frame: number; at: number; s: number; vert: boolean; tagline?: string }> = ({ frame, at, s, vert, tagline = "A new way to live financially." }) => {
  const k = (a: number, d: number) => clamp01((frame - a) / d);
  const e = (x: number) => 1 - Math.pow(1 - x, 3);
  const letters = Array.from({ length: 6 }, (_, i) => e(k(at + 3 + i * 1.5, 10)));
  const mark = e(k(at, 12));
  const suffixT = e(k(at + 10, 10));
  const tagT = e(k(at + 14, 12));
  const ctaT = e(k(at + 20, 12));
  const size = (vert ? 150 : 140) * s;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 40 * s }}>
      <div style={{ transform: `scale(${vert ? 0.85 : 1})` }}>
        <Wordmark size={size} color={K.white} markBg={K.white} markFg={K.blue} letters={letters} mark={mark} suffix={vert ? undefined : "Personal"} suffixT={suffixT} />
      </div>
      {vert ? <div style={{ fontFamily: font.display, fontWeight: 500, fontSize: size * 0.5, letterSpacing: "-0.03em", color: K.white, marginTop: 6 * s, opacity: suffixT }}>Personal</div> : null}
      <div style={{ overflow: "hidden", marginTop: 30 * s, paddingBottom: "0.12em" }}>
        <div style={{ fontFamily: font.display, fontWeight: 500, fontSize: (vert ? 54 : 46) * s, letterSpacing: "-0.03em", color: "rgba(255,255,255,0.88)", transform: `translateY(${(1 - tagT) * 110}%)` }}>{tagline}</div>
      </div>
      <div style={{ marginTop: 44 * s, padding: `${20 * s}px ${36 * s}px`, borderRadius: 999, background: K.white, color: K.blue, fontFamily: font.ui, fontWeight: 650, fontSize: (vert ? 36 : 30) * s, opacity: ctaT, transform: `translateY(${(1 - ctaT) * 20 * s}px)`, boxShadow: "0 30px 60px -30px rgba(16,19,33,0.55)", whiteSpace: "nowrap" }}>
        Join the waitlist — finium.si
      </div>
    </div>
  );
};

/** Clipped-baseline headline (master-film style), driven by an explicit frame so re-timed cuts stay exact. */
export const ClipHeadline: React.FC<{ frame: number; fps: number; text: string; inAt: number; outAt?: number; size: number; width: number; color: string; accent?: string[]; accentAt?: number[]; accentColor?: string; stagger?: number }> = ({ frame, fps, text, inAt, outAt, size, width, color, accent = [], accentAt = [], accentColor = K.lav, stagger = 2 }) => {
  const words = text.replace(/\|/g, " | ").split(" ").filter(Boolean);
  return (
    <div style={{ width, fontFamily: font.display, fontSize: size, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.05, color }}>
      {words.map((w, i) => {
        if (w === "|") return <br key={i} />;
        const pin = spring({ frame: frame - (inAt + i * stagger), fps, durationInFrames: 22, config: { damping: 200, stiffness: 120, mass: 1 } });
        const pout = outAt === undefined ? 0 : interpolate(frame, [outAt + i, outAt + i + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.7, 0, 0.84, 0) });
        const isAccent = accent.includes(w.replace(/[.,?]/g, "")) || accentAt.includes(i);
        // the accent word settles into the brand colour a beat after it lands
        const tint = isAccent ? clamp01((frame - inAt - i * stagger - 10) / 14) : 0;
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.14em", marginBottom: "-0.14em", marginRight: i < words.length - 1 ? "0.24em" : 0 }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - pin) * 108 - pout * 108}%)`, color: isAccent ? mixColor(color, accentColor, tint) : undefined }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};
const mixColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};
