import React from "react";
import { font } from "../film/tokens";
import { clamp01 } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { BrandEndCard, FinancialFlowPath, FlowParticle } from "../purpose/components";

/** Editorial palette (brief). Amber is reserved for unexpected events. */
export const P = {
  porcelain: "#F8F7FB", lavSoft: "#E9E3F6", lav: "#9179CB", lavDeep: "#6F58AE", charcoal: "#292436", slate: "#817B8C",
  amber: "#C08A3E", amberMist: "#F7EEDF", white: "#FFFFFF", line: "rgba(41,36,54,0.09)", unit: "rgba(41,36,54,0.075)", blue: "#4268FF",
};
export const SH = "0 1px 0 rgba(255,255,255,0.9) inset, 0 22px 44px -26px rgba(52,38,96,0.28), 0 3px 10px -4px rgba(52,38,96,0.10)";
export const SH_LOW = "0 10px 24px -16px rgba(52,38,96,0.24), 0 2px 6px -3px rgba(52,38,96,0.08)";
export type Box = { x: number; y: number; w: number; h: number };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };

export const Tx: React.FC<{ s: number; size: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, size, w = 600, c = P.charcoal, children, style }) => (
  <div style={{ fontFamily: font.ui, fontSize: size * s, fontWeight: w, color: c, whiteSpace: "nowrap", lineHeight: 1.2, ...style }}>{children}</div>
);
const Pill: React.FC<{ s: number; c: string; bg: string; icon?: IconName; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, c, bg, icon, children, style }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 * s, height: 26 * s, padding: `0 ${10 * s}px`, borderRadius: 999, background: bg, color: c, fontFamily: font.ui, fontSize: 14 * s, fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0, ...style }}>
    {icon ? <Icon name={icon} size={13 * s} color={c} stroke={2.4} /> : null}
    {children}
  </span>
);

// ---------------------------------------------------------------- environment
/** Porcelain environment: directional light, slow lavender light fields and a fine drifting dot texture. */
export const EditorialBackground: React.FC<{ W: number; H: number; frame: number; lav: number }> = ({ W, H, frame, lav }) => {
  const dx = Math.sin(frame / 160) * 40, dy = Math.cos(frame / 190) * 30;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: P.porcelain }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(55% 40% at ${22 + dx / 20}% ${8 + dy / 30}%, rgba(255,255,255,0.95), transparent 70%), radial-gradient(60% 45% at ${88 - dx / 30}% ${92 - dy / 40}%, rgba(233,227,246,${0.75 + 0.25 * lav}), transparent 70%), radial-gradient(40% 30% at 85% 20%, rgba(233,227,246,${0.45 * lav}), transparent 70%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.55 }}>
        <defs>
          <pattern id="dots" width={28} height={28} patternUnits="userSpaceOnUse" patternTransform={`translate(${(frame * 0.12) % 28} ${(frame * 0.06) % 28})`}>
            <circle cx={2} cy={2} r={1} fill="rgba(41,36,54,0.07)" />
          </pattern>
          <linearGradient id="fadeDots" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.2" /><stop offset="0.6" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0.4" />
          </linearGradient>
          <mask id="dotMask"><rect width={W} height={H} fill="url(#fadeDots)" /></mask>
        </defs>
        <rect width={W} height={H} fill="url(#dots)" mask="url(#dotMask)" />
      </svg>
    </>
  );
};

export const EditorialKicker: React.FC<{ x: number; y: number; s: number; t: number; num: string; label: string; dark?: boolean }> = ({ x, y, s, t, num, label }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 12 * s, opacity: t }}>
    <Tx s={s} size={15} w={700} c={P.lavDeep} style={{ letterSpacing: "0.12em", fontVariantNumeric: "tabular-nums" }}>{num}</Tx>
    <div style={{ width: 34 * s * t, height: 1.5, background: P.lav }} />
    <Tx s={s} size={15} w={700} c={P.slate} style={{ letterSpacing: "0.12em", textTransform: "uppercase" }}>{label}</Tx>
  </div>
);

