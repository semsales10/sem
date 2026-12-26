import React from "react";
import { interpolate } from "remotion";
import { font } from "../film/tokens";
import { clamp01, ease } from "../film/motion";
import { Icon, type IconName } from "../film/components/Icon";
import { FinMark } from "../film/components/brand";
import { P as P0, SH, SH_LOW, Tx, lerp, lerpBox, type Box } from "../workload40/components";
import { BrandEndCard, KineticHeadline, FinancialFlowPath, FlowParticle } from "../workload/components";
import { fmt } from "../tracking/money";

export { BrandEndCard, KineticHeadline, Tx, lerp, lerpBox, SH };
export type { Box };
export const P = { ...P0, navy: "#0E1330", navy2: "#18204A", ok: "#5A8F7B", pendC: "#9A6A22" };
export const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.inOut) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const sm = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const SW = 960, SH_ = 740; // stage design size

// ---------------------------------------------------------------- illustrated states (never "executed")
export type State = "Identified" | "Organized" | "Prepared" | "Proposed" | "Planned" | "Awaiting approval" | "Awaiting review";
const STATE_STYLE: Record<State, { c: string; bg: string; border?: string; icon: IconName }> = {
  Identified: { c: "#5D5670", bg: "#EFECF5", icon: "sparkle" },
  Organized: { c: P0.lavDeep, bg: "#ECE6FB", icon: "folder" },
  Prepared: { c: "#FFFFFF", bg: P0.lavDeep, icon: "check" },
  Proposed: { c: "#6D5AA8", bg: "#FFFFFF", border: "1.5px dashed #A996DD", icon: "sparkle" },
  Planned: { c: "#FFFFFF", bg: "#7A5FD0", icon: "target" },
  "Awaiting approval": { c: "#8A5D1A", bg: "#F7EEDF", border: "1.5px solid #E6C79A", icon: "clock" },
  "Awaiting review": { c: "#8A5D1A", bg: "#F7EEDF", border: "1.5px solid #E6C79A", icon: "clock" },
};
export const StatePill: React.FC<{ state: State; size?: number; o?: number }> = ({ state, size = 15, o = 1 }) => {
  const st = STATE_STYLE[state];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.4, height: size * 1.9, padding: `0 ${size * 0.75}px`, borderRadius: 999, background: st.bg, border: st.border, color: st.c, fontFamily: font.ui, fontSize: size, fontWeight: 750, whiteSpace: "nowrap", opacity: o, boxSizing: "border-box" }}>
      <Icon name={st.icon} size={size * 0.95} color={st.c} stroke={2.4} />{state}
    </span>
  );
};
const Pill: React.FC<{ c: string; bg: string; icon?: IconName; size?: number; border?: string; children: React.ReactNode; o?: number }> = ({ c, bg, icon, size = 15, border, children, o = 1 }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: size * 1.9, padding: `0 ${size * 0.75}px`, borderRadius: 999, background: bg, border, color: c, fontFamily: font.ui, fontSize: size, fontWeight: 700, whiteSpace: "nowrap", opacity: o, boxSizing: "border-box" }}>
    {icon ? <Icon name={icon} size={size * 0.95} color={c} stroke={2.4} /> : null}{children}
  </span>
);
const Chip: React.FC<{ icon: IconName; c?: string; bg?: string; size?: number }> = ({ icon, c = P.lavDeep, bg = P.lavSoft, size = 40 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.3, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name={icon} size={size * 0.5} color={c} stroke={2.2} /></div>
);
const Abs: React.FC<{ b: Box; o?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ b, o = 1, style, children }) => (
  <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, opacity: o, ...style }}>{children}</div>
);
const Note: React.FC<{ icon: IconName; text: string; o: number }> = ({ icon, text, o }) => (
  <Abs b={{ x: 40, y: 664, w: 880, h: 48 }} o={o} style={{ display: "flex", alignItems: "center", gap: 12, borderRadius: 14, background: "#F6F4FA", padding: "0 18px", boxSizing: "border-box" }}>
    <Icon name={icon} size={18} color={P.slate} stroke={2.3} /><Tx s={1} size={16} w={650} c={P.slate}>{text}</Tx>
  </Abs>
);

