import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { font, tnum } from "../film/tokens";
import { Icon, IconName } from "../film/components/Icon";
import { FinMark, Wordmark } from "../film/components/brand";
import { clamp01, ease, mix, p } from "../film/motion";
import { Cents, fmt, FUNDS, FundKey } from "./ledger";

// ------------------------------------------------------------------ palette (brief) + master-film blue
export const M = {
  porcelain: "#F8F7FB", lavenderSoft: "#E9E3F6", lavender: "#9179CB", charcoal: "#292436", slate: "#817B8C", navy: "#151B31",
  blue: "#4268FF", blueMist: "#E7ECFF", green: "#3E9B7F", greenMist: "#E3F2EC", amber: "#C98A4A", amberMist: "#F8EBDD",
  white: "#FFFFFF", track: "rgba(41,36,54,0.07)", hair: "rgba(41,36,54,0.08)",
};
export const shadowCard = "0 30px 60px -30px rgba(41,36,54,0.30), 0 10px 24px -14px rgba(41,36,54,0.16), 0 0 0 1px rgba(41,36,54,0.04)";
export const shadowLow = "0 10px 22px -14px rgba(41,36,54,0.28), 0 0 0 1px rgba(41,36,54,0.04)";

// ------------------------------------------------------------------ layout
export type Lay = { W: number; H: number; v: boolean; u: number; env: { x: number; y: number; s: number } };
export const useLay = (): Lay => {
  const { width: W, height: H } = useVideoConfig(); const v = H > W; const u = Math.min(W, H) / 1080;
  return { W, H, v, u, env: v ? { x: 40 * u, y: 455 * u, s: u } : { x: 960 * u, y: 46 * u, s: 0.87 * u } };
};
export type Rect = { x: number; y: number; w: number; h: number };
export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
export const center = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** HouseholdFinancialEnvironment: a fixed 1000×1000 design canvas placed and scaled per orientation; it persists all month. */
export const HouseholdFinancialEnvironment: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const L = useLay();
  return <div style={{ position: "absolute", left: L.env.x, top: L.env.y, width: 1000, height: 1000, transform: `scale(${L.env.s})`, transformOrigin: "0 0" }}>{children}</div>;
};