// ---------------------------------------------------------------- connectors
export const AnimatedConnector: React.FC<{ d: string; draw: number; frame: number; color?: string; width?: number; opacity?: number; pulses?: number; speed?: number; phase?: number; pulseColor?: string }> = ({ d, draw, frame, color = P.lav, width = 1.6, opacity = 1, pulses = 0, speed = 120, phase = 0, pulseColor }) => (
  <g opacity={opacity}>
    <FinancialFlowPath d={d} draw={draw} color={color} frame={frame} width={width} opacity={0.75} />
    {draw >= 1 ? Array.from({ length: pulses }, (_, i) => <FlowParticle key={i} d={d} k={((frame + phase + (i * speed) / pulses) % speed) / speed} color={pulseColor ?? color} r={3.6} />) : null}
  </g>
);

// ---------------------------------------------------------------- objects
export const TransactionCard: React.FC<{ b: Box; s: number; t: number; opacity?: number }> = ({ b, s, t, opacity = 1 }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 24 * s, background: P.white, boxShadow: SH, border: `1px solid ${P.line}`, display: "flex", alignItems: "center", gap: 14 * s, padding: `0 ${22 * s}px`, opacity: clamp01(t * 1.5) * opacity, transform: `translateY(${(1 - t) * 20 * s}px)` }}>
    <IconChip name="briefcase" size={46 * s} bg={P.lavSoft} fg={P.lavDeep} radius={14 * s} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Tx s={s} size={20} w={650}>Paycheck received</Tx>
      <Tx s={s} size={15} w={550} c={P.slate} style={{ marginTop: 3 * s }}>Direct deposit · Friday</Tx>
    </div>
    <Tx s={s} size={30} w={700} style={{ fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>+$3,200.00</Tx>
  </div>
);

export type Kind = "accounts" | "bills" | "debt" | "savings" | "subs" | "plan";
export const KINDS: { kind: Kind; title: string; icon: IconName }[] = [
  { kind: "accounts", title: "Accounts", icon: "bank" },
  { kind: "bills", title: "Bills", icon: "receipt" },
  { kind: "debt", title: "Debt", icon: "card" },
  { kind: "savings", title: "Savings", icon: "piggy" },
  { kind: "subs", title: "Subscriptions", icon: "refresh" },
  { kind: "plan", title: "Financial planning", icon: "target" },
];

/** Internal, continuously active visualisation of one responsibility. `k` = reveal (0–1), `f` = frame for procedural motion. */
const ResponsibilityViz: React.FC<{ kind: Kind; s: number; w: number; h: number; k: number; f: number }> = ({ kind, s, w, h, k, f }) => {
  const st = (a: number, d: number) => smooth((k - a) / d);
  if (kind === "accounts") {
    const rows: [string, number][] = [["Checking", 214000 - (f > 860 ? 5400 : 0)], ["Savings", 486000 + (f > 900 ? 2500 : 0)], ["Credit card", -62000 + (f > 940 ? 8000 : 0)]];
    const dotY = ((f % 90) / 90) * 2;
    return (
      <div style={{ position: "relative", height: h }}>
        <svg width={18 * s} height={h} style={{ position: "absolute", left: 4 * s, top: 0, overflow: "visible" }}>
          <line x1={5 * s} y1={14 * s} x2={5 * s} y2={(14 + 2 * 34) * s} stroke={P.lavSoft} strokeWidth={2} strokeDasharray={`${200 * st(0.1, 0.5)} 400`} />
          <circle cx={5 * s} cy={(14 + dotY * 34) * s} r={3.5 * s} fill={P.lav} opacity={st(0.5, 0.3)} />
        </svg>
        {rows.map(([n, v], i) => (
          <div key={n} style={{ position: "absolute", left: 24 * s, right: 0, top: i * 34 * s, height: 28 * s, display: "flex", alignItems: "center", opacity: st(0.1 + i * 0.15, 0.3), transform: `translateX(${(1 - st(0.1 + i * 0.15, 0.3)) * 14 * s}px)` }}>
            <Tx s={s} size={15} w={600} c={P.slate}>{n}</Tx>
            <Tx s={s} size={16.5} w={700} style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>{`${v < 0 ? "−" : ""}$${(Math.abs(v) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`}</Tx>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "bills") {
    const days = [1, 8, 15, 22];
    const cur = Math.floor(f / 36) % 4;
    return (
      <div>
        <div style={{ display: "flex", gap: 8 * s }}>
          {days.map((d, i) => {
            const u = st(0.15 + i * 0.12, 0.25);
            const on = i === cur && k >= 1;
            return (
              <div key={d} style={{ flex: 1, height: 52 * s, borderRadius: 12 * s, border: `1px solid ${on ? P.lav : P.line}`, background: on ? P.lavSoft : "rgba(41,36,54,0.025)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scaleY(${0.2 + 0.8 * u})`, transformOrigin: "50% 0", opacity: u }}>
                <Tx s={s} size={11.5} w={700} c={P.slate} style={{ letterSpacing: "0.08em" }}>DUE</Tx>
                <Tx s={s} size={19} w={700} c={on ? P.lavDeep : P.charcoal} style={{ fontVariantNumeric: "tabular-nums" }}>{d}</Tx>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 10 * s, opacity: st(0.6, 0.3) }}><Tx s={s} size={14.5} w={600} c={P.slate}>Recurring every month</Tx></div>
      </div>
    );
  }
  if (kind === "debt") {
    const prog = 0.22 + 0.06 * Math.sin(f / 70) * 0 + Math.min(0.12, f / 9000);
    const W = w;
    return (
      <div>
        <svg width={W} height={56 * s} style={{ overflow: "visible", display: "block" }}>
          <line x1={0} y1={22 * s} x2={W * st(0, 0.5)} y2={22 * s} stroke={P.lavSoft} strokeWidth={6 * s} strokeLinecap="round" />
          <line x1={0} y1={22 * s} x2={W * prog * st(0.2, 0.5)} y2={22 * s} stroke={P.lav} strokeWidth={6 * s} strokeLinecap="round" />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} opacity={st(0.15 + i * 0.05, 0.2)}>
              <circle cx={(i / 8) * W} cy={22 * s} r={(i / 8 <= prog ? 5 : 4) * s} fill={i / 8 <= prog ? P.lavDeep : P.white} stroke={P.lav} strokeWidth={1.5} />
            </g>
          ))}
          <text x={0} y={52 * s} fontFamily={font.ui} fontSize={13 * s} fontWeight={600} fill={P.slate} opacity={st(0.5, 0.3)}>Now</text>
          <text x={W} y={52 * s} textAnchor="end" fontFamily={font.ui} fontSize={13 * s} fontWeight={600} fill={P.slate} opacity={st(0.5, 0.3)}>Paid off</text>
        </svg>
        <div style={{ marginTop: 6 * s, opacity: st(0.6, 0.3) }}><Tx s={s} size={14.5} w={600} c={P.slate}>Repayment timeline · 2 balances</Tx></div>
      </div>
    );
  }
  if (kind === "savings") {
    const pct = (0.48 + Math.min(0.14, f / 7000)) * st(0.1, 0.6);
    const pct2 = (0.3 + Math.min(0.1, f / 9000)) * st(0.25, 0.6);
    return (
      <div>
        {[["Emergency fund", pct], ["Home goal", pct2]].map(([n, p]) => (
          <div key={n as string} style={{ marginBottom: 12 * s }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Tx s={s} size={14.5} w={600} c={P.slate}>{n as string}</Tx>
              <Tx s={s} size={14.5} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>{Math.round((p as number) * 100)}%</Tx>
            </div>
            <div style={{ marginTop: 6 * s, height: 8 * s, borderRadius: 5 * s, background: P.lavSoft }}>
              <div style={{ width: `${(p as number) * 100}%`, height: "100%", borderRadius: 5 * s, background: P.lav }} />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "subs") {
    const R = 30 * s, a = (f / 120) * Math.PI * 2;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 16 * s }}>
        <svg width={R * 2 + 12 * s} height={R * 2 + 12 * s} style={{ overflow: "visible", flexShrink: 0 }}>
          <circle cx={R + 6 * s} cy={R + 6 * s} r={R} fill="none" stroke={P.lavSoft} strokeWidth={4 * s} strokeDasharray={`${2 * Math.PI * R * st(0, 0.6)} 999`} transform={`rotate(-90 ${R + 6 * s} ${R + 6 * s})`} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={R + 6 * s + R * Math.cos(a + (i * 2 * Math.PI) / 3)} cy={R + 6 * s + R * Math.sin(a + (i * 2 * Math.PI) / 3)} r={5 * s} fill={[P.lav, P.lavDeep, "#BBAEE0"][i]} opacity={st(0.3 + i * 0.1, 0.3)} />
          ))}
        </svg>
        <div>
          {["Streaming · 3rd", "Music · 11th", "Cloud storage · 19th"].map((n, i) => (
            <Tx key={n} s={s} size={14.5} w={600} c={i === Math.floor(f / 40) % 3 ? P.charcoal : P.slate} style={{ height: 22 * s, opacity: st(0.3 + i * 0.12, 0.25) }}>{n}</Tx>
          ))}
        </div>
      </div>
    );
  }
  // plan: forward-looking timeline
  const W = w, H = 64 * s;
  const pts = Array.from({ length: 13 }, (_, i) => [(i / 12) * W, H * (0.78 - 0.5 * Math.pow(i / 12, 1.3) + 0.04 * Math.sin(i * 1.7 + f / 60))]);
  const now = 0.42;
  const path = (a: number, b: number) => pts.filter((_, i) => i / 12 >= a - 1e-6 && i / 12 <= b + 1e-6).map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  return (
    <div>
      <svg width={W} height={H} style={{ overflow: "visible", display: "block" }}>
        <path d={path(0, now)} fill="none" stroke={P.lavDeep} strokeWidth={2.4 * s} strokeDasharray={`${W * 2 * st(0, 0.4)} 9999`} strokeLinecap="round" />
        <path d={path(now, 1)} fill="none" stroke={P.lav} strokeWidth={2 * s} strokeDasharray={`${5 * s} ${5 * s}`} opacity={st(0.4, 0.3)} />
        <line x1={W * now} y1={0} x2={W * now} y2={H} stroke={P.line} strokeWidth={1.5} />
        <circle cx={pts[12][0]} cy={pts[12][1]} r={4.5 * s} fill={P.lav} opacity={st(0.6, 0.3)} />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 * s, opacity: st(0.6, 0.3) }}>
        <Tx s={s} size={13.5} w={600} c={P.slate}>Today</Tx>
        <Tx s={s} size={13.5} w={600} c={P.slate}>Next 12 months</Tx>
      </div>
    </div>
  );
};

export const FinancialResponsibilityCard: React.FC<{ b: Box; s: number; t: number; kind: Kind; frame: number; reveal: number; rot?: number; opacity?: number; glow?: number }> = ({ b, s, t, kind, frame, reveal, rot = 0, opacity = 1, glow = 0 }) => {
  const meta = KINDS.find((k) => k.kind === kind)!;
  const pad = 20 * s;
  return (
    <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 24 * s, background: P.white, border: `1px solid ${P.line}`, boxShadow: `${SH}${glow > 0 ? `, 0 0 0 ${2 * glow}px rgba(145,121,203,0.55)` : ""}`, padding: pad, overflow: "hidden", opacity: clamp01(t * 1.5) * opacity, transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * t})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 3 * s, background: `linear-gradient(90deg, ${P.lav}, transparent)`, opacity: 0.6 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
        <IconChip name={meta.icon} size={38 * s} bg={P.lavSoft} fg={P.lavDeep} radius={11 * s} />
        <Tx s={s} size={19} w={650}>{meta.title}</Tx>
        <span style={{ marginLeft: "auto", width: 8 * s, height: 8 * s, borderRadius: "50%", background: P.lav, opacity: 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 18 + meta.title.length)) }} />
      </div>
      <div style={{ marginTop: 16 * s }}>
        <ResponsibilityViz kind={kind} s={s} w={b.w - pad * 2} h={b.h - 90 * s} k={reveal} f={frame} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- research
