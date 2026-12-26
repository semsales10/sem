import React from "react";
import { font } from "../film/tokens";
import { clamp01 } from "../film/motion";
import { Icon, IconChip, type IconName } from "../film/components/Icon";
import { CheckDisc } from "../film/components/ui";
import { FinMark } from "../film/components/brand";
import { K, SHADOW, SHADOW_LOW } from "../purpose/components";
import type { TaskId } from "./tasks";

export { BrandEndCard, ClipHeadline as KineticHeadline, FinancialFlowPath, FlowParticle } from "../purpose/components";
export { K };
export type Box = { x: number; y: number; w: number; h: number };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

export const Tx: React.FC<{ s: number; size: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, size, w = 600, c = K.charcoal, children, style }) => (
  <div style={{ fontFamily: font.ui, fontSize: size * s, fontWeight: w, color: c, whiteSpace: "nowrap", lineHeight: 1.2, ...style }}>{children}</div>
);
const Pill: React.FC<{ s: number; c: string; bg: string; icon?: IconName; t?: number; children: React.ReactNode }> = ({ s, c, bg, icon, t = 1, children }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 * s, height: 28 * s, padding: `0 ${11 * s}px`, borderRadius: 999, background: bg, color: c, fontFamily: font.ui, fontSize: 14.5 * s, fontWeight: 700, whiteSpace: "nowrap", opacity: t, flexShrink: 0 }}>
    {icon ? <Icon name={icon} size={14 * s} color={c} stroke={2.4} /> : null}
    {children}
  </span>
);

/** Small cadence marker: the task comes back. */
export const RecurringTaskIndicator: React.FC<{ s: number; label: string; spin?: number; color?: string; t?: number }> = ({ s, label, spin = 0, color = K.lavDeep, t = 1 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 6 * s, opacity: t }}>
    <div style={{ transform: `rotate(${spin * 360}deg)`, display: "flex" }}><Icon name="refresh" size={14 * s} color={color} stroke={2.4} /></div>
    <Tx s={s} size={14.5} w={650} c={color}>{label}</Tx>
  </div>
);

// ---------------------------------------------------------------- internal task animations (scene 2)
const Row: React.FC<{ s: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, children, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 * s, height: 30 * s, ...style }}>{children}</div>
);
const Spin: React.FC<{ s: number; k: number }> = ({ s, k }) =>
  k >= 1 ? <CheckDisc size={20 * s} fill={1} draw={1} color={K.emerald} outline="transparent" /> : <div style={{ width: 20 * s, height: 20 * s, borderRadius: "50%", border: `3px solid ${K.blueMist}`, borderTopColor: K.blue, boxSizing: "border-box", transform: `rotate(${k * 900}deg)` }} />;