export const Backdrop: React.FC<{ t?: number }> = () => {
  const f = useCurrentFrame();
  const a = 30 + Math.sin(f / 90) * 6, b = 70 + Math.cos(f / 110) * 6;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at ${a}% 18%, rgba(233,227,246,0.95) 0%, rgba(233,227,246,0) 70%), radial-gradient(ellipse 60% 45% at ${b}% 88%, rgba(231,236,255,0.9) 0%, rgba(231,236,255,0) 70%), ${M.porcelain}` }} />;
};

// ------------------------------------------------------------------ type + money
export const Money: React.FC<{ c: Cents; size: number; color?: string; cents?: boolean; weight?: number; sign?: boolean; style?: React.CSSProperties }> = ({ c, size, color = M.charcoal, cents, weight = 600, sign, style }) => (
  <span style={{ fontFamily: font.display, fontWeight: weight, fontSize: size, letterSpacing: "-0.035em", color, ...tnum, ...style }}>{sign && c > 0 ? "+" : ""}{fmt(c, cents)}</span>
);
export const Headline: React.FC<{ lines: string[]; at?: number; ats?: number[]; out?: number; accent?: number }> = ({ lines, at = 0, ats, out, accent }) => {
  const f = useCurrentFrame(); const L = useLay(); const u = L.u;
  const long = Math.max(...lines.map((l) => l.length)) > 22; const size = (L.v ? (long ? 66 : 80) : (long ? 60 : 72)) * u; const o = out === undefined ? 1 : 1 - p(f, out - 10, 10, ease.in);
  return (
    <div style={{ position: "absolute", left: (L.v ? 80 : 110) * u, top: L.v ? 175 * u : 300 * u, width: (L.v ? 920 : 780) * u, opacity: o }}>
      {lines.map((ln, i) => {
        const t = p(f, ats ? ats[i] : at + i * 7, 20);
        return <div key={i} style={{ fontFamily: font.display, fontWeight: 600, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.045em", color: accent === i ? M.blue : M.charcoal, opacity: t, transform: `translateY(${(1 - t) * 24 * u}px)`, filter: `blur(${(1 - t) * 6}px)` }}>{ln}</div>;
      })}
    </div>
  );
};
export const Eyebrow: React.FC<{ text: string; at: number; out?: number; color?: string }> = ({ text, at, out, color = M.blue }) => {
  const f = useCurrentFrame(); const L = useLay(); const u = L.u;
  const t = p(f, at, 14) * (out === undefined ? 1 : 1 - p(f, out - 8, 8));
  return <div style={{ position: "absolute", left: (L.v ? 80 : 110) * u, top: L.v ? 120 * u : 245 * u, display: "flex", alignItems: "center", gap: 12 * u, opacity: t, fontFamily: font.ui, fontWeight: 600, fontSize: 19 * u, letterSpacing: "0.16em", color }}><span style={{ width: 28 * u, height: 2 * u, background: color }} />{text.toUpperCase()}</div>;
};
export const Disclosure: React.FC = () => {
  const L = useLay(); const u = L.u;
  return <div style={{ position: "absolute", left: 0, width: L.W, top: L.H - (L.v ? 92 : 46) * u, textAlign: "center", fontFamily: font.ui, fontSize: (L.v ? 20 : 17) * u, color: "rgba(41,36,54,0.5)" }}>Illustrative household simulation · Finium is currently in development.</div>;
};

// ------------------------------------------------------------------ cards
export const Card: React.FC<{ r: Rect; t?: number; children?: React.ReactNode; style?: React.CSSProperties; radius?: number; pad?: number; tone?: "white" | "lavender" | "amber" | "navy" }> = ({ r, t = 1, children, style, radius = 24, pad = 22, tone = "white" }) => {
  const bg = { white: "linear-gradient(165deg,#FFFFFF 0%,#FBFAFE 100%)", lavender: "linear-gradient(165deg,#F4F0FC,#ECE6F8)", amber: "linear-gradient(165deg,#FFFBF6,#FBF1E6)", navy: `linear-gradient(160deg,#1D2442,${M.navy})` }[tone];
  return <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: radius, background: bg, boxShadow: shadowCard, padding: pad, boxSizing: "border-box", opacity: clamp01(t), transform: `translateY(${(1 - clamp01(t)) * 18}px) scale(${0.97 + 0.03 * clamp01(t)})`, transformOrigin: "50% 60%", overflow: "hidden", ...style }}>{children}</div>;
};
export const Chip: React.FC<{ icon: string; color: string; size?: number; bg?: string }> = ({ icon, color, size = 40, bg }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.32, background: bg ?? `${color}1F`, display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name={icon as IconName} size={size * 0.55} color={color} stroke={2} /></div>
);
export const Check: React.FC<{ t: number; size?: number; color?: string; fail?: boolean }> = ({ t, size = 26, color = M.green, fail }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="11" fill={fail ? M.amber : color} opacity={clamp01(t * 2)} />
    {fail ? <path d="M8 8l8 8M16 8l-8 8" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeDasharray="24" strokeDashoffset={24 * (1 - t)} />
      : <path d="M6.5 12.5l3.6 3.6L17.5 8.5" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="20" strokeDashoffset={20 * (1 - t)} />}
  </svg>
);