export type Unit = { x: number; y: number; size: number; lit: number; opacity: number; flip: number; color?: string };
/** 100-unit population matrix: each square is one in a hundred people of the stated population. */
export const PopulationMatrix: React.FC<{ W: number; H: number; units: Unit[]; litColor?: string }> = ({ W, H, units, litColor = P.lav }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
    {units.map((u, i) =>
      u.opacity <= 0 ? null : (
        <g key={i} transform={`translate(${u.x + u.size / 2} ${u.y + u.size / 2}) scale(${Math.max(0.001, Math.abs(Math.cos(u.flip * Math.PI)))} 1)`} opacity={u.opacity}>
          <rect x={-u.size / 2} y={-u.size / 2} width={u.size} height={u.size} rx={u.size * 0.22} fill={P.unit} />
          {u.lit > 0 ? <rect x={-u.size / 2} y={-u.size / 2} width={u.size} height={u.size} rx={u.size * 0.22} fill={u.color ?? litColor} opacity={u.lit} /> : null}
        </g>
      ),
    )}
  </svg>
);

export const ResearchSourceFooter: React.FC<{ s: number; text: string; pending: boolean; t?: number; style?: React.CSSProperties }> = ({ s, text, pending, t = 1, style }) => (
  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10 * s, opacity: t, ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8 * s }}>
      <Icon name="book" size={16 * s} color={P.slate} stroke={2.2} />
      <Tx s={s} size={17} w={650} c={P.slate}>Source: {text}</Tx>
    </div>
    {pending ? <Pill s={s} c="#9A6A22" bg={P.amberMist} icon="clock">Verification pending</Pill> : null}
  </div>
);

