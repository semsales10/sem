import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { font, tnum } from "../film/tokens";
import { Icon } from "../film/components/Icon";
import { FinMark } from "../film/components/brand";
import { clamp01, ease, mix, p } from "../film/motion";
import {
  Backdrop, Card, Check, Chip, Disclosure, Eyebrow, FiniumBrandReveal, Headline, HouseholdFinancialEnvironment, lerpRect, M,
  MonthlyFinancialTimeline, Money, PurposeBasedFund, Rect, Route, RunningLedger, shadowLow, StateChip,
} from "./components";
import {
  BILLS, BILLS_TOTAL, byId, Cents, DEBT_TOTAL, EVENTS, fmt, FUNDS, FundKey, GOALS, LOAN_END, LOAN_START, OUTCOMES, PAY1, PAY2, PLAN,
  RECONCILE, RECORDS, REPAIR, sum, INCOME_TOTAL,
} from "./ledger";

// ================================================================== timing (frames, 30 fps)
export const T = {
  timelineIn: 30, hubMove: 80, pay1: 95, fundsIn: 104, routes: 112, pay1Tok: 122, day15: 165, pay2: 178, pay2Tok: 186, toMini: 226,
  billsIn: 248, billsSum: 362, shopIn: 392, baskets: 440, select: 478, approve: 500, receipt: 507,
  day21: 540, repairIn: 558, evalAt: 578, propose: 624, policy: 636, repairPaid: 650, goalsIn: 694, records: 742, outcomes: 772, brand: 848,
};
const DAY_KEYS: [number, number][] = [[0, 1], [T.day15, 1], [T.day15 + 16, 15], [300, 15], [360, 18], [T.approve, 18], [T.approve + 14, 19], [T.day21, 19], [T.day21 + 22, 21], [690, 21], [708, 25], [722, 25], [738, 30]];
export const dayAt = (f: number) => {
  for (let i = 1; i < DAY_KEYS.length; i++) {
    const [f0, d0] = DAY_KEYS[i - 1], [f1, d1] = DAY_KEYS[i];
    if (f <= f1) return mix(d0, d1, ease.inOut(clamp01((f - f0) / Math.max(1, f1 - f0))));
  }
  return 30;
};
const MARKS = EVENTS.filter((e) => e.kind !== "records").map((e) => ({ day: e.day, tone: (e.kind === "income" ? "blue" : e.kind === "repair" ? "amber" : e.kind === "contribution" ? "green" : "lav") as "blue" | "amber" | "green" | "lav" }));

// ================================================================== the one underlying state, animated from the ledger events
const fi = (k: FundKey) => FUNDS.findIndex((x) => x.key === k);
export const animState = (f: number) => {
  const funded = {} as Record<FundKey, Cents>, used = {} as Record<FundKey, Cents>;
  for (const F of FUNDS) {
    const i = fi(F.key);
    funded[F.key] = Math.round(PAY1[F.key] * p(f, T.pay1Tok + i * 3 + 14, 8) + PAY2[F.key] * p(f, T.pay2Tok + i * 3 + 14, 8));
    used[F.key] = 0;
  }
  for (const e of EVENTS) if (e.fund) used[e.fund] += Math.round(e.amount * p(f, e.frame - 6, 8));
  const received = Math.round(byId("pay1").amount * p(f, T.pay1, 16) + byId("pay2").amount * p(f, T.pay2, 16));
  const handled = sum(Object.values(used));
  return { funded, used, received, handled };
};

// ================================================================== geometry inside the 1000×1000 environment canvas
const BIG = (i: number): Rect => ({ x: i % 2 === 0 ? 14 : 510, y: 236 + Math.floor(i / 2) * 190, w: 476, h: 174 });
const MINI = (i: number): Rect => ({ x: 6 + (i % 4) * 248, y: 6 + Math.floor(i / 4) * 132, w: 236, h: 120 });
const HUB0 = { x: 500, y: 470, r: 92 }, HUB1 = { x: 500, y: 112, r: 62 };
const bottomOf = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h });
const topOf = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y });

const SATS: { label: string; icon: string; sub: string }[] = [
  { label: "Income", icon: "briefcase", sub: "2 paychecks" }, { label: "Bills", icon: "doc", sub: "recurring" }, { label: "Debt", icon: "card", sub: "loan" },
  { label: "Savings", icon: "target", sub: "goals" }, { label: "Children", icon: "leaf", sub: "their future" }, { label: "Spending", icon: "cart", sub: "everyday" },
  { label: "Protection", icon: "shield", sub: "buffer" },
];

