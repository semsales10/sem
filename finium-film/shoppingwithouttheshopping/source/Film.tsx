import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, ease } from "../film/motion";
import {
  ActivitySummary, ApprovalRequest, BrandEndCard, ClipHeadline, ConceptDisclosure, DelegatedTaskCard, ExecutionConfirmation, FinancialAllocationCard,
  FinancialFlowPath, FiniumAllocationHub, FlowParticle, K, MerchantComparisonCard, PolicyEvaluation, RequirementsPanel, SearchProgress, ShoppingBasket,
  SpendingAuthority, TransactionReceipt, UserPreferenceChip, AMBER, AMBER_MIST, RED, RED_MIST, GLASS, Tx, curveV, type Box, type MStatus,
} from "./components";
import { AT, ORDER, PICK, REMAINING, SCENARIO, SELECTED, eligible, reached, stateAt, total, verifyFrame } from "./state";

/** FINIUM — Shopping Without the Shopping. 32 s · 960 f. Every figure and state comes from ./state. */
const S3 = 270, S4 = 480, S5 = 630, S6 = 780, CONV = 846, BRAND = 864;
const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

const layout = (v: boolean) =>
  v
    ? {
        v, s: 1.3, W: 1080, H: 1920, wide: true,
        head: { x: 80, y: 120, w: 920, size: 66 },
        task: { x: 60, y: 720, w: 960, h: 430 } as Box, taskC: { x: 60, y: 326, w: 960, h: 132 } as Box, taskText: [64, 31],
        basket: { x: 60, y: 500, w: 470, h: 450 } as Box, req: { x: 550, y: 500, w: 470, h: 450 } as Box,
        hub2: { x: 540, y: 1090 }, hub3: { x: 540, y: 744 }, hub4: { x: 540, y: 792 }, hubSize: 48,
        search: { x: 140, y: 1180, w: 800, h: 72 } as Box, search3: { x: 140, y: 1650, w: 800, h: 72 } as Box,
        chipsY: 476, chipsX: 60,
        ceiling: { x: 60, y: 556, w: 960, h: 124 } as Box,
        merch: [{ x: 60, y: 820, w: 960, h: 250 }, { x: 60, y: 1090, w: 960, h: 250 }, { x: 60, y: 1360, w: 960, h: 250 }] as Box[],
        b4: { x: 60, y: 478, w: 960, h: 250 } as Box,
        policy: { x: 60, y: 852, w: 960, h: 312 } as Box, approval: { x: 60, y: 852, w: 960, h: 372 } as Box, confirm: { x: 60, y: 852, w: 960, h: 140 } as Box,
        alloc: { x: 60, y: 1250, w: 960, h: 262 } as Box,
        summary: { x: 60, y: 690, w: 960, h: 330 } as Box, receipt: { x: 60, y: 1060, w: 960, h: 214 } as Box,
        disclosureY: 1856, ds: 1.05, centre: { x: 540, y: 900 },
      }
    : {
        v, s: 1.15, W: 1920, H: 1080, wide: false,
        head: { x: 90, y: 110, w: 620, size: 60 },
        task: { x: 780, y: 330, w: 1060, h: 380 } as Box, taskC: { x: 780, y: 56, w: 1060, h: 118 } as Box, taskText: [58, 28],
        basket: { x: 780, y: 210, w: 510, h: 410 } as Box, req: { x: 1330, y: 210, w: 510, h: 410 } as Box,
        hub2: { x: 1310, y: 716 }, hub3: { x: 1310, y: 900 }, hub4: { x: 1160, y: 415 }, hubSize: 42,
        search: { x: 1010, y: 800, w: 600, h: 62 } as Box, search3: { x: 1010, y: 960, w: 600, h: 62 } as Box,
        chipsY: 192, chipsX: 780,
        ceiling: { x: 780, y: 254, w: 1060, h: 112 } as Box,
        merch: [{ x: 780, y: 392, w: 340, h: 440 }, { x: 1140, y: 392, w: 340, h: 440 }, { x: 1500, y: 392, w: 340, h: 440 }] as Box[],
        b4: { x: 760, y: 200, w: 340, h: 440 } as Box,
        policy: { x: 1230, y: 200, w: 610, h: 312 } as Box, approval: { x: 1230, y: 200, w: 610, h: 410 } as Box, confirm: { x: 1230, y: 200, w: 610, h: 140 } as Box,
        alloc: { x: 1230, y: 640, w: 610, h: 290 } as Box,
        summary: { x: 780, y: 250, w: 500, h: 340 } as Box, receipt: { x: 1310, y: 250, w: 530, h: 236 } as Box,
        disclosureY: 1036, ds: 1, centre: { x: 1310, y: 520 },
      };

