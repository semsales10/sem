import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, ease } from "../film/motion";
import {
  ApprovalRequest, BrandEndCard, ClipHeadline, DebtObligationCard, DebtRepaymentHub, FinancialFlowPath, FinancialPriorityIndicator, FlowParticle, K,
  ObligationChip, PlanComparison, ProductConceptDisclosure, RepaymentPlanCard, RuleChip, ScheduleConfirmation, UnexpectedExpenseCard,
  AMBER, AMBER_MIST, SEG, curveH, curveV, planBarX, segCenters, type Box,
} from "./components";
import { DEBTS, PLAN_ORIGINAL, PLAN_REVISED, T, stateAt, verifyFrame } from "./state";

/** FINIUM — A Life Beyond Debt. 30 s · 900 f. All figures come from ./state (integer cents). */
const S3 = 270, S4 = 420, S5 = 600, S6 = 766, BLUE = 800, BRAND = 806;

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type L = ReturnType<typeof layout>;
const layout = (v: boolean) => {
  if (v) {
    const s = 1.3, W = 1080, H = 1920;
    return {
      v, s, W, H,
      debt: [{ x: 60, y: 390, w: 465, h: 290 }, { x: 555, y: 390, w: 465, h: 290 }] as Box[],
      debtS1: [{ dx: 0, dy: 380, from: -720, rot: -2.5 }, { dx: 0, dy: 560, from: 720, rot: 2.5 }],
      chips: [{ x: 80, y: 1300, icon: "receipt", label: "Upcoming bills" }, { x: 590, y: 1380, icon: "cart", label: "Monthly expenses" }, { x: 140, y: 1470, icon: "house", label: "Rent · Jun 1" }, { x: 620, y: 1550, icon: "bolt", label: "Utilities · Jun 14" }] as const,
      plan: { x: 60, y: 760, w: 960, h: 320 } as Box,
      hub: { x: 540, y: 1152, size: 52 },
      prio: [{ x: 60, y: 1225, w: 300, h: 190 }, { x: 390, y: 1225, w: 300, h: 190 }, { x: 720, y: 1225, w: 300, h: 190 }] as Box[],
      rules: [{ x: 120, y: 1450, w: 840 }, { x: 120, y: 1535, w: 840 }, { x: 120, y: 1620, w: 840 }],
      proposal: { x: 60, y: 1225, w: 960, h: 232 } as Box,
      expense: { x: 60, y: 1492, w: 960, h: 150 } as Box,
      approval: { x: 60, y: 1474, w: 960, h: 366 } as Box,
      confirm: { x: 60, y: 1500, w: 960, h: 130 } as Box,
      head: { x: 80, y: 120, w: 920, size: 70, small: 60 },
      disclosureY: 1856, ds: 1.05,
    };
  }
  const s = 1.2, W = 1920, H = 1080;
  return {
    v, s, W, H,
    debt: [{ x: 720, y: 56, w: 560, h: 272 }, { x: 1300, y: 56, w: 560, h: 272 }] as Box[],
    debtS1: [{ dx: -380, dy: 280, from: -900, rot: -2.5 }, { dx: -300, dy: 420, from: 900, rot: 2.5 }],
    chips: [{ x: 110, y: 760, icon: "receipt", label: "Upcoming bills" }, { x: 420, y: 850, icon: "cart", label: "Monthly expenses" }, { x: 1620, y: 520, icon: "house", label: "Rent · Jun 1" }, { x: 1600, y: 800, icon: "bolt", label: "Utilities · Jun 14" }] as const,
    plan: { x: 720, y: 392, w: 1140, h: 304 } as Box,
    hub: { x: 642, y: 544, size: 46 },
    prio: [{ x: 720, y: 752, w: 368, h: 190 }, { x: 1106, y: 752, w: 368, h: 190 }, { x: 1492, y: 752, w: 368, h: 190 }] as Box[],
    rules: [{ x: 80, y: 430, w: 480 }, { x: 80, y: 516, w: 480 }, { x: 80, y: 602, w: 480 }],
    proposal: { x: 720, y: 752, w: 1140, h: 222 } as Box,
    expense: { x: 80, y: 440, w: 500, h: 210 } as Box,
    approval: { x: 70, y: 352, w: 520, h: 470 } as Box,
    confirm: { x: 70, y: 480, w: 520, h: 150 } as Box,
    head: { x: 80, y: 92, w: 560, size: 58, small: 50 },
    disclosureY: 1036, ds: 1,
  };
};