// ================================================================== scene 01: the household environment
const S01: React.FC<{ f: number }> = ({ f }) => {
  const conv = p(f, T.hubMove - 6, 22, ease.inOut);
  return (
    <>
      <svg width={1000} height={1000} style={{ position: "absolute" }}>
        {SATS.map((s, i) => {
          const a = -Math.PI / 2 + (i / SATS.length) * Math.PI * 2; const R = 345;
          const pos = { x: HUB0.x + Math.cos(a) * R, y: HUB0.y + Math.sin(a) * R * 0.98 };
          return <Route key={i} a={HUB0} b={pos} vert={false} draw={p(f, 14 + i * 3, 22) * (1 - conv)} token={((f - 20 - i * 9) % 60) / 60} opacity={1 - conv} />;
        })}
      </svg>
      {SATS.map((s, i) => {
        const a = -Math.PI / 2 + (i / SATS.length) * Math.PI * 2; const R = 345 * (1 - conv * 0.8);
        const x = HUB0.x + Math.cos(a) * R, y = HUB0.y + Math.sin(a) * R * 0.98; const t = p(f, 10 + i * 3, 16) * (1 - conv);
        const pulse = 0.5 + 0.5 * Math.sin((f + i * 13) / 9);
        return (
          <Card key={i} r={{ x: x - 105, y: y - 40, w: 210, h: 80 }} t={t} pad={14} radius={20}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Chip icon={s.icon} color={i === 0 ? M.blue : M.lavender} size={44} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 23, color: M.charcoal, letterSpacing: "-0.02em" }}>{s.label}</div>
                <div style={{ height: 5, borderRadius: 3, background: M.track, marginTop: 8, overflow: "hidden" }}><div style={{ height: 5, width: `${30 + 50 * pulse}%`, background: i === 0 ? M.blue : M.lavender, opacity: 0.55 }} /></div>
              </div>
            </div>
          </Card>
        );
      })}
    </>
  );
};

/** The household node: centre of scene 1, then the programmable hub of scene 2. */
const Hub: React.FC<{ f: number }> = ({ f }) => {
  const m = p(f, T.hubMove, 26, ease.inOut); const x = mix(HUB0.x, HUB1.x, m), y = mix(HUB0.y, HUB1.y, m), r = mix(HUB0.r, HUB1.r, m);
  const t = p(f, 2, 18) * (1 - p(f, T.toMini - 6, 16)); const glow = 0.5 + 0.5 * Math.sin(f / 12);
  const lbl = 1 - p(f, T.hubMove, 12);
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, opacity: t, transform: `scale(${0.8 + 0.2 * p(f, 2, 22)})` }}>
      <div style={{ position: "absolute", inset: -r * 0.5, borderRadius: "50%", background: `radial-gradient(circle, rgba(145,121,203,${0.22 + 0.1 * glow}) 0%, rgba(145,121,203,0) 70%)` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "linear-gradient(160deg,#FFFFFF,#F1ECFB)", boxShadow: "0 24px 50px -24px rgba(41,36,54,0.4), 0 0 0 1px rgba(145,121,203,0.25)", display: "grid", placeItems: "center" }}>
        <FinMark size={r * 0.92} bg={M.blue} />
      </div>
      <div style={{ position: "absolute", top: r * 2 + 14, left: -100, width: r * 2 + 200, textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: 26, color: M.charcoal, opacity: lbl, letterSpacing: "-0.02em" }}>The household</div>
    </div>
  );
};