// ------------------------------------------------------------------ PurposeBasedFund (big: funding view · mini: living balance)
export const PurposeBasedFund: React.FC<{ k: FundKey; r: Rect; mini: number; t: number; funded: Cents; used: Cents; hi?: number; dim?: number; planned?: boolean }> = ({ k, r, mini, t, funded, used, hi = 0, dim = 0, planned }) => {
  const F = FUNDS.find((x) => x.key === k)!;
  const big = 1 - mini;
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: mix(24, 18, mini), background: "linear-gradient(165deg,#FFFFFF,#FBFAFE)", boxShadow: hi > 0 ? `0 0 0 ${3 * hi}px ${F.hue}, ${shadowCard}` : shadowCard, opacity: clamp01(t) * (1 - 0.55 * dim), transform: `scale(${0.94 + 0.06 * clamp01(t) + 0.03 * hi})`, overflow: "hidden" }}>
      {/* big */}
      <div style={{ position: "absolute", inset: 0, padding: 20, opacity: clamp01(big * 2 - 1), display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Chip icon={F.icon} color={F.hue} size={38} /><div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 22, color: M.charcoal, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{F.label}</div></div>
        <div>
          <Money c={funded} size={40} color={funded ? M.charcoal : "rgba(41,36,54,0.3)"} />
          <div style={{ fontFamily: font.ui, fontSize: 16, color: M.slate, marginTop: 2 }}>{funded >= F.plan ? "funded" : planned ? `planned · ${fmt(F.plan)}` : `of ${fmt(F.plan)} planned`}</div>
          <div style={{ position: "relative", height: 10, borderRadius: 5, marginTop: 10, border: `1.5px dashed ${F.hue}66`, boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: -1.5, top: -1.5, height: 10, width: `calc(${(funded / F.plan) * 100}% + 3px)`, borderRadius: 5, background: F.hue }} />
          </div>
        </div>
      </div>
      {/* mini */}
      <div style={{ position: "absolute", inset: 0, padding: "12px 14px", opacity: clamp01(mini * 2 - 1), display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 10, height: 10, borderRadius: 3, background: F.hue, transform: "rotate(45deg)" }} /><div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 18, color: M.charcoal }}>{F.short}</div></div>
        {k === "savings" || k === "children"
          ? <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}><Money c={used > 0 ? used : funded} size={27} /><span style={{ fontFamily: font.ui, fontSize: 14, color: used >= funded && used > 0 ? M.green : M.slate }}>{used >= funded && used > 0 ? "contributed" : "set aside"}</span></div>
          : <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}><Money c={funded - used} size={27} /><span style={{ fontFamily: font.ui, fontSize: 14, color: M.slate }}>left</span></div>}
        <div style={{ height: 6, borderRadius: 3, background: M.track, overflow: "hidden" }}><div style={{ height: 6, width: `${(used / F.plan) * 100}%`, background: F.hue }} /></div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ FinancialRoutingSystem: curved path + travelling token
const bez = (a: { x: number; y: number }, b: { x: number; y: number }, vert: boolean) => {
  const c1 = vert ? { x: a.x, y: mix(a.y, b.y, 0.55) } : { x: mix(a.x, b.x, 0.55), y: a.y };
  const c2 = vert ? { x: b.x, y: mix(a.y, b.y, 0.45) } : { x: mix(a.x, b.x, 0.45), y: b.y };
  return { d: `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`, at: (t: number) => { const s = 1 - t; return { x: s * s * s * a.x + 3 * s * s * t * c1.x + 3 * s * t * t * c2.x + t * t * t * b.x, y: s * s * s * a.y + 3 * s * s * t * c1.y + 3 * s * t * t * c2.y + t * t * t * b.y }; } };
};
export const Route: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; draw: number; token?: number; color?: string; vert?: boolean; opacity?: number; label?: string }> = ({ a, b, draw, token, color = M.lavender, vert = true, opacity = 1, label }) => {
  const z = bez(a, b, vert); const pt = token !== undefined ? z.at(clamp01(token)) : null; const len = 1400;
  return (
    <g opacity={opacity}>
      <path d={z.d} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={2} strokeDasharray={`${len}`} strokeDashoffset={len * (1 - clamp01(draw))} strokeLinecap="round" />
      {pt && token! > 0 && token! < 1 && (<g><circle cx={pt.x} cy={pt.y} r={9} fill={color} opacity={0.25} /><circle cx={pt.x} cy={pt.y} r={5} fill={color} />{label && <text x={pt.x + 12} y={pt.y - 10} fontFamily={font.display} fontWeight={600} fontSize={18} fill={M.charcoal}>{label}</text>}</g>)}
    </g>
  );
};