export const DebtFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L: L = layout(height > width);
  const s = L.s;
  const sp = (a: number, d: number, damping = 18) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 120, mass: 1 } });

  // ---- financial state for this frame (verified every frame; a violation fails the render)
  const st = stateAt(f);
  verifyFrame(st);
  const A = PLAN_ORIGINAL;

  // ---- choreography
  const cam = lerp(1.12, 1, kk(f, 0, 116, ease.soft)) * lerp(1, 1.012, kk(f, S5, 160, ease.inOut)) * lerp(1, 0.96, kk(f, S6, 30, ease.inOut));
  const lavBg = kk(f, 130, 80, ease.inOut);
  const blueT = kk(f, BLUE, 16, ease.inOut);
  const fadeAll = 1 - kk(f, BLUE + 4, 10);
  const organize = kk(f, 122, 34, ease.inOut);
  const hubT = sp(132, 22);
  const planT = sp(T.plan, 22);
  const seg: [number, number, number] = [kk(f, T.segCC, 14, ease.inOut), kk(f, T.segLoan, 14, ease.inOut), kk(f, T.segAdd, 18, ease.inOut)];
  const prioT = [0, 1, 2].map((i) => sp(S3 + 8 + i * 8, 20));
  const prioOut = 1 - kk(f, S4, 18);
  const ruleT = [0, 1, 2].map((i) => sp(S3 + 48 + i * 12, 18));
  const expT = sp(T.expense, 26, 16);
  const expOut = 1 - kk(f, S5, 14);
  const hl = kk(f, T.highlight, 12) * (1 - kk(f, T.activate, 20));
  const propT = sp(T.proposal, 22);
  const act = kk(f, T.activate, T.activateDur, ease.inOut); // gated by approval through st.activeAdditional
  const apprT = sp(T.approval, 22);
  const apprOut = 1 - kk(f, T.approve + 8, 14);
  const conT = sp(T.confirmed, 18);

  const status =
    f < T.highlight ? { label: "Active plan", c: K.lavDeep, bg: K.lavSoft, t: seg[2] }
    : !st.approved ? { label: "Current plan · still active", c: K.lavDeep, bg: K.lavSoft, t: 1 }
    : { label: "Updated · active", c: K.emerald, bg: K.emeraldMist, icon: "check" as const, t: kk(f, T.activate, 10) };

  // ---- geometry for paths
  const barX = planBarX(L.plan, s), barW = L.plan.w - 52 * s;
  const c = segCenters(barX, barW, 50000, DEBTS[0].required, DEBTS[1].required, A.additional);
  const pTop = L.plan.y;
  const debtBottom = (i: number) => ({ x: L.debt[i].x + L.debt[i].w / 2, y: L.debt[i].y + L.debt[i].h });
  const reqPaths = L.v
    ? [curveV({ x: c.cc, y: pTop }, debtBottom(0)), curveV({ x: c.loan, y: pTop }, debtBottom(1))]
    : [curveV({ x: c.cc, y: pTop }, debtBottom(0)), curveV({ x: c.loan, y: pTop }, debtBottom(1))];
  const hub = L.hub, hubR = hub.size * 0.75;
  const hubPrio = L.prio.map((b) => (L.v ? curveV({ x: hub.x, y: hub.y + hubR }, { x: b.x + b.w / 2, y: b.y }) : `M ${hub.x} ${hub.y + hubR} C ${hub.x} ${b.y + b.h / 2}, ${b.x - 40} ${b.y - 10}, ${b.x + b.w / 2} ${b.y}`));
  const hubPlan = L.v ? `M ${hub.x} ${hub.y - hubR} V ${L.plan.y + L.plan.h}` : `M ${hub.x + hubR} ${hub.y} H ${L.plan.x}`;
  const expPath = L.v ? `M ${L.expense.x + L.expense.w / 2} ${L.expense.y} V ${hub.y + hubR}` : curveH({ x: L.expense.x + L.expense.w, y: L.expense.y + L.expense.h / 2 }, { x: hub.x - hubR, y: hub.y });

  const headlines = [
    { text: "Debt isn't your only | financial responsibility.", inAt: 10, outAt: 112, size: L.head.small },
    { text: "One plan. | Multiple obligations.", inAt: 228, outAt: 266, size: L.head.size },
    { text: "Your repayments | fit into your life.", inAt: 330, outAt: 414, size: L.head.size },
    { text: "Life changes. | Your plan can adapt.", inAt: 548, outAt: 596, size: L.head.size },
    { text: "Progress, without losing | sight of everything else.", inAt: 726, outAt: 756, size: L.head.small },
    { text: "A life beyond debt.", inAt: 762, outAt: 850, size: L.head.size * 1.1 },
  ];

  const approvalRows: [string, string, string?][] = [
    ["Previous planned repayment", `$${A.total / 100}`],
    ["Proposed repayment", `$${PLAN_REVISED.total / 100}`, AMBER],
    ["Required payments preserved", `$${PLAN_REVISED.required / 100}`, K.emerald],
    ["Additional repayment reduced", `−$${(A.additional - PLAN_REVISED.additional) / 100}`],
  ];

  return (
    <AbsoluteFill style={{ background: K.porcelain, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 20% 8%, rgba(255,255,255,0.9), transparent 70%), radial-gradient(60% 45% at 90% 92%, rgba(145,121,203,0.10), transparent 70%)" }} />
      <AbsoluteFill style={{ opacity: lavBg, background: `linear-gradient(170deg, ${K.porcelain} 0%, ${K.lavSoft} 72%)` }} />
      <AbsoluteFill style={{ opacity: blueT, background: K.blue }}>
        <AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.45), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.20), transparent 70%)" }} />
      </AbsoluteFill>

      <Sequence name="Financial workspace" layout="none">
        <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 45%", opacity: fadeAll }}>
          {/* S1 secondary obligations: restrained, absorbed into the hub as the plan forms */}
          {f < 170 ? L.chips.map((ch, i) => {
            const toHub = kk(f, 124 + i * 4, 26, ease.inOut);
            return <ObligationChip key={ch.label} x={ch.x} y={ch.y} s={s * 1.05} icon={ch.icon} label={ch.label} t={sp(30 + i * 9, 20)} tx={(hub.x - ch.x - 90) * toHub} ty={(hub.y - ch.y - 20) * toHub} opacity={1 - toHub} />;
          }) : null}

          <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {/* required payments → their own obligations (additional stays unassigned) */}
            {reqPaths.map((d, i) => (
              <g key={i} opacity={1 - kk(f, S6, 20)}>
                <FinancialFlowPath d={d} draw={kk(f, T.paths + i * 8, 18)} color={i ? SEG.loan : SEG.cc} frame={f} width={2.5} />
                <FlowParticle d={d} k={kk(f, T.paths + 10 + i * 8, 22, ease.inOut)} color={i ? SEG.loan : SEG.cc} r={6} />
              </g>
            ))}
            {/* the debt plan is one priority among several */}
            <g opacity={prioOut}>
              {hubPrio.map((d, i) => <FinancialFlowPath key={i} d={d} draw={kk(f, S3 + 22 + i * 6, 18)} color={K.lav} frame={f} width={2} />)}
            </g>
            <g opacity={1 - kk(f, S6, 20)}><FinancialFlowPath d={hubPlan} draw={kk(f, 150, 16)} color={K.blue} frame={f} width={2} /></g>
            {/* changed circumstances travel to the hub */}
            <g opacity={1 - kk(f, S5 - 10, 14)}>
              <FinancialFlowPath d={expPath} draw={kk(f, T.pulse - 6, 14)} color={AMBER} frame={f} width={2.5} />
              {f >= T.pulse && f < T.pulse + 26 ? <FlowParticle d={expPath} k={kk(f, T.pulse, 24, ease.inOut)} color={AMBER} r={8} /> : null}
            </g>
          </svg>

          {/* debt obligations — persistent IDs DEBT-CC / DEBT-LOAN; balances come straight from state */}
          {DEBTS.map((d, i) => {
            const k = L.debtS1[i];
            const enter = sp(2 + i * 8, 26, 17);
            return (
              <DebtObligationCard key={d.id} b={L.debt[i]} s={s} name={d.name} icon={d.icon} due={d.due} balance={st.balances[i]} required={d.required} color={i ? SEG.loan : SEG.cc}
                planned={kk(f, T.paths + 14 + i * 8, 12)} note={kk(f, T.confirmed + 6, 14)} opacity={clamp01(enter * 1.5)}
                tx={k.from * (1 - enter) + k.dx * (1 - organize)} ty={k.dy * (1 - organize)} rot={k.rot * (1 - organize)} scale={lerp(1.04, 1, organize)} />
            );
          })}

          <DebtRepaymentHub cx={hub.x} cy={hub.y} size={hub.size} t={hubT} ring={kk(f, 140, 26)} pulse={kk(f, T.pulse + 22, 22)} frame={f} amber={kk(f, T.pulse + 22, 26)} />

          {f >= T.plan - 2 ? (
            <RepaymentPlanCard b={L.plan} s={s} t={planT} total={st.activeTotal} cc={DEBTS[0].required} loan={DEBTS[1].required} additional={st.activeAdditional} seg={seg} status={status} hl={hl}
              freed={A.additional - st.activeAdditional} freedT={act * (1 - kk(f, S6, 16))} />
          ) : null}

          {f >= S3 && f < S4 + 20
            ? [
                { icon: "house" as const, label: "Essential expenses", status: "Covered first", tone: K.emerald, tint: K.emeraldMist },
                { icon: "shield" as const, label: "Emergency reserve", status: "Protected balance", tone: K.lavDeep, tint: K.lavSoft },
                { icon: "chart" as const, label: "Debt repayment", status: `$${A.total / 100} / month plan`, tone: K.blue, tint: K.blueMist },
              ].map((p, i) => <FinancialPriorityIndicator key={p.label} b={L.prio[i]} s={s} t={prioT[i]} {...p} opacity={prioOut} />)
            : null}
          {f >= S3 + 40 && f < S4 + 20
            ? ["Required payments first", "Preserve protected balances", "Additional repayments follow your plan"].map((r, i) => (
                <RuleChip key={r} x={L.rules[i].x} y={L.rules[i].y} w={L.rules[i].w} s={s} label={r} t={ruleT[i]} check={kk(f, S3 + 62 + i * 12, 10)} dir={L.v ? (i % 2 ? 1 : -1) : -1} opacity={prioOut} />
              ))
            : null}

          {f >= T.expense && f < S5 + 16 ? <UnexpectedExpenseCard b={L.expense} s={s} t={expT} settled={kk(f, T.expense + 24, 16)} tx={(1 - expT) * (L.v ? 700 : -700)} opacity={expOut} stack={!L.v} /> : null}

          {f >= T.proposal && f < T.activate + T.activateDur + 4 ? (
            <PlanComparison b={L.proposal} s={s} t={propT} additional={st.proposalAdditional} freedT={kk(f, T.shrink, 12)} approved={st.approved ? 1 : 0}
              opacity={1 - act} ty={(L.plan.y + 100 * s - L.proposal.y) * act} />
          ) : null}

          {f >= T.approval && f < T.approve + 24 ? (
            <ApprovalRequest b={L.approval} s={s} t={apprT} pick={kk(f, T.pick, 8)} press={Math.sin(Math.PI * kk(f, T.pick + 2, 10))} done={0} opacity={apprOut} rows={approvalRows} />
          ) : null}
          {f >= T.confirmed ? <ScheduleConfirmation b={L.confirm} s={s} t={conT} opacity={1 - kk(f, S6 + 6, 16)} /> : null}
        </AbsoluteFill>
      </Sequence>

      <Sequence name="Headlines" layout="none">
        {headlines.map((h) =>
          f >= h.inAt - 1 && f < h.outAt + 18 ? (
            <div key={h.text} style={{ position: "absolute", left: L.head.x, top: L.head.y }}>
              <ClipHeadline frame={f} fps={fps} text={h.text} inAt={h.inAt} outAt={h.outAt} size={h.size} width={L.head.w} color={f >= BLUE + 8 ? K.white : K.charcoal} accent={["beyond", "debt."]} accentColor={f >= BLUE + 8 ? "#DCD2F8" : K.lavDeep} />
            </div>
          ) : null,
        )}
      </Sequence>

      {f >= BLUE ? <BrandEndCard frame={f} at={BRAND} s={L.v ? 1.12 : 1} vert={L.v} /> : null}
      <Sequence name="Disclosure" layout="none">
        <ProductConceptDisclosure W={L.W} y={L.disclosureY} s={L.ds} dark={blueT} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** 15 s: obligations → coordinated plan → unexpected expense → revised plan → brand. Re-timed master frames. */
const CUT = [
  { at: 0, from: 8, to: 100 },
  { at: 48, from: 150, to: 266 },
  { at: 108, from: 430, to: 596 },
  { at: 198, from: 612, to: 764 },
  { at: 322, from: 768, to: 899 },
];
const cutSource = (frame: number) => {
  for (let i = CUT.length - 1; i >= 0; i--) {
    const c = CUT[i];
    if (frame >= c.at) {
      const next = i < CUT.length - 1 ? CUT[i + 1].at : 450;
      return Math.min(c.to, Math.round(lerp(c.from, c.to, clamp01((frame - c.at) / Math.max(1, next - 1 - c.at)))));
    }
  }
  return 0;
};
export const DebtCut15: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = CUT.findIndex((c, i) => frame >= c.at && (i === CUT.length - 1 || frame < CUT[i + 1].at));
  const into = seg > 0 ? clamp01((frame - CUT[seg].at) / 4) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <DebtFilm frameOverride={CUT[seg - 1].to} /> : null}
      <AbsoluteFill style={{ opacity: into }}><DebtFilm frameOverride={cutSource(frame)} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
export { AMBER_MIST };