export const TaskDetail: React.FC<{ id: TaskId; s: number; k: number; w: number }> = ({ id, s, k, w }) => {
  const st = (a: number, d: number) => clamp01((k - a) / d);
  switch (id) {
    case "balances":
      return (
        <div>
          {["Checking", "Savings"].map((n, i) => (
            <Row key={n} s={s}>
              <Spin s={s} k={st(0.15 + i * 0.2, 0.45)} />
              <Tx s={s} size={15.5} w={600}>{n}</Tx>
              <Tx s={s} size={14.5} w={600} c={K.slate} style={{ marginLeft: "auto" }}>{st(0.15 + i * 0.2, 0.45) >= 1 ? "Updated" : "Refreshing"}</Tx>
            </Row>
          ))}
        </div>
      );
    case "transactions": {
      const scan = st(0, 0.9) * 3;
      return (
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: -8 * s, right: -8 * s, top: Math.min(2, Math.floor(scan)) * 24 * s, height: 24 * s, borderRadius: 8 * s, background: "rgba(66,104,255,0.07)", opacity: scan < 3 ? 1 : 0 }} />
          {["Grocery store", "Pharmacy", "Coffee shop"].map((n, i) => (
            <Row key={n} s={s} style={{ height: 24 * s, position: "relative" }}>
              <span style={{ width: 6 * s, height: 6 * s, borderRadius: "50%", background: scan > i + 0.8 ? K.emerald : "rgba(41,36,54,0.2)" }} />
              <Tx s={s} size={14.5} w={600} c={scan > i + 0.8 ? K.charcoal : K.slate}>{n}</Tx>
              <Tx s={s} size={13.5} w={650} c={K.emerald} style={{ marginLeft: "auto", opacity: scan > i + 0.8 ? 1 : 0 }}>Reviewed</Tx>
            </Row>
          ))}
        </div>
      );
    }
    case "bills": {
      const d = st(0.25, 0.3);
      return (
        <Row s={s} style={{ height: 56 * s }}>
          <Tx s={s} size={15.5} w={600}>Electricity bill</Tx>
          <div style={{ marginLeft: "auto", transform: `translateY(${(1 - d) * -24 * s}px)`, opacity: d }}>
            <Pill s={s} c={K.blue} bg={K.blueMist} icon="calendar">Due June 14</Pill>
          </div>
        </Row>
      );
    }
    case "categorize": {
      const flip = st(0.3, 0.25);
      return (
        <Row s={s} style={{ height: 56 * s }}>
          <Tx s={s} size={15.5} w={600}>Coffee shop</Tx>
          <div style={{ marginLeft: "auto", position: "relative", height: 28 * s, width: 150 * s }}>
            <div style={{ position: "absolute", right: 0, opacity: 1 - flip, transform: `translateY(${flip * -14 * s}px)` }}><Pill s={s} c={K.slate} bg="rgba(41,36,54,0.06)">Uncategorized</Pill></div>
            <div style={{ position: "absolute", right: 0, opacity: flip, transform: `translateY(${(1 - flip) * 14 * s}px)` }}><Pill s={s} c={K.lavDeep} bg={K.lavSoft} icon="check">Dining</Pill></div>
          </div>
        </Row>
      );
    }
    case "savings": {
      const a = 0.32 + 0.24 * st(0.2, 0.5);
      return (
        <div style={{ paddingTop: 6 * s }}>
          <div style={{ height: 10 * s, borderRadius: 6 * s, background: K.track, overflow: "hidden" }}>
            <div style={{ width: `${a * 100}%`, height: "100%", borderRadius: 6 * s, background: K.emerald }} />
          </div>
          <Row s={s} style={{ marginTop: 6 * s }}>
            <Tx s={s} size={14.5} w={600} c={K.slate}>Savings allocation</Tx>
            <Tx s={s} size={14.5} w={650} c={K.emerald} style={{ marginLeft: "auto", opacity: st(0.6, 0.15) }}>Updated</Tx>
          </Row>
        </div>
      );
    }
    case "subs": {
      const n = st(0.2, 0.3);
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 * s, padding: `${8 * s}px ${12 * s}px`, borderRadius: 12 * s, background: "#F6F4FB", transform: `translateY(${(1 - n) * 20 * s}px) scale(${0.95 + 0.05 * n})`, opacity: n }}>
          <Icon name="clock" size={16 * s} color={K.lavDeep} stroke={2.2} />
          <Tx s={s} size={14.5} w={600}>Streaming plan renews in 3 days</Tx>
        </div>
      );
    }
    case "debt": {
      const sw = st(0.3, 0.35);
      const e = sw * sw * (3 - 2 * sw);
      return (
        <div style={{ position: "relative", height: 60 * s }}>
          {[["Loan payment", "Due 20th"], ["Card payment", "Due 12th"]].map(([n, d], i) => (
            <Row key={n} s={s} style={{ position: "absolute", left: 0, right: 0, top: (i === 0 ? e : 1 - e) * 30 * s }}>
              <span style={{ width: 6 * s, height: 6 * s, borderRadius: "50%", background: K.lav }} />
              <Tx s={s} size={14.5} w={600}>{n}</Tx>
              <Tx s={s} size={14} w={600} c={K.slate} style={{ marginLeft: "auto" }}>{d}</Tx>
            </Row>
          ))}
        </div>
      );
    }
    case "plans": {
      const m = st(0.2, 0.5);
      const W = w, H = 44 * s;
      const pts = [0, 0.25, 0.5, 0.75, 1].map((x, i) => [x * W, H * (0.8 - i * 0.12 * (1 - m) - (i > 2 ? 0.12 * m * (i - 2) : 0) - i * 0.08 * m)]);
      return (
        <div>
          <svg width={W} height={H} style={{ overflow: "visible", display: "block" }}>
            <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={K.lavDeep} strokeWidth={2.4 * s} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={pts[4][0]} cy={pts[4][1]} r={4.5 * s} fill={K.lavDeep} />
          </svg>
          <Tx s={s} size={14} w={650} c={K.lavDeep} style={{ marginTop: 4 * s, opacity: st(0.6, 0.2) }}>Plan adjusted</Tx>
        </div>
      );
    }
  }
};