export const ResearchStatistic: React.FC<{ x: number; y: number; w: number; s: number; frame: number; shown: number; at: number; claim: string; footer: string; pending: boolean; size: number; note?: string; opacity?: number }> = ({ x, y, w, s, frame, shown, at, claim, footer, pending, size, note, opacity = 1 }) => {
  const k = (a: number, d: number) => smooth((frame - a) / d);
  const inT = k(at, 16), claimT = k(at + 10, 16), footT = k(at + 24, 14);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: inT * opacity }}>
      <div style={{ overflow: "hidden", paddingBottom: "0.06em" }}>
        <div style={{ fontFamily: font.display, fontSize: size, fontWeight: 600, letterSpacing: "-0.055em", lineHeight: 0.92, color: P.charcoal, fontVariantNumeric: "tabular-nums", transform: `translateY(${(1 - inT) * 100}%)` }}>
          {shown}<span style={{ color: P.lav }}>%</span>
        </div>
      </div>
      <div style={{ overflow: "hidden", marginTop: 12 * s }}>
        <div style={{ fontFamily: font.display, fontSize: 31 * s, fontWeight: 550, letterSpacing: "-0.025em", lineHeight: 1.18, color: P.charcoal, transform: `translateY(${(1 - claimT) * 100}%)`, opacity: claimT }}>{claim}</div>
      </div>
      {note ? <Tx s={s} size={16.5} w={600} c={P.slate} style={{ marginTop: 10 * s, opacity: footT, whiteSpace: "normal" }}>{note}</Tx> : null}
      <ResearchSourceFooter s={s} text={footer} pending={pending} t={footT} style={{ marginTop: 14 * s }} />
    </div>
  );
};