// ================================================================== scene 02: money arrives with purpose
const Paycheck: React.FC<{ f: number }> = ({ f }) => {
  const t = p(f, T.pay1 - 8, 16) * (1 - p(f, T.toMini - 8, 14)); const sw = p(f, T.pay2 - 6, 10);
  const r: Rect = { x: 14, y: 50, w: 384, h: 128 };
  const Face: React.FC<{ day: number; o: number; total?: boolean }> = ({ day, o, total }) => (
    <div style={{ position: "absolute", inset: 0, padding: "16px 20px", opacity: o }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 17, color: M.slate }}>Paycheck received</span>
        <span style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 15, color: M.blue, background: M.blueMist, padding: "4px 10px", borderRadius: 12 }}>Day {day}</span>
      </div>
      <Money c={byId(day === 1 ? "pay1" : "pay2").amount} sign size={50} color={M.charcoal} style={{ display: "block", marginTop: 6 }} />
      {total && <div style={{ fontFamily: font.ui, fontSize: 16, color: M.slate, marginTop: -2 }}>Month received <b style={{ color: M.charcoal, ...tnum }}>{fmt(INCOME_TOTAL)}</b></div>}
    </div>
  );
  return (
    <Card r={{ ...r, x: r.x - (1 - p(f, T.pay1 - 8, 18)) * 60 }} t={t} pad={0}>
      <Face day={1} o={1 - sw} /><Face day={15} o={p(f, T.pay2, 10)} total={f > T.pay2 + 24} />
    </Card>
  );
};
const PlanCard: React.FC<{ f: number }> = ({ f }) => {
  const t = p(f, T.pay1 + 4, 16) * (1 - p(f, T.toMini - 8, 14));
  return (
    <Card r={{ x: 602 + (1 - p(f, T.pay1 + 4, 18)) * 60, y: 50, w: 384, h: 128 }} t={t} pad={0} tone="lavender">
      <div style={{ padding: "16px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: font.ui, fontWeight: 600, fontSize: 17, color: M.lavender }}><Icon name="lock" size={18} color={M.lavender} stroke={2.2} />Approved monthly plan</div>
        <Money c={sum(FUNDS.map((x) => x.plan))} size={50} style={{ display: "block", marginTop: 6 }} />
        <div style={{ fontFamily: font.ui, fontSize: 16, color: M.slate, marginTop: -2 }}>8 intentions · planned, not yet received</div>
      </div>
    </Card>
  );
};

// ================================================================== scene 03: responsibilities
const ROWS = BILLS.slice().sort((a, b) => a.day - b.day || a.frame - b.frame);
const LIST: Rect = { x: 6, y: 290, w: 988, h: 478 };
const Bills: React.FC<{ f: number }> = ({ f }) => {
  const t = p(f, T.billsIn - 4, 16) * (1 - p(f, T.shopIn - 12, 12));
  return (
    <Card r={LIST} t={t} pad={0}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "20px 24px 6px" }}>
        <span style={{ fontFamily: font.display, fontWeight: 600, fontSize: 26, color: M.charcoal, letterSpacing: "-0.02em" }}>This month's obligations</span>
        <span style={{ fontFamily: font.ui, fontSize: 17, color: M.slate, alignSelf: "center" }}>from Essentials · Debt</span>
      </div>
      {ROWS.map((e, i) => {
        const rin = p(f, T.billsIn + i * 5, 12); const late = e.day > 15;
        const s = f >= e.frame ? 3 : f >= e.frame - 9 ? 2 : !late || f >= e.frame - 22 ? 1 : 0;
        const done = p(f, e.frame, 10);
        return (
          <div key={e.id} style={{ position: "absolute", left: 24, right: 24, top: 70 + i * 57, height: 52, display: "flex", alignItems: "center", gap: 14, opacity: rin, transform: `translateX(${(1 - rin) * 20}px)`, borderTop: i ? `1px solid ${M.hair}` : "none" }}>
            <Chip icon={e.kind === "debt" ? "card" : e.label.startsWith("Housing") ? "home" : e.label.startsWith("Util") ? "bolt" : e.label.startsWith("Ins") ? "shield" : e.label.startsWith("Phone") ? "wifi" : "tv"} color={e.kind === "debt" ? M.slate : M.lavender} size={38} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 20, color: M.charcoal }}>{e.label}</div>
              <div style={{ fontFamily: font.ui, fontSize: 15, color: M.slate, ...tnum }}>Day {e.day}{e.kind === "debt" ? ` · ${fmt(e.principal!, true)} principal · ${fmt(e.interest!, true)} interest` : ""}</div>
            </div>
            <Money c={e.amount} size={24} weight={600} />
            <div style={{ width: 176, display: "flex", justifyContent: "flex-end" }}><StateChip s={s} /></div>
            <div style={{ width: 26 }}><Check t={done} size={26} /></div>
          </div>
        );
      })}
    </Card>
  );
};
const BillsSummary: React.FC<{ f: number }> = ({ f }) => {
  const t = p(f, T.billsSum, 14) * (1 - p(f, T.shopIn - 12, 12)); const c = p(f, T.billsSum + 2, 18);
  const paidPrincipal = LOAN_START - LOAN_END;
  return (
    <>
      <Card r={{ x: 6, y: 786, w: 488, h: 200 }} t={t}>
        <Money c={Math.round(BILLS_TOTAL * c)} size={58} style={{ display: "block" }} />
        <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 20, color: M.charcoal, marginTop: 2 }}>Housing and recurring bills</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, fontFamily: font.ui, fontSize: 17, color: M.green }}><Check t={p(f, T.billsSum + 10, 10)} size={22} />Paid and reconciled · simulated</div>
      </Card>
      <Card r={{ x: 506, y: 786, w: 488, h: 200 }} t={p(f, T.billsSum + 5, 14) * (1 - p(f, T.shopIn - 12, 12))}>
        <Money c={Math.round(DEBT_TOTAL * c)} size={58} style={{ display: "block" }} />
        <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 20, color: M.charcoal, marginTop: 2 }}>Debt payments</div>
        <div style={{ position: "relative", height: 10, borderRadius: 5, background: M.track, marginTop: 16, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, height: 10, width: `${(1 - LOAN_START / 40000) * 100}%`, background: "rgba(129,123,140,0.35)" }} />
          <div style={{ position: "absolute", left: `${(1 - LOAN_START / 40000) * 100}%`, height: 10, width: `${(paidPrincipal / 40000) * 100 * c}%`, background: M.slate }} />
        </div>
        <div style={{ fontFamily: font.ui, fontSize: 16, color: M.slate, marginTop: 8, ...tnum }}>Loan {fmt(LOAN_START)} → {fmt(Math.round(LOAN_START - paidPrincipal * c), true)} · rest was interest</div>
      </Card>
    </>
  );
};

