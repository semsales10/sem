import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, ease } from "../film/motion";
import { font } from "../film/tokens";
import { FUNDS } from "../purpose/Film";
import {
  AllocationReconciliation, AuthorizationChecks, AuthorizationGate, BrandEndCard, DataPulse, FinancialAccountCard, FinancialEventCard, FinancialFlowPath,
  FiniumAutopilotHub, GoalCard, IncomeAllocation, K, KineticHeadline, NAVY, PermissionManifest, ProductConceptDisclosure, PurposeFundCard,
  RecurringObligation, ScenarioEvaluation, SimulatedExecution, SpendingEvent, UnexpectedEventCard, UserApproval, AMBER, AMBER_MIST, curveH, curveV, usd, type Box,
} from "./components";
import { FUND_PLAN, OBLIGATIONS, REPAIR, SPEND, T, oblState, stateAt, verifyFrame, type FundKey } from "./state";

/** FINIUM — Financial Autopilot. 54 s · 1,620 f. One continuous scenario; every amount comes from ./state. */
FUND_PLAN.forEach((p, i) => { if (FUNDS[i].key !== p.key || FUNDS[i].amt !== p.amt) throw new Error("Your Funds structure must match Every Dollar Has a Purpose"); });
const KEYS = FUND_PLAN.map((p) => p.key) as FundKey[];
const S2 = 120, S3 = 300, S4 = 510, S5 = 720, S6 = 930, S7 = 1140, S8 = 1380, S9 = 1500, BRAND = 1520;

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
type RGB = [number, number, number];
const mixRGB = (c1: RGB, c2: RGB, t: number): RGB => c1.map((v, i) => Math.round(lerp(v, c2[i], t))) as RGB;

const EVENTS = [
  { icon: "briefcase", title: "Paycheck received", sub: "Friday · direct deposit", tone: K.emerald, tint: K.emeraldMist },
  { icon: "house", title: "Rent due", sub: "June 1", tone: K.blue, tint: K.blueMist },
  { icon: "wifi", title: "Internet payment", sub: "Approaching · June 3", tone: K.blue, tint: K.blueMist },
  { icon: "cart", title: "Grocery transaction", sub: "Today", tone: K.lav, tint: "#EFEAFA" },
  { icon: "target", title: "Goal contribution", sub: "Summer trip", tone: K.lavDeep, tint: "#ECE6F8" },
] as const;
const NODES = [
  { icon: "bank", title: "Checking", short: "Checking", sub: "Connected · view only" },
  { icon: "calendar", title: "Recurring obligations", short: "Obligations", sub: "Rent, internet" },
  { icon: "wallet", title: "Your Funds", short: "Your Funds", sub: "Purpose-based allocations" },
  { icon: "shieldCheck", title: "Spending boundaries", short: "Boundaries", sub: "Your rules" },
  { icon: "target", title: "Financial goals", short: "Goals", sub: "Summer trip" },
] as const;