// ---------------------------------------------------------------- obligations, timeline, calendar
export const ObligationCard: React.FC<{ b: Box; s: number; contentT: number; icon: IconName; title: string; sub: string; dates: string[]; schedT: number; frame: number; opacity?: number }> = ({ b, s, contentT, icon, title, sub, dates, schedT, frame, opacity = 1 }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: Math.min(22 * s, b.h * 0.22), background: contentT > 0.02 ? P.white : P.lav, border: `1px solid ${P.line}`, boxShadow: contentT > 0.1 ? SH : "none", overflow: "hidden", padding: `${16 * s}px ${18 * s}px`, opacity }}>
    <div style={{ position: "absolute", inset: 0, background: P.lav, opacity: 1 - contentT }} />
    <div style={{ opacity: contentT, position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
        <IconChip name={icon} size={36 * s} bg={P.lavSoft} fg={P.lavDeep} radius={10 * s} />
        <div style={{ minWidth: 0 }}>
          <Tx s={s} size={17.5} w={650}>{title}</Tx>
          <Tx s={s} size={14} w={550} c={P.slate} style={{ marginTop: 2 * s }}>{sub}</Tx>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", marginTop: 16 * s }}>
        {dates.map((d, i) => {
          const u = smooth(schedT * 4 - i);
          const pulse = i === Math.floor(frame / 30) % dates.length ? 1 : 0;
          return (
            <React.Fragment key={d}>
              {i ? <div style={{ flex: 1, height: 2 * s, background: P.lavSoft, transformOrigin: "0 50%", transform: `scaleX(${u})` }} /> : null}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: u }}>
                <div style={{ width: 12 * s, height: 12 * s, borderRadius: "50%", background: pulse ? P.lavDeep : P.white, border: `2px solid ${P.lav}`, boxSizing: "border-box" }} />
                <Tx s={s} size={13} w={650} c={P.slate} style={{ marginTop: 5 * s }}>{d}</Tx>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  </div>
);

export type Marker = { lane: number; at: number; label: string; amber?: boolean; opacity?: number; scale?: number };
/** Organised financial timeline: lanes of commitments across months; markers can shift when life changes. */
export const FinancialTimeline: React.FC<{ b: Box; s: number; t: number; months: string[]; lanes: string[]; markers: Marker[]; frame: number; opacity?: number }> = ({ b, s, t, months, lanes, markers, frame, opacity = 1 }) => {
  const labelW = 150 * s, x0 = b.x + labelW, w = b.w - labelW, laneH = (b.h - 46 * s) / lanes.length;
  const X = (at: number) => x0 + at * w;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: t * opacity }}>
      <svg width={b.x + b.w + 40} height={b.y + b.h + 20} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {months.map((m, i) => (
          <g key={m}>
            <line x1={X(i / (months.length - 1))} y1={b.y} x2={X(i / (months.length - 1))} y2={b.y + b.h - 34 * s} stroke={P.line} strokeWidth={1} />
            <text x={X(i / (months.length - 1))} y={b.y + b.h - 8 * s} textAnchor="middle" fontFamily={font.ui} fontSize={14 * s} fontWeight={650} fill={P.slate}>{m}</text>
          </g>
        ))}
        {lanes.map((_, j) => <line key={j} x1={x0} y1={b.y + laneH * (j + 0.5)} x2={x0 + w * t} y2={b.y + laneH * (j + 0.5)} stroke={P.lavSoft} strokeWidth={2} />)}
        <line x1={X(((frame % 400) / 400) * 0.15 + 0.08)} y1={b.y - 6} x2={X(((frame % 400) / 400) * 0.15 + 0.08)} y2={b.y + b.h - 34 * s} stroke={P.lav} strokeWidth={1.5} strokeDasharray="3 4" />
      </svg>
      {lanes.map((l, j) => (
        <div key={l} style={{ position: "absolute", left: b.x, top: b.y + laneH * (j + 0.5) - 10 * s, width: labelW - 12 * s }}>
          <Tx s={s} size={14.5} w={650} c={P.slate}>{l}</Tx>
        </div>
      ))}
      {markers.map((m, i) => (
        <div key={i} style={{ position: "absolute", left: X(m.at), top: b.y + laneH * (m.lane + 0.5), transform: `translate(-50%,-50%) scale(${m.scale ?? 1})`, opacity: m.opacity ?? 1 }}>
          <Pill s={s} c={m.amber ? "#9A6A22" : P.lavDeep} bg={m.amber ? P.amberMist : P.white} style={{ border: `1.5px solid ${m.amber ? P.amber : "rgba(145,121,203,0.5)"}`, boxShadow: SH_LOW }}>{m.label}</Pill>
        </div>
      ))}
    </div>
  );
};