// ================================================================== scene 04: purchase intelligence
const REQUEST = "Prepare our weekly groceries. Stay under $90.";
const CRITERIA = ["Household preferences", "Product requirements", "Merchant options", "Price comparison", "Spending permission"];
const BASKETS = [
  { name: "Option A", where: "Neighbourhood market", c: 9400, req: true, pref: true },
  { name: "Option B", where: "Online grocer", c: 8600, req: true, pref: false },
  { name: "Option C", where: "Weekly delivery", c: byId("grocery").amount, req: true, pref: true },
];
const LIMIT: Cents = 9000;
const PurchaseIntelligence: React.FC<{ f: number }> = ({ f }) => {
  const out = 1 - p(f, T.repairIn - 12, 12);
  const tReq = p(f, T.shopIn, 14) * out; const chars = Math.round(REQUEST.length * p(f, T.shopIn + 4, 22, (x) => x));
  return (
    <>
      <Card r={{ x: 6, y: 292, w: 988, h: 96 }} t={tReq} pad={0} tone="lavender">
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "0 24px", height: "100%" }}>
          <Chip icon="sparkle" color={M.lavender} size={48} bg="#FFFFFF" />
          <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 31, color: M.charcoal, letterSpacing: "-0.02em" }}>“{REQUEST.slice(0, chars)}{chars < REQUEST.length ? <span style={{ opacity: 0.4 }}>|</span> : "”"}</div>
        </div>
      </Card>
      <div style={{ position: "absolute", left: 6, top: 404, width: 988, display: "flex", flexWrap: "wrap", gap: 10, opacity: out }}>
        {CRITERIA.map((c, i) => {
          const t = p(f, T.shopIn + 22 + i * 4, 10); const ok = p(f, T.shopIn + 34 + i * 4, 8);
          return <div key={c} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 16px 9px 10px", borderRadius: 30, background: "#FFFFFF", boxShadow: shadowLow, opacity: t, fontFamily: font.ui, fontWeight: 600, fontSize: 18, color: M.charcoal }}><Check t={ok} size={22} color={M.blue} />{c}</div>;
        })}
      </div>
      {BASKETS.map((b, i) => {
        const r: Rect = { x: 6 + i * 332, y: 524, w: 324, h: 262 }; const t = p(f, T.baskets + i * 4, 14) * out;
        const sel = i === 2 ? p(f, T.select, 12) : 0; const dim = i < 2 ? p(f, T.select, 12) : 0; const under = b.c <= LIMIT;
        const lines: [string, boolean][] = [["Requirements", b.req], ["Preferences", b.pref], [`Under ${fmt(LIMIT)}`, under]];
        return (
          <Card key={i} r={r} t={t} pad={20} style={{ boxShadow: sel ? `0 0 0 ${3.5 * sel}px ${M.blue}, 0 30px 60px -30px rgba(66,104,255,0.45)` : undefined, opacity: t * (1 - 0.5 * dim) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 18, color: M.slate }}>{b.name}</span>
              {i === 2 && <span style={{ fontFamily: font.ui, fontWeight: 700, fontSize: 14, color: "#fff", background: M.blue, padding: "4px 10px", borderRadius: 12, opacity: sel }}>Selected</span>}
            </div>
            <div style={{ fontFamily: font.ui, fontSize: 16, color: M.slate }}>{b.where}</div>
            <Money c={b.c} size={50} style={{ display: "block", marginTop: 6 }} />
            {lines.map(([l, ok], j) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 7, fontFamily: font.ui, fontSize: 17, color: ok ? M.charcoal : M.amber }}>
                <Check t={p(f, T.baskets + 14 + j * 5 + i * 2, 8)} size={20} color={M.green} fail={!ok} />{l}
              </div>
            ))}
          </Card>
        );
      })}
      <ApprovalAndReceipt f={f} out={out} />
    </>
  );
};
const ApprovalAndReceipt: React.FC<{ f: number; out: number }> = ({ f, out }) => {
  const tA = p(f, T.select + 4, 12) * (1 - p(f, T.receipt, 10)) * out; const tR = p(f, T.receipt + 2, 12) * out;
  const tap = p(f, T.approve - 4, 5) * (1 - p(f, T.approve + 1, 5));
  const g = byId("grocery");
  return (
    <>
      <Card r={{ x: 6, y: 802, w: 988, h: 184 }} t={tA} pad={22}>
        <div style={{ display: "flex", justifyContent: "space-between", height: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-around" }}>
            {["Meets your requirements.", `Within your ${fmt(LIMIT)} limit.`, "Ready for approval."].map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: font.display, fontWeight: 600, fontSize: 25, color: M.charcoal, opacity: p(f, T.select + 6 + i * 4, 8) }}><Check t={p(f, T.select + 8 + i * 4, 8)} size={26} color={i === 2 ? M.blue : M.green} />{s}</div>
            ))}
          </div>
          <div style={{ alignSelf: "center", padding: "20px 34px", borderRadius: 20, background: f >= T.approve ? M.green : M.blue, color: "#fff", fontFamily: font.display, fontWeight: 600, fontSize: 26, transform: `scale(${1 - 0.06 * tap})`, boxShadow: "0 16px 30px -14px rgba(66,104,255,0.6)", display: "flex", alignItems: "center", gap: 10 }}>
            {f >= T.approve ? <><Check t={p(f, T.approve, 8)} size={26} color="rgba(255,255,255,0.25)" />Approved</> : "Approve"}
          </div>
        </div>
      </Card>
      <Card r={{ x: 6, y: 802, w: 988, h: 184 }} t={tR} pad={22}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, height: "100%" }}>
          <Chip icon="receipt" color={M.green} size={64} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 17, color: M.slate, letterSpacing: "0.06em" }}>SIMULATED RECEIPT · DAY {g.day}</div>
            <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 30, color: M.charcoal, letterSpacing: "-0.02em" }}>{g.label} · Option C</div>
            <div style={{ fontFamily: font.ui, fontSize: 18, color: M.slate, ...tnum }}>Paid from the Groceries allocation · {fmt(PLAN.groceries - g.amount)} of {fmt(PLAN.groceries)} left</div>
          </div>
          <Money c={g.amount} cents size={44} />
        </div>
      </Card>
    </>
  );
};