// ---------------------------------------------------------------- cards
/** One task object. Height decides its form: chip (calendar), row (checklist) or card with internal animation. */
export const FinancialTaskCard: React.FC<{
  b: Box; s: number; t: number; icon: IconName; title: string; title2?: string; mix?: number; cadence?: string; done: number;
  detail?: React.ReactNode; tone?: "task" | "decision" | "admin"; opacity?: number; glow?: number; spin?: number; showCheck?: boolean;
}> = ({ b, s, t, icon, title, title2, mix = 0, cadence, done, detail, tone = "task", opacity = 1, glow = 0, spin = 0, showCheck = true }) => {
  const chip = b.h < 100 * s;
  const detailK = clamp01((b.h - 140 * s) / (30 * s));
  const iconS = (chip ? 32 : 44) * s;
  const dec = tone === "decision", adm = tone === "admin";
  return (
    <div style={{
      position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: (chip ? 16 : 22) * s,
      background: adm ? "rgba(255,255,255,0.86)" : K.white, border: `1px solid ${dec ? "rgba(111,88,174,0.28)" : K.border}`,
      boxShadow: `${chip ? SHADOW_LOW : SHADOW}${glow > 0 ? `, 0 0 0 ${2.5 * glow}px ${K.lav}` : ""}`,
      padding: `${(chip ? 0 : 14) * s}px ${(chip ? 14 : 20) * s}px`, display: "flex", flexDirection: "column", justifyContent: chip || detailK === 0 ? "center" : "flex-start",
      opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 26 * s}px) scale(${0.94 + 0.06 * t})`, overflow: "hidden",
    }}>
      {dec ? <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 5 * s, background: K.lavDeep }} /> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 12 * s, minHeight: iconS }}>
        <IconChip name={icon} size={iconS} bg={dec ? "#ECE6F8" : adm ? "rgba(41,36,54,0.06)" : K.lavSoft} fg={dec ? K.lavDeep : adm ? K.slate : K.lavDeep} radius={(chip ? 10 : 13) * s} />
        <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
          <div style={{ position: "relative", height: (chip ? 20 : 25) * s }}>
            <div style={{ position: "absolute", inset: 0, opacity: 1 - mix }}><Tx s={s} size={chip ? 16.5 : 20} w={650} c={adm ? "#4A4458" : K.charcoal}>{title}</Tx></div>
            {title2 ? <div style={{ position: "absolute", inset: 0, opacity: mix }}><Tx s={s} size={chip ? 16.5 : 20} w={650} c={adm ? "#4A4458" : K.charcoal}>{title2}</Tx></div> : null}
          </div>
          {cadence && !chip ? <div style={{ marginTop: 4 * s }}><RecurringTaskIndicator s={s} label={cadence} spin={spin} color={adm ? K.slate : K.lavDeep} /></div> : null}
        </div>
        {showCheck ? (done > 0 ? <CheckDisc size={(chip ? 22 : 28) * s} fill={done} draw={done} color={K.emerald} outline="transparent" /> : <div style={{ width: (chip ? 22 : 28) * s, height: (chip ? 22 : 28) * s, borderRadius: "50%", border: `2px solid rgba(41,36,54,0.16)`, boxSizing: "border-box", flexShrink: 0 }} />) : null}
      </div>
      {detail && detailK > 0 ? <div style={{ marginTop: 14 * s, opacity: detailK, paddingLeft: 2 * s }}>{detail}</div> : null}
    </div>
  );
};

export const NotificationCard: React.FC<{ b: Box; s: number; t: number; icon: IconName; title: string; sub: string; opacity?: number; dy?: number }> = ({ b, s, t, icon, title, sub, opacity = 1, dy = 0 }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y + dy, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 20 * s, background: "rgba(255,255,255,0.92)", border: `1px solid ${K.border}`, boxShadow: SHADOW, display: "flex", alignItems: "center", gap: 12 * s, padding: `0 ${16 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateX(${(1 - t) * 60 * s}px)` }}>
    <IconChip name={icon} size={38 * s} bg={K.blueMist} fg={K.blue} radius={11 * s} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Tx s={s} size={16.5} w={650}>{title}</Tx>
      <Tx s={s} size={14} w={550} c={K.slate} style={{ marginTop: 2 * s }}>{sub}</Tx>
    </div>
    <Tx s={s} size={13.5} w={650} c={K.slate}>now</Tx>
  </div>
);

export const AnimatedChecklist: React.FC<{ b: Box; s: number; t: number; doneCount: number; total: number; opacity?: number }> = ({ b, s, t, doneCount, total, opacity = 1 }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 30 * s, background: "rgba(255,255,255,0.55)", border: `1px solid rgba(255,255,255,0.9)`, boxShadow: "0 40px 90px -50px rgba(60,40,110,0.35)", padding: `${22 * s}px ${26 * s}px`, opacity: clamp01(t * 1.5) * opacity }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Tx s={s} size={15} w={700} c={K.slate} style={{ letterSpacing: "0.1em", textTransform: "uppercase" }}>Money tasks · this week</Tx>
      <Tx s={s} size={15.5} w={650} c={K.lavDeep}>{doneCount} of {total} done</Tx>
    </div>
  </div>
);

/** One month of the recurring calendar: label, rail, and a cadence marker. */
export const CalendarTimeline: React.FC<{ x: number; y: number; w: number; s: number; t: number; label: string; spin: number; opacity?: number }> = ({ x, y, w, s, t, label, spin, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", alignItems: "center", gap: 14 * s, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 16 * s}px)` }}>
    <div style={{ fontFamily: font.display, fontSize: 30 * s, fontWeight: 600, letterSpacing: "-0.03em", color: K.charcoal }}>{label}</div>
    <div style={{ flex: 1, height: 1.5, background: "rgba(111,88,174,0.25)", transformOrigin: "0 50%", transform: `scaleX(${t})` }} />
    <RecurringTaskIndicator s={s} label="Repeats" spin={spin} />
  </div>
);