// ---------------------------------------------------------------- ResponsibilityCounter
export const ResponsibilityCounter: React.FC<{ x: number; y: number; s: number; active: number; lit: number; dark?: number; o?: number }> = ({ x, y, s, active, lit, dark = 0, o = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 14 * s, opacity: o }}>
    <Tx s={s} size={15} w={800} c={dark > 0.5 ? "rgba(255,255,255,0.8)" : P.lavDeep} style={{ letterSpacing: "0.1em", fontVariantNumeric: "tabular-nums" }}>{active > 0 ? `0${active} / 05` : "05"}</Tx>
    <div style={{ display: "flex", gap: 6 * s }}>
      {[1, 2, 3, 4, 5].map((k) => (
        <div key={k} style={{ width: (k === active ? 34 : 16) * s, height: 6 * s, borderRadius: 3 * s, background: k <= lit ? (k === active ? P.lavDeep : dark > 0.5 ? "rgba(255,255,255,0.75)" : "#C7BBE8") : dark > 0.5 ? "rgba(255,255,255,0.18)" : "#E4DFEE" }} />
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- task cards (compact ↔ open stage)
export const TASKS: { icon: IconName; short: string; title: string }[] = [
  { icon: "receipt", short: "Transactions", title: "Transaction organizer" },
  { icon: "refresh", short: "Recurring", title: "Recurring expense finder" },
  { icon: "calendar", short: "Bills", title: "Bill preparation" },
  { icon: "piggy", short: "Savings goals", title: "Goal allocation" },
  { icon: "cart", short: "Purchases", title: "Purchase comparison" },
];

/** A responsibility card that lives in one system: compact node, or opened as the stage with its demonstration. */
export const TaskCard: React.FC<{ b: Box; i: number; open: number; state?: State; stateO?: number; frame: number; glow?: number; o?: number; children?: React.ReactNode }> = ({ b, i, open, state, stateO = 1, glow = 0, o = 1, children }) => {
  const t = TASKS[i];
  const k = b.w / SW;
  const cs = Math.min(b.h / 120, b.w / 220);
  return (
    <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, opacity: o, borderRadius: lerp(20 * cs, 30 * k, open), background: P.white, border: `1px solid ${P.line}`, boxShadow: glow ? `0 0 0 ${8 * glow}px rgba(145,121,203,0.16), ${SH}` : open > 0.3 ? SH : SH_LOW, overflow: "hidden" }}>
      {open < 1 ? (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 * cs, opacity: 1 - sm(open * 2.5) }}>
          <Chip icon={t.icon} size={38 * cs} />
          <Tx s={cs} size={17} w={750}>{t.short}</Tx>
          {state && b.h > 100 ? <StatePill state={state} size={11.5 * cs} o={stateO} /> : null}
        </div>
      ) : null}
      {open > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH_, transform: `scale(${k})`, transformOrigin: "0 0", opacity: sm((open - 0.45) / 0.5) }}>
          <div style={{ position: "absolute", left: 40, top: 28, right: 40, display: "flex", alignItems: "center", gap: 14 }}>
            <Chip icon={t.icon} size={44} />
            <Tx s={1} size={23} w={750}>{t.title}</Tx>
            <div style={{ flex: 1 }} />
            {state ? <StatePill state={state} o={stateO} /> : null}
            <Pill c={P.slate} bg="#F3F1F7" size={13}>Fictional data</Pill>
          </div>
          {children}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- 1 · TransactionClassificationCard