// ================================================================== scene 05: unexpected expense, adaptive plan
const EVALS: [string, string][] = [
  ["Contingency available", fmt(PLAN.safety)], ["Upcoming obligations", "already funded"], ["Protected priorities", "savings · children"],
  ["Savings contributions", "unchanged"], ["Your permission", "repairs up to $500 from Safety"],
];
const Repair: React.FC<{ f: number }> = ({ f }) => {
  const out = 1 - p(f, 686, 12); const tE = p(f, T.repairIn, 14) * out; const shake = Math.sin(f * 1.6) * 6 * (1 - p(f, T.repairIn + 2, 14)) * (f > T.repairIn ? 1 : 0);
  const paused = f >= T.evalAt - 6 && f < T.repairPaid; const updated = p(f, T.repairPaid + 4, 10);
  const c = p(f, T.propose + 2, 18);
  return (
    <>
      <Card r={{ x: 6 + shake, y: 292, w: 988, h: 116 }} t={tE} tone="amber" pad={0} style={{ boxShadow: `0 0 0 2px ${M.amber}55, 0 30px 60px -30px rgba(201,138,74,0.5)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "0 24px", height: "100%" }}>
          <Chip icon="car" color={M.amber} size={58} bg={M.amberMist} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 32, color: M.charcoal, letterSpacing: "-0.02em" }}>Vehicle repair</div>
            <div style={{ fontFamily: font.ui, fontSize: 18, color: M.amber, fontWeight: 600 }}>Unexpected · Day 21 · {paused ? "plan paused, evaluating" : updated > 0.5 ? "plan updated" : "needs attention"}</div>
          </div>
          <Money c={REPAIR} size={52} />
        </div>
      </Card>
      <Card r={{ x: 6, y: 424, w: 988, h: 276 }} t={p(f, T.evalAt - 4, 12) * out} pad={22}>
        <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 17, color: M.slate, letterSpacing: "0.08em", marginBottom: 6 }}>EVALUATING AGAINST YOUR HOUSEHOLD BOUNDARIES</div>
        {EVALS.map(([a, b], i) => (
          <div key={a} style={{ display: "flex", alignItems: "center", gap: 12, height: 44, opacity: p(f, T.evalAt + i * 8, 8) }}>
            <Check t={p(f, T.evalAt + 4 + i * 8, 8)} size={24} color={M.blue} />
            <span style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 21, color: M.charcoal, flex: 1 }}>{a}</span>
            <span style={{ fontFamily: font.ui, fontSize: 19, color: M.slate, ...tnum }}>{b}</span>
          </div>
        ))}
      </Card>
      <Card r={{ x: 6, y: 716, w: 988, h: 150 }} t={p(f, T.propose, 12) * out} pad={22} tone="lavender">
        <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 17, color: M.lavender, letterSpacing: "0.08em" }}>PROPOSED RESPONSE</div>
        <div style={{ display: "flex", gap: 40, marginTop: 8, alignItems: "flex-end" }}>
          <div><div style={{ fontFamily: font.ui, fontSize: 18, color: M.slate }}>Repair funding</div><Money c={Math.round(REPAIR * c)} size={44} /></div>
          <div><div style={{ fontFamily: font.ui, fontSize: 18, color: M.slate }}>Remaining contingency</div><Money c={PLAN.safety - Math.round(REPAIR * c)} size={44} color={M.charcoal} /></div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, fontFamily: font.ui, fontWeight: 600, fontSize: 19, color: M.green, opacity: p(f, T.policy, 8) }}><Check t={p(f, T.policy + 2, 8)} size={26} />Policy check passed</div>
        </div>
      </Card>
      <Card r={{ x: 6, y: 882, w: 988, h: 104 }} t={p(f, T.repairPaid + 2, 12) * out} pad={0}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 24px", height: "100%", fontFamily: font.ui, fontWeight: 600, fontSize: 21, color: M.charcoal }}>
          <Check t={p(f, T.repairPaid + 4, 10)} size={30} />Repair paid from Safety · simulated
          <span style={{ marginLeft: "auto", color: M.slate, fontWeight: 500, fontSize: 19 }}>Savings and children's contributions unchanged</span>
        </div>
      </Card>
    </>
  );
};

// ================================================================== scene 06: goals and records
const GoalProgress: React.FC<{ f: number; k: "savings" | "children"; r: Rect }> = ({ f, k, r }) => {
  const G = GOALS[k]; const e = byId(k); const c = p(f, e.frame - 4, 16); const t = p(f, T.goalsIn + (k === "children" ? 0 : 5), 14) * (1 - p(f, T.outcomes - 10, 12));
  const before = G.start; const now = Math.round(before + e.amount * c);
  const F = FUNDS.find((x) => x.key === k)!;
  return (
    <Card r={r} t={t} pad={22}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Chip icon={F.icon} color={F.hue} size={44} /><span style={{ fontFamily: font.display, fontWeight: 600, fontSize: 25, color: M.charcoal, letterSpacing: "-0.02em" }}>{G.label}</span></div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 14 }}><Money c={Math.round(e.amount * c)} sign size={52} color={M.charcoal} /><span style={{ fontFamily: font.ui, fontSize: 18, color: M.slate }}>contributed · Day {e.day}</span></div>
      <div style={{ position: "relative", height: 14, borderRadius: 7, background: M.track, marginTop: 16, overflow: "hidden" }}>
        <div style={{ position: "absolute", height: 14, width: `${(before / G.target) * 100}%`, background: `${F.hue}66` }} />
        <div style={{ position: "absolute", left: `${(before / G.target) * 100}%`, height: 14, width: `${((now - before) / G.target) * 100}%`, background: F.hue }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: font.ui, fontSize: 16, color: M.slate, ...tnum }}><span>{fmt(now)} contributed to date</span><span>goal {fmt(G.target)}</span></div>
      <div style={{ fontFamily: font.ui, fontSize: 15, color: M.slate, marginTop: 4, opacity: 0.8 }}>Contributions only · not investment returns</div>
    </Card>
  );
};
const DOCS: { icon: string; label: string }[] = [{ icon: "receipt", label: "Receipts" }, { icon: "doc", label: "Statements" }, { icon: "folder", label: "Tax-related" }];
const FinancialRecordOrganisation: React.FC<{ f: number }> = ({ f }) => {
  const t = p(f, T.records - 2, 12) * (1 - p(f, T.outcomes - 10, 12)); const fold = p(f, T.records + 10, 16, ease.inOut);
  return (
    <Card r={{ x: 6, y: 600, w: 988, h: 300 }} t={t} pad={24}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Chip icon="folder" color={M.blue} size={46} /><span style={{ fontFamily: font.display, fontWeight: 600, fontSize: 27, color: M.charcoal, letterSpacing: "-0.02em" }}>Monthly financial record</span>
        <span style={{ marginLeft: "auto", fontFamily: font.ui, fontWeight: 600, fontSize: 16, color: M.green, display: "flex", gap: 8, alignItems: "center", opacity: fold }}><Check t={fold} size={22} />Organised</span></div>
      <div style={{ position: "relative", height: 110, marginTop: 18 }}>
        {DOCS.map((d, i) => {
          const x = mix(i * 320, 0 + i * 10, fold), y = mix(0, 8 - i * 4, fold);
          return <div key={d.label} style={{ position: "absolute", left: x, top: y, width: 300, height: 86, borderRadius: 16, background: "#FFFFFF", boxShadow: shadowLow, display: "flex", alignItems: "center", gap: 12, padding: "0 16px", opacity: p(f, T.records + i * 3, 10) * (1 - 0.7 * fold * (i ? 1 : 0)), transform: `rotate(${(1 - fold) * (i - 1) * 2}deg)` }}><Chip icon={d.icon} color={M.lavender} size={42} /><span style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 20, color: M.charcoal }}>{d.label}</span></div>;
        })}
        <div style={{ position: "absolute", left: 340, top: 0, right: 0, display: "flex", flexDirection: "column", gap: 6, opacity: fold }}>
          {RECORDS.map((r) => <div key={r.label} style={{ display: "flex", justifyContent: "space-between", fontFamily: font.ui, fontSize: 19, color: M.charcoal }}><span>{r.label}</span><b style={tnum}>{r.value}</b></div>)}
        </div>
      </div>
      <div style={{ fontFamily: font.ui, fontSize: 16, color: M.slate, marginTop: 14 }}>Prepared for your review. No filing or advice is performed.</div>
    </Card>
  );
};

// ================================================================== scene 07: month-end summary
const MonthEndFinancialSummary: React.FC<{ f: number }> = ({ f }) => {
  const out = 1 - p(f, T.brand - 4, 12);
  const R = RECONCILE; const tot = sum(R.map((x) => x.value));
  const colors = ["#9179CB", "#817B8C", "#4268FF", "#6E8BEF", "#5B7FE6", "#5E9F8F", "#B58ED8", "#C98A4A", "#E2C29E"];
  let acc = 0;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      {OUTCOMES.map((o, i) => {
        const r: Rect = { x: i % 2 ? 506 : 6, y: 6 + Math.floor(i / 2) * 262, w: 488, h: 246 }; const t = p(f, T.outcomes + i * 6, 14); const c = p(f, T.outcomes + i * 6 + 2, 20);
        return (
          <Card key={i} r={r} t={t} pad={26}>
            <Check t={p(f, T.outcomes + i * 6 + 14, 10)} size={30} />
            <Money c={Math.round(o.value * c)} size={78} style={{ display: "block", marginTop: 10, lineHeight: 1 }} />
            <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 22, color: M.charcoal, marginTop: 12, lineHeight: 1.25 }}>{o.label}</div>
          </Card>
        );
      })}
      <Card r={{ x: 6, y: 538, w: 988, h: 128 }} t={p(f, T.outcomes + 26, 14)} pad={22}>
        <div style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 17, color: M.slate, letterSpacing: "0.08em" }}>ALLOCATED TO EVERYDAY SPENDING</div>
        <div style={{ display: "flex", gap: 34, marginTop: 6 }}>
          {([["Groceries", PLAN.groceries], ["Transportation", PLAN.transport], ["Discretionary", PLAN.spending]] as [string, Cents][]).map(([l, v]) => <div key={l} style={{ fontFamily: font.ui, fontSize: 21, color: M.slate }}>{l} <Money c={v} size={34} style={{ marginLeft: 6 }} /></div>)}
        </div>
      </Card>
      <Card r={{ x: 6, y: 682, w: 988, h: 210 }} t={p(f, T.outcomes + 32, 14)} pad={22}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: font.ui, fontWeight: 600, fontSize: 17, color: M.slate, letterSpacing: "0.08em" }}>MONTH RECONCILED · INCOME</span>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}><Money c={tot} size={40} /><Check t={p(f, T.outcomes + 54, 10)} size={28} /></span>
        </div>
        <div style={{ display: "flex", height: 30, borderRadius: 10, overflow: "hidden", marginTop: 14, gap: 3 }}>
          {R.map((x, i) => { const w = (x.value / tot) * 100; acc += w; return <div key={x.label} style={{ width: `${w * p(f, T.outcomes + 36 + i * 2, 14)}%`, background: colors[i] }} />; })}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", columnGap: 18, rowGap: 4, marginTop: 12 }}>
          {R.map((x, i) => <span key={x.label} style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: font.ui, fontSize: 15, color: M.slate, ...tnum }}><span style={{ width: 10, height: 10, borderRadius: 3, background: colors[i] }} />{x.label.replace(" (allocated)", "")} {fmt(x.value)}</span>)}
        </div>
      </Card>
    </div>
  );
};

// ================================================================== the whole film
export const MonthFilm: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const f = useCurrentFrame();
  const S = animState(f);
  const mini = p(f, T.toMini, 26, ease.inOut);
  const fundsOut = p(f, T.outcomes - 14, 14);
  const day = dayAt(f);
  const hiOf = (k: FundKey) => {
    let h = 0;
    for (const e of EVENTS) if (e.fund === k) h = Math.max(h, p(f, e.frame - 16, 8) * (1 - p(f, e.frame + 8, 10)));
    if ((k === "savings" || k === "children") && f > T.propose && f < 690) h = Math.max(h, 0.6 * p(f, T.propose + 8, 10) * (1 - p(f, 676, 10)));
    return h;
  };
  const evalDim = p(f, T.evalAt - 6, 10) * (1 - p(f, T.repairPaid + 10, 12));
  return (
    <AbsoluteFill style={{ fontFamily: font.ui, overflow: "hidden" }}>
      <Backdrop />
      <HouseholdFinancialEnvironment>
        {f < T.hubMove + 30 && <S01 f={f} />}
        {/* routing (paychecks → funds; funds → responsibilities) */}
        <svg width={1000} height={1000} style={{ position: "absolute", overflow: "visible" }}>
          {f >= T.routes - 2 && f < T.toMini + 10 && FUNDS.map((F, i) => (
            <Route key={F.key} a={{ x: HUB1.x, y: HUB1.y + HUB1.r }} b={topOf(BIG(i))} draw={p(f, T.routes + i * 2, 18) * (1 - p(f, T.toMini - 6, 12))}
              token={PAY1[F.key] && f < T.pay2Tok ? p(f, T.pay1Tok + i * 3, 20, ease.inOut) : f >= T.pay2Tok ? p(f, T.pay2Tok + i * 3, 20, ease.inOut) : undefined} color={F.hue} />
          ))}
          {EVENTS.filter((e) => e.fund && f > e.frame - 22 && f < e.frame + 4).map((e) => {
            const a = bottomOf(MINI(fi(e.fund!)));
            const b = e.kind === "purchase" ? { x: 830, y: 802 } : e.kind === "repair" ? { x: 800, y: 408 } : e.kind === "contribution" ? { x: e.fund === "children" ? 250 : 750, y: 300 } : { x: 940, y: LIST.y + 70 + ROWS.findIndex((r) => r.id === e.id) * 57 + 26 };
            return <Route key={e.id} a={a} b={b} draw={p(f, e.frame - 22, 8)} token={p(f, e.frame - 18, 16, ease.inOut)} color={FUNDS[fi(e.fund!)].hue} opacity={1 - p(f, e.frame, 4)} />;
          })}
        </svg>
        <Hub f={f} />
        <Paycheck f={f} />
        <PlanCard f={f} />
        {f >= T.fundsIn - 2 && f < T.outcomes + 2 && FUNDS.map((F, i) => {
          const tin = p(f, T.fundsIn + i * 3, 18, ease.out);
          const hubR: Rect = { x: HUB1.x - 60, y: HUB1.y - 40, w: 120, h: 80 };
          const r = lerpRect(lerpRect(hubR, BIG(i), tin), MINI(i), mini);
          const dim = (F.key === "safety" ? 0 : evalDim) * 0.6;
          return <PurposeBasedFund key={F.key} k={F.key} r={r} mini={mini} t={tin * (1 - fundsOut)} funded={S.funded[F.key]} used={S.used[F.key]} planned={f < T.pay2Tok + 30} hi={hiOf(F.key)} dim={dim} />;
        })}
        {f >= T.billsIn - 6 && f < T.shopIn + 2 && <><Bills f={f} /><BillsSummary f={f} /></>}
        {f >= T.shopIn - 2 && f < T.repairIn + 2 && <PurchaseIntelligence f={f} />}
        {f >= T.repairIn - 4 && f < 700 && <Repair f={f} />}
        {f >= T.goalsIn - 4 && f < T.outcomes + 4 && <><GoalProgress f={f} k="children" r={{ x: 6, y: 290, w: 488, h: 290 }} /><GoalProgress f={f} k="savings" r={{ x: 506, y: 290, w: 488, h: 290 }} /><FinancialRecordOrganisation f={f} /></>}
        {f >= T.outcomes - 4 && <MonthEndFinancialSummary f={f} />}
      </HouseholdFinancialEnvironment>

      {/* headlines */}
      <Eyebrow text="One household · one month" at={6} out={T.hubMove + 10} color={M.lavender} />
      <Headline lines={["One household.", "One month."]} at={10} out={T.hubMove + 12} />
      <Eyebrow text="Programmable money" at={T.pay1 + 30} out={T.toMini + 18} />
      <Headline lines={["Money that knows", "where to go."]} at={T.pay1 + 34} out={T.toMini + 20} accent={1} />
      <Eyebrow text="Bills · debt · obligations" at={T.billsIn + 4} out={T.shopIn} />
      <Headline lines={["Responsibilities.", "Coordinated."]} at={T.billsIn + 8} out={T.shopIn} accent={1} />
      <Eyebrow text="Agentic commerce" at={T.shopIn + 6} out={T.repairIn} />
      <Headline lines={["Everyday spending.", "With intelligence."]} at={T.shopIn + 10} out={T.repairIn} accent={1} />
      <Eyebrow text="Adaptive plan" at={T.repairIn + 4} out={690} color={M.amber} />
      <Headline lines={["Life changed.", "Your priorities didn't have to."]} ats={[T.repairIn + 8, T.repairPaid - 6]} out={690} accent={1} />
      <Eyebrow text="Goals · records" at={T.goalsIn + 6} out={T.outcomes} color={M.green} />
      <Headline lines={["Goals, progressing.", "Financial records organised."]} ats={[T.goalsIn + 10, T.records + 6]} out={T.outcomes} accent={1} />
      <Eyebrow text="Month-end · simulated" at={T.outcomes + 4} out={T.brand} color={M.green} />
      <Headline lines={["Your money,", "working for your life."]} at={T.outcomes + 8} out={T.brand} accent={1} />

      {f >= 236 && f < T.outcomes + 4 && <RunningLedger received={S.received} handled={S.handled} t={p(f, 240, 14) * (1 - p(f, T.outcomes - 10, 12))} />}
      <MonthlyFinancialTimeline day={day} t={p(f, T.timelineIn, 16) * (1 - p(f, T.brand - 6, 10))} marks={MARKS} />
      {f >= T.brand - 2 && <FiniumBrandReveal at={T.brand} />}
      <Disclosure />
      {audio && <Audio src={staticFile("audio/month/mix.wav")} />}
    </AbsoluteFill>
  );
};

// ================================================================== 15-second edit: chronological segments of the same film
export const CUT15: [number, number][] = [[90, 210], [465, 535], [555, 690], [775, 900]];
export const MonthCut15: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  let at = 0;
  return (
    <AbsoluteFill>
      {CUT15.map(([a, b]) => { const s = at; at += b - a; return <Sequence key={a} from={s} durationInFrames={b - a}><Sequence from={-a}><MonthFilm audio={false} /></Sequence></Sequence>; })}
      {audio && <Audio src={staticFile("audio/month/cut15.wav")} />}
    </AbsoluteFill>
  );
};
export const MonthStill: React.FC<{ frame: number }> = ({ frame }) => <Sequence from={-frame}><MonthFilm audio={false} /></Sequence>;