export const GroupHeader: React.FC<{ x: number; y: number; w: number; s: number; t: number; title: string; sub: string; color: string; opacity?: number }> = ({ x, y, w, s, t, title, sub, color, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", alignItems: "baseline", justifyContent: "space-between", opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 14 * s}px)` }}>
    <Tx s={s} size={16} w={700} c={color} style={{ letterSpacing: "0.1em", textTransform: "uppercase" }}>{title}</Tx>
    <Tx s={s} size={15.5} w={600} c={K.slate}>{sub}</Tx>
  </div>
);

/** Restrained coordination hub (concept). Information flows in; nothing is executed. */
export const FinancialWorkflowHub: React.FC<{ cx: number; cy: number; size: number; s: number; t: number; frame: number; opacity?: number }> = ({ cx, cy, size, s, t, frame, opacity = 1 }) => (
  <div style={{ position: "absolute", left: cx - size * 2, top: cy - size * 2, width: size * 4, height: size * 4, opacity: clamp01(t * 1.5) * opacity }}>
    <svg width={size * 4} height={size * 4} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <circle cx={size * 2} cy={size * 2} r={size * 1.05 * (0.8 + 0.2 * t)} fill="rgba(255,255,255,0.7)" stroke="rgba(145,121,203,0.4)" strokeWidth={1.4} />
      <circle cx={size * 2} cy={size * 2} r={size * 1.45} fill="none" stroke="rgba(145,121,203,0.32)" strokeWidth={1.2} strokeDasharray="3 7" transform={`rotate(${frame * 0.4} ${size * 2} ${size * 2})`} />
    </svg>
    <div style={{ position: "absolute", left: size * 2 - size * 0.42, top: size * 2 - size * 0.42 }}><FinMark size={size * 0.84} /></div>
    <div style={{ position: "absolute", left: -size * 2, width: size * 8, top: size * 3.55, textAlign: "center" }}>
      <Tx s={s} size={15} w={650} c={K.slate}>Coordination · Finium concept, in development</Tx>
    </div>
  </div>
);

/** Large metric with its source beside it. `pending` shows an amber tag until the figure is reconfirmed at the original source. */
export const VerifiedResearchCallout: React.FC<{ b: Box; s: number; t: number; frame: number; at: number; value: number; claim: string; source: string; pending: boolean; stacked: boolean; opacity?: number }> = ({ b, s, t, frame, at, value, claim, source, pending, stacked, opacity = 1 }) => {
  const count = Math.round(value * (1 - Math.pow(1 - clamp01((frame - at - 4) / 24), 3)));
  const claimT = clamp01((frame - at - 10) / 14), srcT = clamp01((frame - at - 22) / 12);
  const metric = (
    <div style={{ fontFamily: font.display, fontSize: 112 * s, fontWeight: 600, letterSpacing: "-0.05em", color: K.lavDeep, lineHeight: 0.95, fontVariantNumeric: "tabular-nums", minWidth: stacked ? undefined : 230 * s }}>{count}%</div>
  );
  return (
    <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, boxSizing: "border-box", borderRadius: 26 * s, background: "rgba(255,255,255,0.9)", border: `1px solid ${K.border}`, boxShadow: SHADOW, padding: `${24 * s}px ${28 * s}px`, opacity: clamp01(t * 1.6) * opacity, transform: `translateY(${(1 - t) * 30 * s}px)` }}>
      {pending ? (
        <div style={{ position: "absolute", right: 20 * s, top: 18 * s }}>
          <Pill s={s} c="#A4610F" bg="#FBF0E1" icon="clock">Source verification pending</Pill>
        </div>
      ) : null}
      <div style={{ display: "flex", flexDirection: stacked ? "column" : "row", alignItems: stacked ? "flex-start" : "center", gap: (stacked ? 10 : 22) * s, marginTop: pending ? (stacked ? 34 : 22) * s : 0 }}>
        {metric}
        <div style={{ overflow: "hidden", paddingBottom: 4 * s }}>
          <Tx s={s} size={23} w={650} style={{ whiteSpace: "normal", lineHeight: 1.25, transform: `translateY(${(1 - claimT) * 100}%)`, opacity: claimT }}>{claim}</Tx>
        </div>
      </div>
      <div style={{ opacity: srcT }}><SourceAttribution s={s} text={source} style={{ marginTop: 16 * s, borderTop: `1px solid ${K.border}`, paddingTop: 12 * s }} /></div>
    </div>
  );
};
export const SourceAttribution: React.FC<{ s: number; text: string; dark?: boolean; style?: React.CSSProperties }> = ({ s, text, dark, style }) => (
  <div style={{ marginTop: 12 * s, display: "flex", alignItems: "center", gap: 8 * s, ...style }}>
    <Icon name="book" size={16 * s} color={dark ? "rgba(255,255,255,0.8)" : K.slate} stroke={2.2} />
    <Tx s={s} size={16.5} w={600} c={dark ? "rgba(255,255,255,0.8)" : K.slate} style={{ whiteSpace: "normal", lineHeight: 1.3 }}>{text}</Tx>
  </div>
);

export const EducationalDisclosure: React.FC<{ W: number; y: number; s: number; dark: boolean; twoLine: boolean }> = ({ W, y, s, dark, twoLine }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: font.ui, fontSize: 18 * s, fontWeight: 550, lineHeight: 1.35, color: dark ? "rgba(255,255,255,0.8)" : "rgba(41,36,54,0.62)" }}>
    Statistics are cited on screen with their sources. Task examples are fictional.{twoLine ? <br /> : " "}Finium Personal is a product concept in development.
  </div>
);