const layout = (v: boolean) => {
  if (v) {
    const s = 1.2;
    return {
      v, s, W: 1080, H: 1920,
      head: { x: 80, y: 110, w: 920, size: 66, small: 54 },
      events: [{ x: 90, y: 560, w: 520, h: 96, z: 1 }, { x: 470, y: 760, w: 520, h: 96, z: 0.93 }, { x: 110, y: 960, w: 520, h: 96, z: 0.88 }, { x: 480, y: 1160, w: 500, h: 96, z: 0.96 }, { x: 150, y: 1370, w: 520, h: 96, z: 0.9 }],
      nodes: [{ x: 60, y: 640, w: 440, h: 100 }, { x: 580, y: 640, w: 440, h: 100 }, { x: 320, y: 1400, w: 440, h: 100 }, { x: 580, y: 1180, w: 440, h: 100 }, { x: 60, y: 1180, w: 440, h: 100 }] as Box[],
      strip: [0, 1, 2, 3, 4].map((i) => ({ x: 60 + i * 195, y: 290, w: 180, h: 50 })) as Box[],
      hub2: { x: 540, y: 960 }, hub: { x: 540, y: 574 }, hubSize: 44,
      pay: { x: 60, y: 368, w: 960, h: 138 } as Box, paySlim: 76,
      fundX: 60, fundW: 960, fundY0: 650, fundH: 116, fundSlim: 62, gap: 12, slimOK: true,
      ob: [{ x: 60, y: 1306, w: 960, h: 150 }, { x: 60, y: 1472, w: 960, h: 150 }] as Box[],
      spend: { x: 60, y: 1306, w: 960, h: 150 } as Box, goal: { x: 60, y: 1472, w: 960, h: 112 } as Box,
      repair: { x: 60, y: 1090, w: 960, h: 124 } as Box, evalB: { x: 60, y: 1240, w: 960, h: 410 } as Box,
      manifest: { x: 60, y: 1240, w: 960, h: 228 } as Box, checks: { x: 60, y: 1488, w: 960, h: 296 } as Box,
      approval: { x: 60, y: 1240, w: 960, h: 316 } as Box, exec: { x: 60, y: 1240, w: 960, h: 130 } as Box,
      summary: { x: 60, y: 1306, w: 960, h: 400 } as Box,
      disclosureY: 1838, ds: 1.05, origin: "50% 62%",
    };
  }
  const s = 1.05;
  return {
    v, s, W: 1920, H: 1080,
    head: { x: 80, y: 96, w: 600, size: 56, small: 44 },
    events: [{ x: 800, y: 170, w: 460, h: 90, z: 1 }, { x: 1320, y: 300, w: 460, h: 90, z: 0.93 }, { x: 860, y: 470, w: 460, h: 90, z: 0.88 }, { x: 1360, y: 640, w: 460, h: 90, z: 0.96 }, { x: 900, y: 800, w: 460, h: 90, z: 0.9 }],
    nodes: [{ x: 760, y: 220, w: 400, h: 92 }, { x: 1440, y: 220, w: 400, h: 92 }, { x: 1100, y: 820, w: 400, h: 92 }, { x: 1440, y: 620, w: 400, h: 92 }, { x: 760, y: 620, w: 400, h: 92 }] as Box[],
    strip: [0, 1, 2, 3, 4].map((i) => ({ x: 760 + i * 216, y: 56, w: 204, h: 46 })) as Box[],
    hub2: { x: 1300, y: 520 }, hub: { x: 1010, y: 476 }, hubSize: 40,
    pay: { x: 740, y: 140, w: 540, h: 132 } as Box, paySlim: 72,
    fundX: 1300, fundW: 540, fundY0: 150, fundH: 116, fundSlim: 116, gap: 14, slimOK: false,
    ob: [{ x: 740, y: 572, w: 520, h: 150 }, { x: 740, y: 738, w: 520, h: 150 }] as Box[],
    spend: { x: 740, y: 572, w: 520, h: 150 } as Box, goal: { x: 740, y: 738, w: 520, h: 112 } as Box,
    repair: { x: 740, y: 566, w: 520, h: 116 } as Box, evalB: { x: 740, y: 698, w: 520, h: 324 } as Box,
    manifest: { x: 80, y: 330, w: 600, h: 226 } as Box, checks: { x: 740, y: 698, w: 520, h: 290 } as Box,
    approval: { x: 740, y: 698, w: 520, h: 318 } as Box, exec: { x: 740, y: 698, w: 520, h: 124 } as Box,
    summary: { x: 740, y: 572, w: 520, h: 318 } as Box,
    disclosureY: 1040, ds: 1, origin: "50% 50%",
  };
};