const TX1 = [
  { name: "Grocery Market", sub: "Card · Jun 2", amt: 6420, cat: 0 },
  { name: "Northline Internet", sub: "Card · Jun 3", amt: 5500, cat: 1 },
  { name: "Bistro Verde", sub: "Card · Jun 4", amt: 3850, cat: 2 },
];
const CATS: [string, IconName][] = [["Groceries", "cart"], ["Utilities", "wifi"], ["Dining", "receipt"]];
export const classifyState = (t: number): State => (t < 50 ? "Identified" : "Organized");
export const TransactionClassificationCard: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const bucketT = kk(t, 26, 16);
  return (
    <>
      {CATS.map(([n, ic], j) => (
        <Abs key={n} b={{ x: 40 + j * 300, y: 390, w: 280, h: 250 }} o={bucketT} style={{ borderRadius: 20, background: "#FAF8FE", border: `1.5px dashed ${bucketT > 0.9 ? "#CFC4EE" : P.line}` }}>
          <div style={{ position: "absolute", left: 18, top: 16, display: "flex", alignItems: "center", gap: 8 }}><Icon name={ic} size={18} color={P.lavDeep} stroke={2.3} /><Tx s={1} size={17} w={750}>{n}</Tx></div>
        </Abs>
      ))}
      {TX1.map((r, i) => {
        const g = kk(t, 36 + i * 6, 26);
        const from: Box = { x: 40, y: 116 + i * 84, w: 880, h: 70 };
        const to: Box = { x: 40 + r.cat * 300 + 14, y: 390 + 60, w: 252, h: 64 };
        const b = lerpBox(from, to, g);
        const appear = kk(t, i * 4, 12, ease.out);
        return (
          <Abs key={r.name} b={b} o={appear} style={{ borderRadius: 16, background: P.white, border: `1px solid ${P.line}`, boxShadow: SH_LOW, display: "flex", alignItems: "center", gap: lerp(12, 8, g), padding: `0 ${lerp(16, 14, g)}px`, boxSizing: "border-box" }}>
            {g < 0.5 ? <span style={{ opacity: 1 - g * 2 }}><Chip icon={CATS[r.cat][1]} size={34} c={P.slate} bg="#F3F1F7" /></span> : null}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Tx s={1} size={lerp(17, 15, g)} w={700}>{r.name}</Tx>
              {g < 0.6 ? <Tx s={1} size={13.5} w={600} c={P.slate} style={{ opacity: 1 - g / 0.6 }}>{r.sub}</Tx> : null}
            </div>
            {g < 0.4 ? <span style={{ opacity: kk(t, 14 + i * 4, 10) * (1 - g / 0.4) }}><Pill c={P.lavDeep} bg={P.lavSoft} icon="sparkle" size={13}>{CATS[r.cat][0]}</Pill></span> : null}
            <Tx s={1} size={lerp(17, 15, g)} w={750} style={{ fontVariantNumeric: "tabular-nums" }}>−{fmt(r.amt)}</Tx>
          </Abs>
        );
      })}
      <Abs b={{ x: 40, y: 150, w: 880, h: 150 }} o={kk(t, 66, 14)} style={{ borderRadius: 22, background: "#FAF8FE", border: `1px solid ${P.line}`, display: "flex", alignItems: "center", gap: 20, padding: "0 28px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: font.display, fontSize: 84, fontWeight: 600, letterSpacing: "-0.04em", color: P.lavDeep }}>3</div>
        <div style={{ flex: 1 }}><Tx s={1} size={22} w={750}>transactions organized</Tx><Tx s={1} size={16} w={600} c={P.slate} style={{ marginTop: 6 }}>into 3 categories · records only</Tx></div>
        <StatePill state="Organized" />
      </Abs>
      {/* review / correction affordance */}
      <Abs b={{ x: 40 + 2 * 300 + 14, y: 528, w: 252, h: 96 }} o={kk(t, 76, 12)} style={{ borderRadius: 14, background: P.white, border: `1.5px solid ${P.lav}`, boxShadow: `0 0 0 ${4 + 2 * Math.sin(frame / 6)}px rgba(145,121,203,0.12)`, padding: "10px 14px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="refresh" size={15} color={P.lavDeep} stroke={2.4} /><Tx s={1} size={14.5} w={750} c={P.lavDeep}>Change category</Tx></div>
        <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
          <Pill c={P.white} bg={P.lavDeep} icon="check" size={12}>Dining</Pill>
          <Pill c={P.slate} bg="#F3F1F7" size={12}>Entertainment</Pill>
        </div>
      </Abs>
      <Note icon="eyeOff" text="Categorizing records only — no money is moved. You can review any category." o={kk(t, 62, 14)} />
    </>
  );
};

// ---------------------------------------------------------------- 2 · RecurringSubscriptionCard
const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug"];
export const recurringState = (t: number): State => (t < 70 ? "Identified" : "Awaiting review");
export const RecurringSubscriptionCard: React.FC<{ t: number; frame: number }> = ({ t }) => {
  const m = kk(t, 12, 26);
  const c = kk(t, 60, 24);
  const xs = MONTHS.map((_, k) => 110 + k * 148);
  const axisT = kk(t, 14, 20);
  return (
    <>
      <svg width={SW} height={SH_} style={{ position: "absolute", inset: 0 }}>
        <line x1={70} x2={70 + 820 * axisT} y1={334} y2={334} stroke={P.line} strokeWidth={3} strokeLinecap="round" />
        {MONTHS.map((mo, k) => <text key={mo} x={xs[k]} y={384} textAnchor="middle" fontFamily={font.ui} fontSize={15} fontWeight={650} fill={P.slate} opacity={axisT}>{mo}</text>)}
        <path d={`M ${xs[0]} 290 Q ${xs[1]} 236 ${xs[2]} 290 T ${xs[5]} 290`} fill="none" stroke={P.lav} strokeWidth={2} strokeDasharray="5 7" opacity={kk(t, 44, 14) * (1 - c * 0.6)} />
      </svg>
      {[3, 4, 5].map((k) => (
        <Abs key={k} b={{ x: xs[k] - 32, y: 302, w: 64, h: 64 }} o={kk(t, 38 + (k - 3) * 4, 12) * (1 - 0.5 * c)} style={{ borderRadius: 16, border: `2px dashed #CFC4EE`, background: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Tx s={1} size={13} w={700} c={P.slate}>$15?</Tx>
        </Abs>
      ))}
      {[0, 1, 2].map((i) => {
        const row: Box = { x: 40, y: 116 + i * 60, w: 880, h: 52 };
        const marker: Box = { x: xs[i] - 32, y: 302, w: 64, h: 64 };
        const card: Box = { x: 180 + i * 6, y: 436 + i * 4, w: 600, h: 180 };
        const b = c > 0 ? lerpBox(marker, card, c) : lerpBox(row, marker, m);
        return (
          <Abs key={i} b={b} o={kk(t, i * 3, 10, ease.out) * (c > 0 && i < 2 ? 1 - c : 1)} style={{ borderRadius: lerp(14, 18, m), background: P.white, border: `1.5px solid ${m > 0.5 ? P.lav : P.line}`, boxShadow: SH_LOW, overflow: "hidden" }}>
            {m < 0.5 ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, height: "100%", padding: "0 16px", opacity: 1 - m * 2 }}>
                <Icon name="tv" size={20} color={P.slate} stroke={2.2} /><Tx s={1} size={16} w={700} style={{ flex: 1 }}>Streaming service</Tx>
                <Tx s={1} size={14} w={600} c={P.slate}>{MONTHS[i]} 3</Tx><Tx s={1} size={16} w={750}>−$15.00</Tx>
              </div>
            ) : c < 0.5 ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", opacity: m * 2 - 1 }}>
                <Icon name="tv" size={20} color={P.lavDeep} stroke={2.2} /><Tx s={1} size={13} w={800}>$15</Tx>
              </div>
            ) : null}
          </Abs>
        );
      })}
      {/* consolidated recurring obligation */}
      <Abs b={{ x: 192, y: 444, w: 600, h: 180 }} o={sm((c - 0.6) / 0.4)} style={{ padding: "22px 26px", boxSizing: "border-box" }}>
        <Pill c={P.lavDeep} bg={P.lavSoft} icon="refresh" size={14}>Potential recurring expense detected</Pill>
        <Tx s={1} size={27} w={800} style={{ marginTop: 14 }}>Streaming subscription — $15/month</Tx>
        <div style={{ display: "flex", gap: 10, marginTop: 16, alignItems: "center", opacity: kk(t, 80, 12) }}>
          <Pill c={P.charcoal} bg={P.white} border={`1.5px solid ${P.line}`} icon="check" size={13}>Confirm</Pill>
          <Pill c={P.charcoal} bg={P.white} border={`1.5px solid ${P.line}`} icon="x" size={13}>Not recurring</Pill>
          <Tx s={1} size={14} w={650} c={P.pendC}>Your review</Tx>
        </div>
      </Abs>
      <Note icon="eyeOff" text="Detection only — nothing is cancelled or changed." o={kk(t, 70, 14)} />
    </>
  );
};

// ---------------------------------------------------------------- 3 · BillPreparationCard
const BILLS = [{ name: "Rent", due: "Due Jun 1 · upcoming", cents: 90000, icon: "home" as IconName }, { name: "Internet", due: "Due Jun 6 · upcoming", cents: 5500, icon: "wifi" as IconName }];
const BILL_TOTAL = BILLS.reduce((a, b) => a + b.cents, 0);
if (BILL_TOTAL !== 95500) throw new Error("bill allocation must equal the bills");
export const billState = (t: number): State => (t < 56 ? "Identified" : "Prepared");
export const BillPreparationCard: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const draw = kk(t, 24, 24);
  const steps: [string, boolean][] = [["Identified", t >= 8], ["Prepared", t >= 56], ["Authorized", false], ["Paid", false]];
  return (
    <>
      <Abs b={{ x: 40, y: 120, w: 320, h: 270 }} o={kk(t, 0, 12, ease.out)} style={{ borderRadius: 22, background: "#FAF8FE", border: `1.5px solid ${P.line}`, padding: 22, boxSizing: "border-box" }}>
        <Tx s={1} size={15} w={700} c={P.slate}>Designated for bills</Tx>
        <Tx s={1} size={42} w={800} style={{ marginTop: 10, fontVariantNumeric: "tabular-nums" }}>{fmt(BILL_TOTAL)}</Tx>
        <div style={{ marginTop: 14, height: 10, borderRadius: 5, background: P.lavSoft, overflow: "hidden" }}><div style={{ width: `${100 * kk(t, 10, 30)}%`, height: "100%", background: P.lav }} /></div>
        <div style={{ marginTop: 22, opacity: kk(t, 66, 12) }}>
          <Pill c={P.ok} bg="#E7F1EC" icon="shieldCheck" size={13.5}>Permission check · within your rules</Pill>
        </div>
      </Abs>
      <svg width={SW} height={SH_} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {BILLS.map((_, i) => {
          const d = `M 360 ${230 + (i - 0.5) * 60} C 400 ${230 + (i - 0.5) * 60}, 400 ${180 + i * 136}, 440 ${180 + i * 136}`;
          return <g key={i}><FinancialFlowPath d={d} draw={draw} color={P.lav} frame={frame} width={2.5} />{draw > 0.95 ? <FlowParticle d={d} k={((frame + i * 20) % 50) / 50} color={P.lavDeep} r={6} /> : null}</g>;
        })}
      </svg>
      {BILLS.map((b, i) => {
        const st: State = t < 52 + i * 8 ? "Identified" : "Prepared";
        return (
          <Abs key={b.name} b={{ x: 440, y: 124 + i * 136, w: 480, h: 112 }} o={kk(t, 6 + i * 6, 12, ease.out)} style={{ borderRadius: 20, background: P.white, border: `1.5px solid ${st === "Prepared" ? "#CFC4EE" : P.line}`, boxShadow: SH_LOW, display: "flex", alignItems: "center", gap: 14, padding: "0 20px", boxSizing: "border-box" }}>
            <Chip icon={b.icon} size={44} />
            <div style={{ flex: 1 }}><Tx s={1} size={20} w={750}>{b.name}</Tx><Tx s={1} size={14} w={600} c={P.slate} style={{ marginTop: 4 }}>{b.due}</Tx></div>
            <div style={{ textAlign: "right" }}><Tx s={1} size={19} w={800} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(b.cents)}</Tx><div style={{ marginTop: 6 }}><StatePill state={st} size={12.5} /></div></div>
          </Abs>
        );
      })}
      {/* preparation vs execution */}
      <Abs b={{ x: 40, y: 430, w: 880, h: 200 }} o={kk(t, 30, 14)} style={{ borderRadius: 22, background: P.white, border: `1px solid ${P.line}`, padding: "22px 26px", boxSizing: "border-box" }}>
        <Tx s={1} size={15} w={700} c={P.slate}>Payment states</Tx>
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 22 }}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 17, height: 3, background: P.line }} />
          <div style={{ position: "absolute", left: 30, width: `${(t >= 56 ? 1 / 3 : 0) * 100 * kk(t, 56, 12) * 0.93}%`, top: 17, height: 3, background: P.lavDeep }} />
          {steps.map(([l, on], k) => (
            <div key={l} style={{ position: "relative", width: 160, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginLeft: k === 0 ? -50 : 0, marginRight: k === 3 ? -50 : 0 }}>
              <div style={{ width: 36, height: 36, borderRadius: 18, background: on ? P.lavDeep : P.white, border: `2px ${k >= 2 ? "dashed" : "solid"} ${on ? P.lavDeep : "#CFC8DC"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {on ? <Icon name="check" size={18} color={P.white} stroke={3} /> : k >= 2 ? <Icon name="lock" size={15} color={P.slate} stroke={2.3} /> : null}
              </div>
              <Tx s={1} size={16} w={on ? 750 : 650} c={on ? P.charcoal : P.slate}>{l}</Tx>
            </div>
          ))}
        </div>
        <Tx s={1} size={14} w={650} c={P.pendC} style={{ position: "absolute", right: 26, top: 22 }}>Authorized · Paid — requires your authorization</Tx>
      </Abs>
      <Note icon="lock" text="Prepared, not paid — no payment is sent without your authorization." o={kk(t, 70, 14)} />
    </>
  );
};

// ---------------------------------------------------------------- 4 · SavingsAllocationCard
export const SAVINGS = { planned: 20000, proposed: 10000 };
export const SAVINGS_RESULT = SAVINGS.planned + SAVINGS.proposed;
if (SAVINGS_RESULT !== 30000) throw new Error("savings must resolve to $300");
export const savingsState = (t: number): State => (t < 66 ? "Proposed" : "Planned");
export const SavingsAllocationCard: React.FC<{ t: number; frame: number }> = ({ t }) => {
  const prop = kk(t, 16, 18);
  const commit = kk(t, 66, 18);
  const shown = SAVINGS.planned + Math.round((SAVINGS.proposed * commit) / 100) * 100;
  const track = 800, unit = track / 40000; // $400 scale
  return (
    <>
      <Abs b={{ x: 40, y: 116, w: 880, h: 310 }} o={kk(t, 0, 12, ease.out)} style={{ borderRadius: 24, background: "#FAF8FE", border: `1px solid ${P.line}`, padding: "24px 40px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Icon name="shield" size={20} color={P.lavDeep} stroke={2.3} /><Tx s={1} size={20} w={750}>Emergency reserve</Tx></div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
          <div style={{ fontFamily: font.display, fontSize: 104, fontWeight: 600, letterSpacing: "-0.04em", color: P.charcoal, fontVariantNumeric: "tabular-nums" }}>{fmt(shown).replace(".00", "")}</div>
          <Tx s={1} size={18} w={650} c={P.slate}>{commit > 0.95 ? "planned allocation" : "current planned allocation"}</Tx>
        </div>
        <div style={{ position: "relative", height: 26, marginTop: 10, width: track, borderRadius: 13, background: "#EEEAF6" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: SAVINGS.planned * unit, borderRadius: "13px 0 0 13px", background: P.lav }} />
          <div style={{ position: "absolute", left: SAVINGS.planned * unit, top: 0, bottom: 0, width: SAVINGS.proposed * unit * prop, borderRadius: "0 13px 13px 0", background: commit > 0 ? `rgba(111,88,174,${commit})` : "transparent", border: commit < 1 ? "2px dashed #9B86DA" : "none", boxSizing: "border-box" }} />
        </div>
        <div style={{ position: "relative", width: track, height: 30, marginTop: 10 }}>
          <Tx s={1} size={15} w={650} c={P.slate} style={{ position: "absolute", left: 0 }}>Planned $200</Tx>
          <Tx s={1} size={15} w={750} c={P.lavDeep} style={{ position: "absolute", left: SAVINGS.planned * unit + 10, opacity: prop }}>{commit > 0.95 ? "+$100 planned" : "Proposed +$100"}</Tx>
          <Tx s={1} size={15} w={750} c={P.charcoal} style={{ position: "absolute", left: SAVINGS_RESULT * unit + 16, opacity: kk(t, 34, 12) }}>= $300 {commit > 0.95 ? "" : "proposed result"}</Tx>
        </div>
      </Abs>
      <Abs b={{ x: 40, y: 452, w: 880, h: 130 }} o={kk(t, 40, 14)} style={{ borderRadius: 22, background: P.white, border: `1.5px solid ${commit > 0.5 ? "#CFC4EE" : P.line}`, display: "flex", alignItems: "center", gap: 18, padding: "0 26px", boxSizing: "border-box" }}>
        <Chip icon="lock" size={48} />
        <div style={{ flex: 1 }}>
          <Tx s={1} size={14} w={700} c={P.slate}>YOUR RULE · ILLUSTRATIVE</Tx>
          <Tx s={1} size={19} w={700} style={{ marginTop: 6, whiteSpace: "normal" }}>Add up to $100 a month to the reserve once bills are prepared.</Tx>
        </div>
        <Pill c={P.ok} bg="#E7F1EC" icon="check" size={13.5}>Approved by you</Pill>
      </Abs>
      <Note icon="eyeOff" text="Planned inside Finium — no external bank transfer is made." o={kk(t, 70, 14)} />
    </>
  );
};

// ---------------------------------------------------------------- 5 · MerchantComparisonCard
export const MERCHANTS = [{ name: "Merchant A", cents: 7200 }, { name: "Merchant B", cents: 6800 }, { name: "Merchant C", cents: 7900 }];
export const BEST = MERCHANTS.reduce((b, m, i) => (m.cents < MERCHANTS[b].cents ? i : b), 0);
if (BEST !== 1 || MERCHANTS[BEST].cents !== 6800) throw new Error("Merchant B must be the lowest illustrated total");
export const compareState = (t: number): State | undefined => (t < 56 ? undefined : "Awaiting approval");
export const MerchantComparisonCard: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const hi = kk(t, 44, 12);
  return (
    <>
      {MERCHANTS.map((m, i) => {
        const best = i === BEST;
        const g = kk(t, 12 + i * 5, 26);
        return (
          <Abs key={m.name} b={{ x: 40, y: 116 + i * 118, w: 880, h: 102 }} o={kk(t, i * 5, 12, ease.out)} style={{ borderRadius: 20, background: P.white, border: `${best ? 2 : 1}px solid ${best && hi > 0.5 ? P.lav : P.line}`, boxShadow: best && hi > 0.5 ? `0 0 0 ${6 * hi}px rgba(145,121,203,0.14), ${SH_LOW}` : SH_LOW, display: "flex", alignItems: "center", gap: 18, padding: "0 24px", boxSizing: "border-box" }}>
            <Chip icon="cart" size={44} c={best && hi > 0.5 ? P.lavDeep : P.slate} bg={best && hi > 0.5 ? P.lavSoft : "#F3F1F7"} />
            <div style={{ width: 210 }}><Tx s={1} size={19} w={750}>{m.name}</Tx><Tx s={1} size={13.5} w={600} c={P.slate} style={{ marginTop: 4 }}>Comparable basket · 12 items</Tx></div>
            <div style={{ flex: 1, height: 14, borderRadius: 7, background: "#F1EEF6" }}>
              <div style={{ width: `${(m.cents / 8000) * 100 * g}%`, height: "100%", borderRadius: 7, background: best && hi > 0.5 ? P.lavDeep : "#C9BFE6" }} />
            </div>
            <Tx s={1} size={24} w={800} style={{ width: 70, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>${m.cents / 100}</Tx>
            {best ? <span style={{ position: "absolute", right: 24, top: -14, opacity: hi }}><Pill c={P.white} bg={P.lavDeep} icon="check" size={12.5}>Lowest illustrated total</Pill></span> : null}
          </Abs>
        );
      })}
      <Abs b={{ x: 40, y: 486, w: 880, h: 150 }} o={kk(t, 56, 14)} style={{ borderRadius: 22, background: "#FAF8FE", border: `1.5px solid #CFC4EE`, padding: "22px 26px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Tx s={1} size={28} w={800}>Recommended option — ${MERCHANTS[BEST].cents / 100}</Tx>
          <div style={{ flex: 1 }} />
          <StatePill state="Awaiting approval" size={14} />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 18, opacity: kk(t, 66, 12) }}>
          <Pill c={P.charcoal} bg={P.white} border={`1.5px solid ${P.line}`} icon="check" size={14}>Approve</Pill>
          <Pill c={P.charcoal} bg={P.white} border={`1.5px solid ${P.line}`} icon="x" size={14}>Not now</Pill>
          <Tx s={1} size={14.5} w={650} c={P.slate} style={{ alignSelf: "center", marginLeft: 6, opacity: 0.6 + 0.4 * Math.sin(frame / 8) }}>Nothing happens until you decide.</Tx>
        </div>
      </Abs>
      <Note icon="eyeOff" text="Fictional merchants and comparable baskets — nothing is purchased." o={kk(t, 72, 14)} />
    </>
  );
};

// ---------------------------------------------------------------- FinancialWorkflowHub + AuthorizationBoundary
export const FinancialWorkflowHub: React.FC<{ cx: number; cy: number; r: number; t: number; frame: number; dark?: number }> = ({ cx, cy, r, t, frame, dark = 0 }) => (
  <div style={{ position: "absolute", left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, transform: `scale(${lerp(0.6, 1, sm(t))})`, opacity: sm(t * 1.5) }}>
    <div style={{ position: "absolute", inset: -r * 0.35, borderRadius: "50%", background: `radial-gradient(circle, rgba(66,104,255,${0.18 + 0.12 * dark}) 0%, transparent 70%)`, transform: `scale(${1 + 0.05 * Math.sin(frame / 10)})` }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: P.white, boxShadow: SH, display: "flex", alignItems: "center", justifyContent: "center" }}><FinMark size={r * 1.05} /></div>
  </div>
);
export const AuthorizationBoundary: React.FC<{ cx: number; cy: number; r: number; t: number; frame: number; s: number }> = ({ cx, cy, r, t, frame, s }) => (
  <>
    <svg width={2 * r + 40} height={2 * r + 40} style={{ position: "absolute", left: cx - r - 20, top: cy - r - 20, overflow: "visible", opacity: sm(t) }}>
      <circle cx={r + 20} cy={r + 20} r={r} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.55)" strokeWidth={2} strokeDasharray={`${2 * Math.PI * r * sm(t)} 9999`} transform={`rotate(-90 ${r + 20} ${r + 20})`} />
      <circle cx={r + 20} cy={r + 20} r={r} fill="none" stroke="#8FA6FF" strokeWidth={2} strokeDasharray="4 12" strokeDashoffset={-frame * 0.6} opacity={0.6} />
    </svg>
    <div style={{ position: "absolute", left: cx - 150 * s, width: 300 * s, top: cy - r - 18 * s, display: "flex", justifyContent: "center", opacity: kk(t, 0.4, 0.4, (x) => x) * sm(t) }}>
      <Pill c={P.white} bg={P.navy2} border="1.5px solid rgba(255,255,255,0.35)" icon="lock" size={14 * s}>Your authorization</Pill>
    </div>
  </>
);

// ---------------------------------------------------------------- ProductConceptDisclosure
export const ProductConceptDisclosure: React.FC<{ x: number; y: number; w: number; s: number; dark?: number; o?: number; align?: "center" | "left" }> = ({ x, y, w, s, dark = 0, o = 1, align = "center" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: align === "center" ? "center" : "flex-start", opacity: o }}>
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 * s, padding: `${6 * s}px ${14 * s}px`, borderRadius: 999, background: dark > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.75)", border: `1px solid ${dark > 0.5 ? "rgba(255,255,255,0.18)" : P.line}` }}>
      <Icon name="sparkle" size={14 * s} color={dark > 0.5 ? "rgba(255,255,255,0.8)" : P.lavDeep} stroke={2.3} />
      <Tx s={s} size={14.5} w={650} c={dark > 0.5 ? "rgba(255,255,255,0.85)" : P.slate}>Product concept — in development · All amounts and merchants are fictional.</Tx>
    </span>
  </div>
);