export const ShopFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(height > width);
  const s = L.s;
  const sp = (a: number, d: number, damping = 18) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 120, mass: 1 } });

  const st = stateAt(f);
  verifyFrame(st);
  const M = SCENARIO.merchants;
  const selIdx = M.findIndex((m) => m.id === SELECTED.id);

  // ---- camera: settle in, stable during comparison, gentle reposition into financial context, converge at the end
  const conv = kk(f, CONV, 20, ease.inOut);
  const camZ = lerp(1.04, 1, kk(f, 0, 110, ease.soft)) * lerp(1, 0.985, kk(f, S4, 60, ease.inOut)) * lerp(1, 1.015, kk(f, S4 + 60, 90, ease.inOut));
  const camY = (L.v ? 18 : 0) * Math.sin(Math.PI * kk(f, S4, 70, ease.inOut));

  // ---- S1/S2 task
  const taskT = sp(2, 22);
  const taskM = kk(f, 122, 26, ease.inOut);
  const taskBox = lerpBox(L.task, L.taskC, taskM);
  const taskOut = 1 - kk(f, S6, 16);
  const statusLabel = f < AT.parsed ? "Requested" : f < AT.compared ? "Understanding request" : f < AT.proposed ? "Comparing" : f < AT.approved ? "Awaiting your approval" : f < AT.confirmed ? "Approved" : "Completed";
  // ---- S2 basket + requirements, absorbed into the task as preference chips in S3
  const bT = sp(150, 20), rT = sp(160, 20);
  const absorb = kk(f, S3, 26, ease.inOut);
  const itemT = SCENARIO.basket.map((_, i) => kk(f, 166 + i * 7, 10));
  const reqRows = [
    { label: "Requested products", value: `${SCENARIO.basket.length} items` },
    { label: "Preferred substitutions", value: "Similar items allowed" },
    { label: "Delivery requirements", value: "Saturday · 9–12" },
    { label: "Maximum total", value: `$${SCENARIO.limit / 100}.00 incl. tax & fees` },
  ];
  const reqT = reqRows.map((_, i) => kk(f, 190 + i * 10, 10));
  const hubPos = f < S3 ? L.hub2 : f < S4 ? { x: lerp(L.hub2.x, L.hub3.x, kk(f, S3, 24, ease.inOut)), y: lerp(L.hub2.y, L.hub3.y, kk(f, S3, 24, ease.inOut)) } : { x: lerp(L.hub3.x, L.hub4.x, kk(f, S4, 30, ease.inOut)), y: lerp(L.hub3.y, L.hub4.y, kk(f, S4, 30, ease.inOut)) };
  const hubT = sp(206, 22) * (1 - kk(f, S6, 16));
  const searchT = sp(236, 18);
  const searchP = kk(f, 246, 84, ease.inOut);
  const searchBox = lerpBox(L.search, L.search3, kk(f, S3, 24, ease.inOut));

  // ---- S3 merchants
  const mT = M.map((_, i) => sp(290 + i * 14, 24, 17));
  const countT = M.map((_, i) => kk(f, 300 + i * 14, 16, ease.inOut));
  const rowsT = M.map((_, i) => [kk(f, 340 + i * 6, 8), kk(f, 352 + i * 6, 8), kk(f, 364 + i * 6, 8)]);
  const ceilT = sp(358, 20);
  const pillT = M.map((_, i) => kk(f, 386 + i * 6, 10));
  const cIdx = M.findIndex((m) => !eligible(m));
  const excl = kk(f, 400, 14);
  const linkT = kk(f, 410, 20, ease.inOut);
  const selT = kk(f, AT.proposed, 14);
  const exitOthers = kk(f, S4, 20, ease.inOut);
  const toFront = kk(f, S4 + 4, 30, ease.inOut);

  // ---- S4 financial context
  const allocT = sp(500, 22);
  const projT = kk(f, 522, 26, ease.inOut);
  const policyT = sp(530, 20);
  const policyOut = 1 - kk(f, S5, 14);
  const pathDraw = kk(f, 580, 20, ease.inOut);
  // ---- S5 decision
  const apprT = sp(S5 + 8, 22);
  const pick = kk(f, PICK, 8);
  const press = Math.sin(Math.PI * kk(f, PICK + 2, 10));
  const apprOut = 1 - kk(f, AT.approved + 8, 12);
  const pulse = kk(f, AT.approved + 2, AT.executed - AT.approved - 2, ease.inOut);
  const confT = sp(AT.executed, 18);
  const s6Out = 1 - kk(f, S6, 16);
  // ---- S6
  const sumT = sp(S6 + 8, 22), recT = sp(S6 + 30, 22);
  const sumRowT = [0, 1, 2, 3].map((i) => kk(f, S6 + 16 + i * 6, 10));

  const merchStatus = (i: number): MStatus => {
    const ok = eligible(M[i]);
    if (!ok) return [{ label: "Exceeds limit", c: RED, bg: RED_MIST, icon: "x", t: pillT[i] }];
    const out: MStatus = [{ label: "Within limit", c: K.emerald, bg: K.emeraldMist, icon: "check", t: pillT[i] }];
    if (i === selIdx) {
      if (f < AT.proposed + 30) out.push({ label: "Lowest eligible total", c: K.blue, bg: K.blueMist, t: kk(f, 418, 10) });
      else out.push(f < AT.approved ? { label: "Proposal · awaiting approval", c: AMBER, bg: AMBER_MIST, icon: "clock", t: kk(f, AT.proposed + 30, 10) } : f < AT.confirmed ? { label: "Approved by you", c: K.blue, bg: K.blueMist, icon: "check", t: 1 } : { label: "Order confirmed", c: K.emerald, bg: K.emeraldMist, icon: "check", t: 1 });
      if (f < AT.proposed + 30 && f >= AT.proposed) out.push({ label: "Selected", c: K.white, bg: K.blue, t: selT });
    }
    return out;
  };

  const headlines = [
    { text: "What if shopping started | with an instruction?", inAt: 64, outAt: 116, accentAt: [] as number[] },
    { text: "Your preferences. | Your boundaries.", inAt: 218, outAt: 266, accentAt: [] },
    { text: "Compare possibilities | before committing.", inAt: 436, outAt: 476, accentAt: [] },
    { text: "Shopping connected to | your financial life.", inAt: 584, outAt: 626, accentAt: [] },
    { text: "Shopping, without | the shopping.", inAt: 796, outAt: 846, accentAt: [3, 4] },
  ];

  const toCentre = (b: Box): React.CSSProperties => ({ transform: `translate(${(L.centre.x - (b.x + b.w / 2)) * conv}px,${(L.centre.y - (b.y + b.h / 2)) * conv}px) scale(${1 - 0.7 * conv})`, transformOrigin: `${b.x + b.w / 2}px ${b.y + b.h / 2}px`, opacity: 1 - conv });

  // geometry for paths
  const hubR = L.hubSize * 0.75;
  const bBox = selIdx >= 0 ? lerpBox(L.merch[selIdx], L.b4, toFront) : L.b4;
  const reqToHub = [curveV({ x: L.basket.x + L.basket.w / 2, y: L.basket.y + L.basket.h }, { x: L.hub2.x, y: L.hub2.y - hubR }), curveV({ x: L.req.x + L.req.w / 2, y: L.req.y + L.req.h }, { x: L.hub2.x, y: L.hub2.y - hubR })];
  const execToHub = L.v
    ? `M ${L.alloc.x + L.alloc.w} ${L.alloc.y + 70} H ${1046} V ${L.hub4.y + 20} Q 1046 ${L.hub4.y} 1026 ${L.hub4.y} H ${L.hub4.x + hubR}`
    : `M ${L.alloc.x} ${L.alloc.y + 80} C ${L.hub4.x} ${L.alloc.y + 80}, ${L.hub4.x} ${L.hub4.y + 120}, ${L.hub4.x} ${L.hub4.y + hubR}`;
  const hubToMerchant = L.v ? `M ${L.hub4.x} ${L.hub4.y - hubR} V ${L.b4.y + L.b4.h}` : `M ${L.hub4.x - hubR} ${L.hub4.y} H ${L.b4.x + L.b4.w}`;
  const execOpacity = kk(f, S4 + 30, 10) * s6Out;

  return (
    <AbsoluteFill style={{ background: K.blue, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 45% at ${30 + 10 * Math.sin(f / 90)}% 10%, rgba(184,167,245,0.45), transparent 70%), radial-gradient(55% 50% at 85% 95%, rgba(16,19,60,0.35), transparent 70%), radial-gradient(40% 30% at 10% 70%, rgba(255,255,255,0.08), transparent 70%)` }} />

      <Sequence name="Workflow" layout="none">
        <AbsoluteFill style={{ transform: `translateY(${camY}px) scale(${camZ})`, transformOrigin: "50% 45%" }}>
          <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {/* requirements attach to the workflow through the hub */}
            <g opacity={1 - absorb}>
              {reqToHub.map((d, i) => (
                <g key={i}>
                  <FinancialFlowPath d={d} draw={kk(f, 214 + i * 6, 18)} color={K.white} frame={f} width={2} opacity={0.8} />
                  <FlowParticle d={d} k={kk(f, 222 + i * 6, 20, ease.inOut)} color={K.white} r={5} />
                </g>
              ))}
            </g>
            {/* candidates emerge from the hub */}
            <g opacity={(1 - exitOthers) * kk(f, 286, 8)}>
              {M.map((_, i) => {
                const b = L.merch[i];
                const d = L.v ? `M ${hubPos.x} ${hubPos.y + hubR} V ${b.y}` : curveV({ x: hubPos.x, y: hubPos.y - hubR }, { x: b.x + b.w / 2, y: b.y + b.h });
                return i === 0 || !L.v ? <FinancialFlowPath key={i} d={d} draw={kk(f, 286 + i * 14, 14)} color={K.white} frame={f} width={2} opacity={i === cIdx ? 1 - excl * 0.8 : 0.75} /> : null;
              })}
            </g>
            {/* execution path: allocation → hub; stops at the hub until approval, then continues to the merchant */}
            <g opacity={execOpacity}>
              <FinancialFlowPath d={execToHub} draw={pathDraw} color={st.stage === "awaiting_approval" || st.stage === "permission_checked" ? AMBER : K.white} frame={f} width={2.6} />
              <FinancialFlowPath d={hubToMerchant} draw={kk(f, AT.approved + 10, 12)} color={K.white} frame={f} width={2.6} />
              {f >= AT.approved && f < AT.executed + 4 ? <FlowParticle d={`${execToHub} ${hubToMerchant.replace("M", "L")}`} k={pulse} color={K.white} r={8} /> : null}
            </g>
          </svg>

          {/* S2: structured shopping workflow */}
          {f >= 140 && f < S3 + 30 ? (
            <>
              <ShoppingBasket b={L.basket} s={s} t={bT} rowT={itemT} items={SCENARIO.basket} opacity={1 - absorb} style={{ transform: `translateY(${(1 - bT) * 30 * s + (L.taskC.y - L.basket.y) * absorb}px) scale(${1 - 0.5 * absorb})`, transformOrigin: "50% 0" }} />
              <RequirementsPanel b={L.req} s={s} t={rT} rows={reqRows} rowT={reqT} opacity={1 - absorb} style={{ transform: `translateY(${(L.taskC.y - L.req.y) * absorb}px) scale(${1 - 0.5 * absorb})`, transformOrigin: "50% 0" }} />
            </>
          ) : null}
          {f >= S3 + 8 && f < S4 + 24 ? (
            <div style={{ position: "absolute", left: L.chipsX, top: L.chipsY, display: "flex", gap: 10 * s, opacity: 1 - kk(f, S4, 18) }}>
              {[["cart", `${SCENARIO.basket.length} items`], ["refresh", "Substitutions OK"], ["calendar", "Sat 9–12"], ["target", "Max $150"]].map(([ic, l], i) => (
                <UserPreferenceChip key={l} s={s * 0.92} t={kk(f, S3 + 10 + i * 4, 12)} icon={ic as "cart"} label={l} />
              ))}
            </div>
          ) : null}
          {f >= 230 && f < S4 + 20 ? <SearchProgress b={searchBox} s={s} t={searchT} p={searchP} opacity={1 - kk(f, 440, 20)} /> : null}

          {/* S3: proposals */}
          {f >= 286 ? (
            <>
              {f < S4 + 24 ? (
                <SpendingAuthority b={L.ceiling} s={s} t={ceilT} limit={SCENARIO.limit} min={13000} max={16000} opacity={1 - kk(f, S4, 18)} linkT={linkT}
                  marks={M.map((m, i) => ({ label: m.name.replace("Merchant ", ""), c: total(m), t: kk(f, 370 + i * 5, 10), ok: eligible(m), sel: i === selIdx ? selT : 0 }))} />
              ) : null}
              {M.map((m, i) => {
                const isSel = i === selIdx;
                if (!isSel && f > S4 + 24) return null;
                const b = isSel ? bBox : L.merch[i];
                const fromHubY = (hubPos.y - (L.merch[i].y + L.merch[i].h / 2)) * (1 - mT[i]);
                const fromHubX = (hubPos.x - (L.merch[i].x + L.merch[i].w / 2)) * (1 - mT[i]);
                const ok = eligible(m);
                const rows = [
                  { label: "Basket", ok: m.basketOk, t: rowsT[i][0] },
                  { label: "Delivery", ok: m.deliveryOk, t: rowsT[i][1] },
                  { label: rowsT[i][2] > 0 ? (total(m) <= SCENARIO.limit ? "Within $150" : "Over $150") : "Total vs $150", ok: total(m) <= SCENARIO.limit, t: rowsT[i][2] },
                ];
                return (
                  <div key={m.id} style={isSel ? toCentre(b) : undefined}>
                    <MerchantComparisonCard b={b} s={s} t={mT[i]} wide={L.wide} name={m.name} totalC={total(m)} countT={countT[i]} items={m.items} tax={m.tax} delivery={m.delivery}
                      rows={rows} status={merchStatus(i)} excluded={ok ? 0 : excl} selected={isSel ? selT * (f < S6 ? 1 : 0) : 0}
                      tx={fromHubX + (isSel ? 0 : (L.v ? -1 : 0) * 300 * exitOthers)} ty={fromHubY + (isSel ? 0 : (L.v ? 0 : 80) * exitOthers)} opacity={(isSel ? 1 : 1 - exitOthers) * (isSel ? s6Out : 1)} />
                  </div>
                );
              })}
            </>
          ) : null}

          {f >= 200 && f < S6 + 20 ? (
            <div style={{ opacity: 1 - kk(f, S6, 16) }}>
              <FiniumAllocationHub cx={hubPos.x} cy={hubPos.y} size={L.hubSize} t={hubT} ring={kk(f, 210, 26)} pulse={kk(f, AT.approved, 24)} frame={f} dark />
            </div>
          ) : null}
          {L.v && f >= 596 && f < AT.approved + 10 ? (
            <div style={{ position: "absolute", left: L.hub4.x + 70, top: L.hub4.y - 22 * s, height: 44 * s, display: "flex", alignItems: "center", gap: 8 * s, padding: `0 ${16 * s}px`, borderRadius: 999, background: GLASS.bg, border: `1px solid ${GLASS.border}`, opacity: kk(f, 596, 10) * (1 - kk(f, AT.approved, 10)) }}>
              <span style={{ width: 9 * s, height: 9 * s, borderRadius: "50%", background: "#FFD08A" }} />
              <Tx s={s} size={16} w={650} c={K.white}>Paused · awaiting your approval</Tx>
            </div>
          ) : null}

          {/* S4: financial context */}
          {f >= 496 && f < S6 + 20 ? (
            <FinancialAllocationCard b={L.alloc} s={s} t={allocT} current={st.allocation} full={SCENARIO.allocation} order={ORDER} projected={REMAINING} projT={projT} confirmedT={kk(f, AT.confirmed, 20)} opacity={s6Out} />
          ) : null}
          {f >= 526 && f < S5 + 16 ? (
            <PolicyEvaluation b={L.policy} s={s} t={policyT} frame={f} approvedT={0} opacity={policyOut}
              rows={[{ label: "Category permitted", at: 544, state: "ok" }, { label: "Within $150 order ceiling", at: 554, state: "ok" }, { label: "Sufficient grocery allocation in this example", at: 564, state: "ok" }, { label: "Final approval required", at: 576, state: "pending" }]} />
          ) : null}

          {/* S5: decision */}
          {f >= S5 + 6 && f < AT.approved + 22 ? <ApprovalRequest b={L.approval} s={s} t={apprT} pick={pick} press={press} order={ORDER} remaining={REMAINING} merchant={SELECTED.name} opacity={apprOut} /> : null}
          {f >= AT.executed && f < S6 + 20 ? <ExecutionConfirmation b={L.confirm} s={s} t={confT} stage={reached(f, "confirmed") ? "confirmed" : "executing"} order={ORDER} opacity={s6Out} /> : null}

          {/* S6: summary */}
          {f >= S6 ? (
            <>
              <div style={toCentre(L.summary)}><ActivitySummary b={L.summary} s={s} t={sumT} rowT={sumRowT} /></div>
              <div style={toCentre(L.receipt)}><TransactionReceipt b={L.receipt} s={s} t={recT} order={ORDER} remaining={st.allocation} /></div>
            </>
          ) : null}
        </AbsoluteFill>
      </Sequence>

      {/* the task card sits above the workflow it creates */}
      <Sequence name="Task" layout="none">
        <div style={{ opacity: taskOut, transform: `translateY(${camY}px)` }}>
          <DelegatedTaskCard b={taskBox} s={s} t={taskT} m={taskM} textT={kk(f, 16, 28)} chipT={[sp(46, 16), sp(56, 16)]} size={L.taskText[0]} compactSize={L.taskText[1]} status={statusLabel} statusT={kk(f, 126, 12)} />
        </div>
      </Sequence>

      <Sequence name="Headlines" layout="none">
        {headlines.map((h) =>
          f >= h.inAt - 1 && f < h.outAt + 18 ? (
            <div key={h.text} style={{ position: "absolute", left: L.head.x, top: L.v ? L.head.y : L.head.y + (h.inAt > 150 && h.inAt < 780 ? 220 : 0) }}>
              <ClipHeadline frame={f} fps={fps} text={h.text} inAt={h.inAt} outAt={h.outAt} size={L.head.size} width={L.head.w} color={K.white} accentAt={h.accentAt} accentColor="#D3C7F7" />
            </div>
          ) : null,
        )}
      </Sequence>

      {f >= BRAND - 2 ? <BrandEndCard frame={f} at={BRAND} s={L.v ? 1.12 : 1} vert={L.v} /> : null}
      <Sequence name="Disclosure" layout="none"><ConceptDisclosure W={L.W} y={L.disclosureY} s={L.ds} /></Sequence>
    </AbsoluteFill>
  );
};

/** 15 s: instruction → merchant comparison → permission check → explicit approval → brand. */
const CUT = [
  { at: 0, from: 10, to: 116 },
  { at: 56, from: 286, to: 476 },
  { at: 160, from: 500, to: 628 },
  { at: 226, from: 636, to: 790 },
  { at: 340, from: 850, to: 959 },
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
export const ShopCut15: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = CUT.findIndex((c, i) => frame >= c.at && (i === CUT.length - 1 || frame < CUT[i + 1].at));
  const into = seg > 0 ? clamp01((frame - CUT[seg].at) / 4) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <ShopFilm frameOverride={CUT[seg - 1].to} /> : null}
      <AbsoluteFill style={{ opacity: into }}><ShopFilm frameOverride={cutSource(frame)} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