export const AutopilotFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(height > width);
  const s = L.s;
  const sp = (a: number, d: number, damping = 18) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 120, mass: 1 } });

  // ---- the committed financial state (verified each frame)
  const st = stateAt(f);
  verifyFrame(st);

  // ---- environments
  const lavT = kk(f, S2, 80, ease.inOut);
  const navT = kk(f, 990, 70, ease.inOut) * (1 - kk(f, S8, 40, ease.inOut));
  const blueT = kk(f, S9, 16, ease.inOut);
  const dark = navT > 0.5 || blueT > 0.5 ? 1 : 0;
  const bg = `rgb(${mixRGB(mixRGB([248, 247, 251], [233, 227, 246], lavT), [19, 23, 37], navT).join(",")})`;

  // ---- camera: overview → focus (S4–S7) → resolution (S8)
  const focus = kk(f, S4, 30, ease.inOut) * (1 - kk(f, S8, 40, ease.inOut));
  const camZ = lerp(1.05, 1, kk(f, 0, 140, ease.soft)) * lerp(1, 0.97, kk(f, S2, 60, ease.inOut)) * lerp(1, 1 / 0.97, kk(f, S3, 40, ease.inOut)) * lerp(1, L.v ? 1.015 : 1.008, focus) * lerp(1, 0.98, kk(f, S8, 40, ease.inOut));
  const out = 1 - kk(f, S9 + 4, 14);

  // ---- S1 events → S2 network nodes → S3 strip
  const toNode = kk(f, S2 + 6, 40, ease.inOut);
  const toStrip = kk(f, S3, 34, ease.inOut);
  const hubP = { x: lerp(L.hub2.x, L.hub.x, toStrip), y: lerp(L.hub2.y, L.hub.y, toStrip) };
  const hubT = sp(S2 + 18, 24);

  // ---- S3 income + allocation
  const payT = sp(T.incomeReceived - 8, 22);
  const allocDone = T.allocStart + 4 * T.allocStep + T.allocDur;
  const fundT = KEYS.map((_, i) => sp(T.allocStart - 14 + i * T.allocStep, 20));
  const paySlim = kk(f, S4, 24, ease.inOut) * (1 - kk(f, S8, 30, ease.inOut));

  // ---- focus per scene
  const focusKey: FundKey | null = f >= S4 && f < S5 ? "ess" : f >= S5 && f < S6 ? "every" : f >= S6 && f < S8 ? "safe" : null;
  const sceneK = (a: number, b: number) => kk(f, a, 20) * (1 - kk(f, b - 10, 20));
  const dimOf = (k: FundKey) => (k === "ess" ? 0 : sceneK(S4, S5)) * 1 + (k === "every" || k === "goals" ? 0 : sceneK(S5, S6)) + (k === "safe" ? 0 : sceneK(S6, S8));
  const slimOf = (k: FundKey) => (L.slimOK && k !== "safe" ? kk(f, S6, 26, ease.inOut) * (1 - kk(f, S8, 30, ease.inOut)) : 0);
  const glowOf = (k: FundKey) => (focusKey === k ? 0.7 : 0) * kk(f, f < S5 ? S4 : f < S6 ? S5 : S6, 14) + (k === "goals" ? 0.5 * sceneK(S5 + 100, S6) : 0);

  const heights = KEYS.map((k) => lerp(L.fundH, L.fundSlim, slimOf(k)));
  const fundBox = (i: number): Box => ({ x: L.fundX, y: L.fundY0 + heights.slice(0, i).reduce((a, b) => a + b + L.gap, 0), w: L.fundW, h: heights[i] });

  const subOf = (k: FundKey): string | undefined => {
    if (k === "ess") return f >= OBLIGATIONS[1].t.confirmed ? "Rent & Internet paid · $1,115" : st.reservedUnpaid > 0 ? `${usd(st.reservedUnpaid)} reserved for Rent & Internet` : undefined;
    if (k === "every") return f >= SPEND.recorded ? "Groceries −$85.00 recorded" : undefined;
    if (k === "safe") return f >= REPAIR.t.confirmed ? "Repair paid · $150 protected" : st.repairProposal && f >= REPAIR.t.proposed + 40 ? "Proposal −$200 · not applied" : undefined;
    if (k === "goals") return f >= S5 + 100 ? "Summer trip · still assigned" : undefined;
    return undefined;
  };

  // ---- S4 obligations
  const obT = [sp(OBLIGATIONS[0].t.identified - 6, 20), sp(OBLIGATIONS[1].t.identified - 6, 20)];
  const stepOf = (i: number) => ["pending", "identified", "reserved", "permitted", "initiated", "confirmed"].indexOf(oblState(i, f)) - 1;
  const obOut = 1 - kk(f, S5 - 4, 16);
  // ---- S5 everyday
  const spT = sp(SPEND.recorded - 16, 20), recT = kk(f, SPEND.recorded + 6, 10), goalT = sp(S5 + 96, 20);
  const s5Out = 1 - kk(f, S6 - 4, 16);
  // ---- S6 unexpected
  const repT = sp(REPAIR.t.proposed, 26, 16);
  const evalT = sp(REPAIR.t.evaluated, 22);
  const evalRows = [0, 1, 2].map((i) => kk(f, REPAIR.t.evaluated + 12 + i * 8, 10));
  const evalOut = 1 - kk(f, S7, 14);
  // ---- S7 authority
  const manT = sp(S7 + 8, 22), manRows = [0, 1, 2].map((i) => kk(f, S7 + 18 + i * 10, 12));
  const chkAt = [S7 + 60, S7 + 70, S7 + 80, S7 + 90];
  const chkT = sp(S7 + 44, 20);
  const chkOut = 1 - kk(f, REPAIR.t.approvalRequired, 14);
  const apprT = sp(REPAIR.t.approvalRequired, 22);
  const pick = kk(f, REPAIR.t.pick, 8), press = Math.sin(Math.PI * kk(f, REPAIR.t.pick + 2, 10));
  const apprOut = 1 - kk(f, REPAIR.t.approved + 2, 8);
  const execT = sp(REPAIR.t.initiated, 18);
  const s7Out = 1 - kk(f, S8, 16);
  const repairStatus = f >= REPAIR.t.confirmed ? { t: "Paid · confirmed", c: K.emerald, bg: K.emeraldMist } : f >= REPAIR.t.approved ? { t: "Approved", c: K.blue, bg: K.blueMist } : f >= REPAIR.t.approvalRequired ? { t: "Awaiting your approval", c: AMBER, bg: AMBER_MIST } : { t: "Proposed", c: AMBER, bg: AMBER_MIST };
  // ---- S8
  const sumT = sp(S8 + 30, 22), sumRows = [0, 1, 2, 3].map((i) => kk(f, S8 + 40 + i * 10, 12));
  const sweep = kk(f, S8 + 60, 40, ease.inOut);

  // ---- paths
  const hubR = L.hubSize * 1.25;
  const nodeBox = (i: number) => lerpBox(L.nodes[i], L.strip[i], toStrip);
  const nodeToHub = (i: number) => {
    const b = nodeBox(i);
    return curveV({ x: b.x + b.w / 2, y: b.y + (b.y < hubP.y ? b.h : 0) }, { x: hubP.x, y: hubP.y + (b.y < hubP.y ? -hubR : hubR) });
  };
  const allocPath = (i: number) => {
    const b = fundBox(i), m = b.y + b.h / 2;
    return L.v ? `M ${L.hub.x - hubR} ${L.hub.y} H ${42 - i * 5} V ${m} H ${b.x}` : curveH({ x: L.hub.x + hubR, y: L.hub.y }, { x: b.x, y: m });
  };
  const rightLink = (from: Box, to: Box, lane: number) => {
    const a = from.y + from.h / 2, b = to.y + to.h / 2;
    return L.v ? `M ${from.x + from.w} ${a} H ${1044 + lane * 8} V ${b} H ${to.x + to.w}` : curveH({ x: to.x + to.w, y: b }, { x: from.x, y: a });
  };
  const essB = fundBox(0), everyB = fundBox(1), safeB = fundBox(2), goalsB = fundBox(3);
  const repairToHub = L.v ? `M ${L.repair.x + L.repair.w} ${L.repair.y + 40} H 1050 V ${L.hub.y} H ${L.hub.x + hubR}` : curveH({ x: L.repair.x + L.repair.w, y: L.repair.y + 40 }, { x: L.hub.x + hubR, y: L.hub.y });
  const gate = L.v ? { x: 1046, y: safeB.y + safeB.h + 70 } : { x: 1250, y: safeB.y + safeB.h / 2 };
  const exec1 = L.v ? `M ${safeB.x + safeB.w} ${safeB.y + safeB.h / 2} H 1046 V ${gate.y}` : `M ${safeB.x} ${gate.y} H ${gate.x}`;
  const exec2 = L.v ? `M 1046 ${gate.y} V ${L.repair.y + L.repair.h / 2} H ${L.repair.x + L.repair.w}` : `M ${gate.x} ${gate.y} Q ${L.repair.x + L.repair.w - 60} ${gate.y} ${L.repair.x + L.repair.w - 60} ${L.repair.y}`;
  const execOn = kk(f, S7 + 100, 14) * s7Out;

  const headlines = [
    { text: "Your financial life | never stands still.", inAt: 12, outAt: 112, size: L.head.size, accentAt: [] as number[] },
    { text: "One financial life. | Working together.", inAt: 196, outAt: 292, size: L.head.size, accentAt: [4, 5] },
    { text: "Every dollar | knows where to go.", inAt: 436, outAt: 504, size: L.head.size, accentAt: [] },
    { text: "Financial responsibilities, | coordinated.", inAt: 654, outAt: 714, size: L.head.small, accentAt: [] },
    { text: "Spend. Save. | Keep moving forward.", inAt: 852, outAt: 924, size: L.head.size, accentAt: [] },
    { text: "Life changes. Your finances | should be able to respond.", inAt: 1064, outAt: 1134, size: L.head.small, accentAt: [] },
    { text: "Automation within | your rules.", inAt: 1334, outAt: 1376, size: L.head.size, accentAt: [2, 3] },
    { text: "Financial Autopilot.", inAt: 1404, outAt: 1494, size: L.head.size * 1.1, accentAt: [] },
  ];
  const accentColor = dark ? "#D3C7F7" : K.lavDeep;
  const textColor = dark ? K.white : K.charcoal;

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 45% at 18% 6%, rgba(255,255,255,${0.7 * (1 - navT)}), transparent 70%), radial-gradient(55% 45% at 92% 96%, rgba(145,121,203,${0.14 + 0.1 * navT}), transparent 70%)` }} />
      <AbsoluteFill style={{ opacity: blueT, background: K.blue }}>
        <AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.45), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.2), transparent 70%)" }} />
      </AbsoluteFill>

      <Sequence name="Financial network" layout="none">
        <AbsoluteFill style={{ transform: `scale(${camZ})`, transformOrigin: L.origin, opacity: out }}>
          <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {/* S1: thin, incomplete paths between events */}
            {f < S2 + 50
              ? L.events.slice(0, 4).map((e, i) => {
                  const n = L.events[i + 1];
                  return <FinancialFlowPath key={i} d={curveV({ x: e.x + e.w / 2, y: e.y + e.h }, { x: n.x + n.w / 2, y: n.y })} draw={0.45 * kk(f, 54 + i * 10, 30)} color={K.lav} frame={f} width={1.6} opacity={1 - toNode} />;
                })
              : null}
            {/* the network: every object connected to the hub (information, not funds) */}
            {f >= S2 + 20
              ? NODES.map((_, i) => (
                  <g key={i} opacity={0.75 * (1 - 0.4 * navT)}>
                    <FinancialFlowPath d={nodeToHub(i)} draw={kk(f, S2 + 40 + i * 8, 24)} color={K.lav} frame={f} width={1.8} />
                    {f < S3 ? <DataPulse d={nodeToHub(i)} k={kk(f, S2 + 60 + i * 10, 34, ease.inOut)} color={K.blue} r={5} /> : null}
                  </g>
                ))
              : null}
            {/* paycheck → hub → five Funds */}
            {f >= T.incomeReceived ? (
              <g opacity={1 - 0.5 * navT}>
                <FinancialFlowPath d={L.v ? `M ${L.hub.x} ${L.pay.y + lerp(L.pay.h, L.paySlim, paySlim)} V ${L.hub.y - hubR}` : curveV({ x: L.pay.x + L.pay.w / 2, y: L.pay.y + lerp(L.pay.h, L.paySlim, paySlim) }, { x: L.hub.x, y: L.hub.y - hubR })} draw={kk(f, T.incomeReceived + 6, 12)} color={K.emerald} frame={f} width={2.4} />
                {KEYS.map((k, i) => (
                  <g key={k} opacity={1 - 0.6 * dimOf(k)}>
                    <FinancialFlowPath d={allocPath(i)} draw={kk(f, T.allocStart - 6 + i * T.allocStep, 16)} color={FUNDS[i].color} frame={f} width={2} />
                    {f >= T.allocStart && f < T.allocStart + i * T.allocStep + T.allocDur + 4 ? <DataPulse d={allocPath(i)} k={kk(f, T.allocStart + i * T.allocStep, T.allocDur, ease.inOut)} color={FUNDS[i].color} r={6} /> : null}
                    {/* the network stays alive: quiet coordination pulses */}
                    {f > allocDone + 20 && navT < 0.3 && f < S9 ? <g opacity={0.45}><DataPulse d={allocPath(i)} k={((f - allocDone + i * 37) % 150) / 150} color={FUNDS[i].color} r={4} /></g> : null}
                    {f >= S8 + 60 && f < S8 + 104 ? <DataPulse d={allocPath(i)} k={sweep} color={FUNDS[i].color} r={6} /> : null}
                  </g>
                ))}
              </g>
            ) : null}
            {/* S4: Essentials → obligations */}
            {f >= S4 && f < S5 + 10
              ? OBLIGATIONS.map((o, i) => <FinancialFlowPath key={o.id} d={rightLink(essB, L.ob[i], i)} draw={kk(f, o.t.identified + 4, 16)} color={K.blue} frame={f} width={2.2} opacity={obOut} />)
              : null}
            {OBLIGATIONS.map((o, i) => (f >= o.t.initiated && f < o.t.confirmed + 4 ? <DataPulse key={o.id} d={rightLink(essB, L.ob[i], i)} k={kk(f, o.t.initiated, o.t.confirmed - o.t.initiated, ease.inOut)} color={K.blue} r={6} /> : null))}
            {/* S5: spending → Everyday, goal ↔ Goals */}
            {f >= S5 && f < S6 + 10 ? (
              <g opacity={s5Out}>
                <FinancialFlowPath d={rightLink(everyB, L.spend, 0)} draw={kk(f, SPEND.recorded - 6, 14)} color={K.lav} frame={f} width={2.2} />
                {f < SPEND.recorded + 14 ? <DataPulse d={rightLink(everyB, L.spend, 0)} k={kk(f, SPEND.recorded - 4, 16, ease.inOut)} color={K.lav} r={6} /> : null}
                <FinancialFlowPath d={rightLink(goalsB, L.goal, 1)} draw={kk(f, S5 + 104, 14)} color={K.lavDeep} frame={f} width={2} />
              </g>
            ) : null}
            {/* S6: amber pulse to the hub */}
            {f >= REPAIR.t.proposed + 10 && f < S7 + 10 ? (
              <g opacity={1 - kk(f, S7, 12)}>
                <FinancialFlowPath d={repairToHub} draw={kk(f, REPAIR.t.proposed + 14, 14)} color={AMBER} frame={f} width={2.4} />
                {f < REPAIR.t.proposed + 52 ? <DataPulse d={repairToHub} k={kk(f, REPAIR.t.proposed + 22, 26, ease.inOut)} color={AMBER} r={7} /> : null}
              </g>
            ) : null}
            {/* S7: execution path stops at the authorization boundary until approval */}
            {f >= S7 + 100 ? (
              <g opacity={execOn}>
                <FinancialFlowPath d={exec1} draw={kk(f, S7 + 100, 16)} color={f >= REPAIR.t.approved ? K.emerald : AMBER} frame={f} width={2.6} />
                <FinancialFlowPath d={exec2} draw={kk(f, REPAIR.t.approved + 4, 14)} color={K.emerald} frame={f} width={2.6} />
                {f >= REPAIR.t.approved && f < REPAIR.t.confirmed ? <DataPulse d={`${exec1} ${exec2.replace("M", "L")}`} k={kk(f, REPAIR.t.approved, REPAIR.t.confirmed - REPAIR.t.approved - 4, ease.inOut)} color={K.emerald} r={7} /> : null}
              </g>
            ) : null}
          </svg>

          {/* S1 events, morphing into the S2 network objects */}
          {f < S2 + 60
            ? EVENTS.map((e, i) => {
                const b = L.events[i], n = L.nodes[i];
                const drift = Math.sin((f + i * 40) / 34) * 6 * s * (1 - toNode);
                return <FinancialEventCard key={e.title} b={{ x: lerp(b.x, n.x, toNode), y: lerp(b.y, n.y, toNode), w: lerp(b.w, n.w, toNode), h: lerp(b.h, n.h, toNode) }} s={s} t={sp(4 + i * 12, 20)} icon={e.icon} title={e.title} sub={e.sub} tone={e.tone} tint={e.tint} ty={drift} scale={lerp(b.z, 1, toNode)} opacity={1 - kk(f, S2 + 30, 20)} />;
              })
            : null}
          {f >= S2 + 30
            ? NODES.map((n, i) => {
                const b = nodeBox(i);
                return <FinancialAccountCard key={n.title} b={b} s={s * lerp(1, 0.86, toStrip)} t={kk(f, S2 + 30, 20)} icon={n.icon} title={toStrip > 0.5 ? n.short : n.title} sub={n.sub} tone={K.lavDeep} tint={K.lavSoft} opacity={1 - 0.25 * navT} />;
              })
            : null}

          {f >= S2 + 10 && f < S9 + 20 ? <FiniumAutopilotHub cx={f < S3 ? hubP.x : hubP.x} cy={hubP.y} size={L.hubSize} t={hubT} ring={kk(f, S2 + 24, 30)} pulse={kk(f, REPAIR.t.approved, 24)} frame={f} amber={kk(f, REPAIR.t.proposed + 46, 26)} dark={navT > 0.5} /> : null}

          {f >= T.incomeReceived - 10 ? <IncomeAllocation b={{ ...L.pay, h: lerp(L.pay.h, L.paySlim, paySlim) }} s={s} t={payT} received={st.received} unallocated={st.unallocated} allocT={kk(f, T.allocStart, 10)} slim={paySlim} /> : null}

          {f >= T.allocStart - 16
            ? KEYS.map((k, i) => (
                <PurposeFundCard key={k} f={FUNDS[i]} b={fundBox(i)} s={s} value={st.funds[k]} t={fundT[i]} slim={slimOf(k)} dim={Math.min(1, dimOf(k))} glow={glowOf(k)} sub={subOf(k)} />
              ))
            : null}

          {/* S4 */}
          {f >= OBLIGATIONS[0].t.identified - 8 && f < S5 + 12
            ? OBLIGATIONS.map((o, i) => <RecurringObligation key={o.id} b={L.ob[i]} s={s} t={obT[i]} icon={o.icon} name={o.name} amt={o.amt} due={o.due} step={stepOf(i)} receipt={o.receipt} receiptT={kk(f, o.t.confirmed, 10)} opacity={obOut} />)
            : null}
          {/* S5 */}
          {f >= SPEND.recorded - 18 && f < S6 + 12 ? <SpendingEvent b={L.spend} s={s} t={spT} recordT={recT} opacity={s5Out} /> : null}
          {f >= S5 + 94 && f < S6 + 12 ? <GoalCard b={L.goal} s={s} t={goalT} opacity={s5Out} /> : null}
          {/* S6–S7 */}
          {f >= REPAIR.t.proposed && f < S8 + 16 ? <UnexpectedEventCard b={L.repair} s={s} t={repT} status={repairStatus.t} statusC={repairStatus.c} statusBg={repairStatus.bg} opacity={s7Out} /> : null}
          {f >= REPAIR.t.evaluated && f < S7 + 16 ? <ScenarioEvaluation b={L.evalB} s={s} t={evalT} rowT={evalRows} repairT={kk(f, REPAIR.t.evaluated + 40, 24, ease.inOut)} opacity={evalOut} /> : null}
          {f >= S7 + 6 && f < S8 + 16 ? <PermissionManifest b={L.manifest} s={s} t={manT} rowT={manRows} opacity={(L.v ? chkOut : 1) * s7Out} /> : null}
          {f >= S7 + 40 && f < REPAIR.t.approvalRequired + 16 ? <AuthorizationChecks b={L.checks} s={s} t={chkT} frame={f} at={chkAt} approved={false} opacity={chkOut} /> : null}
          {f >= S7 + 100 && f < S8 + 16 ? <AuthorizationGate x={gate.x} y={gate.y} s={s} t={execOn} open={f >= REPAIR.t.approved ? 1 : 0} vertical={L.v} /> : null}
          {f >= REPAIR.t.approvalRequired && f < REPAIR.t.approved + 20 ? <UserApproval b={L.approval} s={s} t={apprT} pick={pick} press={press} opacity={apprOut} /> : null}
          {f >= REPAIR.t.initiated && f < S8 + 16 ? <SimulatedExecution b={L.exec} s={s} t={execT} confirmed={f >= REPAIR.t.confirmed} spin={kk(f, REPAIR.t.initiated, 24)} opacity={s7Out} /> : null}
          {/* S8 */}
          {f >= S8 + 24 ? (
            <AllocationReconciliation b={L.summary} s={s} t={sumT} rowT={sumRows} received={st.received} spent={st.spent} remaining={st.received - st.spent}
              history={[{ label: "Rent · confirmed", amt: OBLIGATIONS[0].amt }, { label: "Internet · confirmed", amt: OBLIGATIONS[1].amt }, { label: "Groceries · recorded", amt: SPEND.amt }, { label: "Home repair · approved & confirmed", amt: REPAIR.amt }]} />
          ) : null}
        </AbsoluteFill>
      </Sequence>

      <Sequence name="Headlines" layout="none">
        {headlines.map((h) =>
          f >= h.inAt - 1 && f < h.outAt + 18 ? (
            <div key={h.text} style={{ position: "absolute", left: L.head.x, top: L.head.y }}>
              <KineticHeadline frame={f} fps={fps} text={h.text} inAt={h.inAt} outAt={h.outAt} size={h.size} width={L.head.w} color={textColor} accentAt={h.accentAt} accentColor={accentColor} />
            </div>
          ) : null,
        )}
        {f >= 1416 && f < S9 + 12 ? (
          <div style={{ position: "absolute", left: L.head.x, top: L.head.y + L.head.size * 1.1 * 1.15 }}>
            <KineticHeadline frame={f} fps={fps} text="Less financial administration. | More room for life." inAt={1416} outAt={1494} size={L.v ? 38 : 34} width={L.head.w} color={K.slate} accentAt={[4, 5, 6]} accentColor={K.lavDeep} />
          </div>
        ) : null}
      </Sequence>

      <Sequence name="Brand" layout="none">
        {f >= S9 ? (
          <>
            <div style={{ position: "absolute", left: 0, width: L.W, top: L.v ? 260 : 130, display: "flex", flexDirection: L.v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: L.v ? 6 : 28 }}>
              {["You earn.", "You spend.", "We handle the rest."].map((l, i) => {
                const k = kk(f, S9 + 6 + i * 12, 14);
                return (
                  <div key={l} style={{ overflow: "hidden", paddingBottom: "0.1em" }}>
                    <div style={{ fontFamily: "inherit", transform: `translateY(${(1 - k) * 110}%)` }}>
                      <span style={{ fontFamily: font.display, fontSize: L.v ? 72 : 54, fontWeight: 600, letterSpacing: "-0.04em", color: i === 2 ? K.white : "rgba(255,255,255,0.78)", whiteSpace: "nowrap" }}>{l}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ position: "absolute", inset: 0, top: L.v ? 140 : 90 }}>
              <BrandEndCard frame={f} at={BRAND} s={L.v ? 1.05 : 0.95} vert={L.v} />
            </div>
          </>
        ) : null}
      </Sequence>

      <Sequence name="Disclosure" layout="none">
        <ProductConceptDisclosure W={L.W} y={L.disclosureY} s={L.ds} dark={dark} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- standalone edits (re-timed master frames, never contradicting state)
type Cut = { at: number; from: number; to: number }[];
/** 30 s: income → purposeful allocation → bills → (recorded spend) → unexpected expense → approval → updated state → CTA. */
export const CUT30: Cut = [
  { at: 0, from: 160, to: 299 }, { at: 70, from: 300, to: 509 }, { at: 240, from: 520, to: 714 }, { at: 380, from: 770, to: 836 },
  { at: 430, from: 950, to: 1130 }, { at: 550, from: 1150, to: 1376 }, { at: 720, from: 1400, to: 1496 }, { at: 780, from: 1500, to: 1619 },
];
/** 15 s: income → Your Funds (with the two bill confirmations and the recorded spend, so no number changes unexplained) → adaptive event → user control → brand. */
export const CUT15: Cut = [
  { at: 0, from: 300, to: 480 }, { at: 100, from: 590, to: 650 }, { at: 130, from: 784, to: 820 }, { at: 154, from: 960, to: 1100 },
  { at: 220, from: 1236, to: 1350 }, { at: 330, from: 1500, to: 1619 },
];
const cutSource = (cut: Cut, total: number, frame: number) => {
  for (let i = cut.length - 1; i >= 0; i--) {
    const c = cut[i];
    if (frame >= c.at) {
      const next = i < cut.length - 1 ? cut[i + 1].at : total;
      return Math.min(c.to, Math.round(lerp(c.from, c.to, clamp01((frame - c.at) / Math.max(1, next - 1 - c.at)))));
    }
  }
  return 0;
};
const CutFilm: React.FC<{ cut: Cut; total: number }> = ({ cut, total }) => {
  const frame = useCurrentFrame();
  const seg = cut.findIndex((c, i) => frame >= c.at && (i === cut.length - 1 || frame < cut[i + 1].at));
  const into = seg > 0 ? clamp01((frame - cut[seg].at) / 5) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <AutopilotFilm frameOverride={cut[seg - 1].to} /> : null}
      <AbsoluteFill style={{ opacity: into }}><AutopilotFilm frameOverride={cutSource(cut, total, frame)} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
export const AutopilotCut30: React.FC = () => <CutFilm cut={CUT30} total={900} />;
export const AutopilotCut15: React.FC = () => <CutFilm cut={CUT15} total={450} />;
export { NAVY };