// ------------------------------------------------------------------ MonthlyFinancialTimeline
export const MonthlyFinancialTimeline: React.FC<{ day: number; t: number; marks: { day: number; tone: "lav" | "amber" | "green" | "blue" }[] }> = ({ day, t, marks }) => {
  const L = useLay(); const u = L.u;
  const x0 = (L.v ? 90 : 110) * u, x1 = L.W - (L.v ? 90 : 110) * u, y = L.H - (L.v ? 190 : 104) * u;
  const X = (d: number) => mix(x0, x1, (d - 1) / 29);
  const col = { lav: M.lavender, amber: M.amber, green: M.green, blue: M.blue };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: L.W, height: L.H, opacity: t, pointerEvents: "none" }}>
      <svg width={L.W} height={L.H} style={{ position: "absolute" }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={M.hair} strokeWidth={3 * u} strokeLinecap="round" />
        <line x1={x0} y1={y} x2={X(day)} y2={y} stroke={M.lavender} strokeWidth={3 * u} strokeLinecap="round" />
        {marks.map((m, i) => { const on = day >= m.day - 0.01; const c = col[m.tone]; return <g key={i}>{on && <circle cx={X(m.day)} cy={y} r={11 * u} fill={c} opacity={0.18} />}<circle cx={X(m.day)} cy={y} r={5 * u} fill={on ? c : "#FFFFFF"} stroke={on ? c : "rgba(41,36,54,0.25)"} strokeWidth={1.5 * u} /></g>; })}
        <circle cx={X(day)} cy={y} r={8 * u} fill={M.white} stroke={M.charcoal} strokeWidth={2.5 * u} />
      </svg>
      {[1, 7, 15, 21, 25, 30].map((d) => <div key={d} style={{ position: "absolute", left: X(d) - 40 * u, width: 80 * u, top: y + 18 * u, textAlign: "center", fontFamily: font.ui, fontWeight: Math.round(day) === d ? 700 : 500, fontSize: (L.v ? 19 : 16) * u, color: day >= d - 0.01 ? M.charcoal : "rgba(41,36,54,0.4)", ...tnum }}>Day {d}</div>)}
    </div>
  );
};

// ------------------------------------------------------------------ running ledger
export const RunningLedger: React.FC<{ received: Cents; handled: Cents; t: number }> = ({ received, handled, t }) => {
  const L = useLay(); const u = L.u;
  const items: [string, Cents, string][] = [["Received", received, M.charcoal], ["Handled", handled, M.green], ["Allocated, not yet used", received - handled, M.lavender]];
  const box = L.v ? { x: 80 * u, y: L.H - 335 * u, w: 920 * u } : { x: 110 * u, y: 690 * u, w: 760 * u };
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, display: "flex", justifyContent: "space-between", opacity: t }}>
      {items.map(([l, v, c], i) => (
        <div key={i}><div style={{ fontFamily: font.ui, fontSize: 16 * u, fontWeight: 600, letterSpacing: "0.08em", color: M.slate, textTransform: "uppercase" }}>{l}</div><Money c={v} size={34 * u} color={c} /></div>
      ))}
    </div>
  );
};

export const StateChip: React.FC<{ s: number }> = ({ s }) => {
  const S = [["Upcoming", M.slate, "rgba(41,36,54,0.06)"], ["Funded", M.lavender, "#F1ECFB"], ["Authorized", M.blue, M.blueMist], ["Paid · reconciled", M.green, M.greenMist]][Math.max(0, Math.min(3, s))];
  return <span style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 15, padding: "6px 12px", borderRadius: 20, color: S[1], background: S[2], whiteSpace: "nowrap" }}>{S[0]}</span>;
};

export const FiniumBrandReveal: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const L = useLay(); const u = L.u;
  const t = p(f, at, 16, ease.inOut); const letters = "finium".split("").map((_, i) => p(f, at + 4 + i * 2, 14));
  return (
    <AbsoluteFill style={{ opacity: t, background: `radial-gradient(ellipse 80% 60% at 50% 40%, #FFFFFF 0%, ${M.porcelain} 45%, ${M.lavenderSoft} 100%)`, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ transform: `translateY(${(1 - p(f, at + 4, 20)) * 20 * u}px)` }}><Wordmark size={(L.v ? 130 : 120) * u} color={M.charcoal} markBg={M.blue} markFg={M.white} letters={letters} mark={p(f, at + 2, 16)} /></div>
      <div style={{ marginTop: 40 * u, textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: (L.v ? 52 : 46) * u, lineHeight: 1.12, letterSpacing: "-0.035em", color: M.charcoal, opacity: p(f, at + 14, 14) }}>Let your money work for you.<br /><span style={{ color: M.lavender }}>Not the other way around.</span></div>
      <div style={{ marginTop: 34 * u, fontFamily: font.display, fontWeight: 600, fontSize: 30 * u, color: M.blue, opacity: p(f, at + 24, 12) }}>finium.si</div>
    </AbsoluteFill>
  );
};
export { FinMark };