export const UnexpectedExpenseCard: React.FC<{ b: Box; s: number; t: number; opacity?: number }> = ({ b, s, t, opacity = 1 }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 20 * s, background: P.white, border: `1.5px solid ${P.amber}`, boxShadow: SH, display: "flex", alignItems: "center", gap: 12 * s, padding: `0 ${18 * s}px`, opacity: clamp01(t * 1.6) * opacity }}>
    <IconChip name="car" size={40 * s} bg={P.amberMist} fg={P.amber} radius={12 * s} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Tx s={s} size={13.5} w={700} c={P.amber} style={{ letterSpacing: "0.1em" }}>UNEXPECTED</Tx>
      <Tx s={s} size={18} w={650} style={{ marginTop: 2 * s }}>Vehicle repair</Tx>
    </div>
    <Tx s={s} size={22} w={700} style={{ fontVariantNumeric: "tabular-nums" }}>$640.00</Tx>
  </div>
);

export type CalChip = { day: number; label: string; icon: IconName };
/** Animated month calendar: recurring obligations sit on their dates while "today" advances. */
export const FinancialCalendar: React.FC<{ b: Box; s: number; t: number; frame: number; today: number; chips: CalChip[]; chipT: number[]; opacity?: number }> = ({ b, s, t, frame, today, chips, chipT, opacity = 1 }) => {
  const offset = 2, cols = 7, rows = 5, headH = 64 * s;
  const cw = b.w / cols, ch = (b.h - headH) / rows;
  const cell = (d: number) => ({ x: b.x + ((d - 1 + offset) % cols) * cw, y: b.y + headH + Math.floor((d - 1 + offset) / cols) * ch });
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: t * opacity }}>
      <div style={{ position: "absolute", left: b.x - 16 * s, top: b.y - 16 * s, width: b.w + 32 * s, height: b.h + 32 * s, borderRadius: 26 * s, background: "rgba(255,255,255,0.82)", border: `1px solid ${P.line}`, boxShadow: SH }} />
      <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Tx s={s} size={20} w={700}>This month</Tx>
        <div style={{ display: "flex", alignItems: "center", gap: 8 * s }}>
          <div style={{ transform: `rotate(${frame * 6}deg)`, display: "flex" }}><Icon name="refresh" size={14 * s} color={P.lav} stroke={2.4} /></div>
          <Tx s={s} size={14.5} w={600} c={P.slate}>Records updating</Tx>
        </div>
      </div>
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
        <div key={i} style={{ position: "absolute", left: b.x + i * cw, width: cw, top: b.y + 36 * s, textAlign: "center" }}><Tx s={s} size={12.5} w={700} c={P.slate}>{d}</Tx></div>
      ))}
      {Array.from({ length: 30 }, (_, i) => {
        const d = i + 1, c = cell(d), past = d < Math.floor(today), isToday = d === Math.floor(today);
        return (
          <div key={d} style={{ position: "absolute", left: c.x + 3 * s, top: c.y + 3 * s, width: cw - 6 * s, height: ch - 6 * s, borderRadius: 10 * s, background: isToday ? P.lavSoft : past ? "rgba(41,36,54,0.03)" : "transparent", border: `1px solid ${isToday ? P.lav : P.line}` }}>
            <Tx s={s} size={13} w={650} c={past ? "#B5B0BE" : P.slate} style={{ position: "absolute", left: 8 * s, top: 6 * s, fontVariantNumeric: "tabular-nums" }}>{d}</Tx>
          </div>
        );
      })}
      {chips.map((c, i) => {
        const p = cell(c.day), due = c.day - today;
        const st = due < 0 ? "Recorded" : due < 3 ? "Due soon" : "Scheduled";
        return (
          <div key={c.label} style={{ position: "absolute", left: p.x + 6 * s, top: p.y + 26 * s, minWidth: cw - 12 * s, opacity: chipT[i], transform: `translateY(${(1 - chipT[i]) * -30 * s}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4 * s, padding: `${4 * s}px ${6 * s}px`, borderRadius: 8 * s, background: st === "Due soon" ? P.lav : st === "Recorded" ? P.lavSoft : P.white, border: `1px solid ${st === "Scheduled" ? "rgba(145,121,203,0.45)" : "transparent"}` }}>
              {st === "Recorded" ? <CheckDisc size={12 * s} fill={1} draw={1} color={P.lavDeep} outline="transparent" /> : <Icon name={c.icon} size={12 * s} color={st === "Due soon" ? P.white : P.lavDeep} stroke={2.4} />}
              <Tx s={s} size={12.5} w={700} c={st === "Due soon" ? P.white : P.charcoal}>{c.label}</Tx>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Neutral coordination point used before the brand reveal. */
export const CoordinationHub: React.FC<{ cx: number; cy: number; r: number; t: number; frame: number }> = ({ cx, cy, r, t, frame }) => (
  <svg width={r * 6} height={r * 6} style={{ position: "absolute", left: cx - r * 3, top: cy - r * 3, overflow: "visible", opacity: t }}>
    <circle cx={r * 3} cy={r * 3} r={r * 1.9} fill="none" stroke="rgba(145,121,203,0.25)" strokeWidth={1} strokeDasharray="2 6" transform={`rotate(${frame * 0.3} ${r * 3} ${r * 3})`} />
    <circle cx={r * 3} cy={r * 3} r={r * 1.35} fill="none" stroke="rgba(145,121,203,0.4)" strokeWidth={1.2} />
    <circle cx={r * 3} cy={r * 3} r={r * (0.9 + 0.04 * Math.sin(frame / 14))} fill={P.white} stroke={P.lav} strokeWidth={1.5} style={{ filter: "drop-shadow(0 12px 22px rgba(52,38,96,0.22))" }} />
    <circle cx={r * 3} cy={r * 3} r={r * 0.28} fill={P.lav} />
  </svg>
);

export const FiniumEndCard: React.FC<{ frame: number; at: number; s: number; vert: boolean; W: number; H: number }> = ({ frame, at, s, vert, W, H }) => (
  <>
    <div style={{ position: "absolute", inset: 0, top: vert ? 60 : 30 }}><BrandEndCard frame={frame} at={at} s={s} vert={vert} /></div>
    <div style={{ position: "absolute", left: 0, width: W, top: H - (vert ? 150 : 76), textAlign: "center", opacity: smooth((frame - at - 30) / 14) }}>
      <Tx s={vert ? 1.2 : 1} size={18} w={600} c="rgba(255,255,255,0.82)">Product concept — in development.</Tx>
    </div>
  </>
);
