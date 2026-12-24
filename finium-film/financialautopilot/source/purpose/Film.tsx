import React from "react";
import { AbsoluteFill, Audio, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, font } from "../film/tokens";
import { assertEq, clamp01, ease, sum } from "../film/motion";
import { IconChip } from "../film/components/Icon";
import {
  AllocationSummary, AnimatedCurrency, BrandEndCard, FiniumAllocationHub, FinancialFlowPath, FlowParticle, K, PaycheckCard,
  ProductConceptDisclosure, PurposeFundCard, RuleChip, SHADOW_LOW, Badge, ClipHeadline, curveV, type Fund,
} from "./components";

/** FINIUM — Every dollar has a purpose. 30 s · 900 frames. Illustrative concept. All money in integer cents. */
export const PAY = 320000;
export const OPENING = 41218;
export const FUNDS: Fund[] = [
  { key: "ess", label: "Essentials", sub: "Rent, utilities, insurance", amt: 145000, color: K.blue, tint: K.blueMist, icon: "home" },
  { key: "every", label: "Everyday spending", sub: "Groceries, transport, life", amt: 65000, color: K.lav, tint: "#EFEAFA", icon: "card" },
  { key: "safe", label: "Safety", sub: "Emergency reserve", amt: 35000, color: K.emerald, tint: K.emeraldMist, icon: "shield" },
  { key: "goals", label: "Goals", sub: "Summer trip, new laptop", amt: 45000, color: K.lavDeep, tint: "#ECE6F8", icon: "target" },
  { key: "grow", label: "Long-term growth", sub: "Kept for long-term plans", amt: 30000, color: K.charcoal, tint: "#ECEAF0", icon: "chart" },
];
assertEq("allocation total", sum(FUNDS.map((f) => f.amt)), PAY);
const RULES: { label: string; fund: number }[] = [
  { label: "Cover upcoming bills", fund: 0 },
  { label: "Maintain your safety reserve", fund: 2 },
  { label: "Fund your goals", fund: 3 },
  { label: "Follow your spending boundaries", fund: 1 },
];

// ---------------------------------------------------------------- timing (frames)
const T = {
  payIn: 3, balance: 22, resp: 34, lines: 48, head1: 58,
  s2: 120, hub: 134, link: 144, linkPulse: 160, head2: 138, fundsIn: 200,
  s3: 240, head3: 246,
  s4: 510, head4: 516, rules: 548,
  s5: 690, head5: 722, summary: 712,
  s6: 810, brand: 818,
};
export const flowAt = (i: number) => 252 + i * 40; // path draws [flowAt, +20]; pulse travels [+12, +28]; value [+28, +48]
const arriveAt = (i: number) => flowAt(i) + 28;

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** exact cents value of fund i at frame f (integer cents, so totals reconcile every frame) */
export const fundValue = (i: number, f: number) => Math.round(FUNDS[i].amt * kk(f, arriveAt(i), 20, ease.inOut));

type Box = { x: number; y: number; w: number; h: number };
type Resp = { x: number; y: number; sc: number };
const layout = (v: boolean, f: number) => {
  const c4 = kk(f, T.s4, 30, ease.inOut); // compact arrangement
  const c5 = kk(f, T.s5, 30, ease.inOut); // structured completed composition
  if (!v) {
    const s = 1.2;
    const fundY = lerp(lerp(620, 656, c4), 690, c5), fundH = lerp(268, 256, c4);
    const fw = 336, fg = 22, fx0 = (1920 - (5 * fw + 4 * fg)) / 2;
    const funds: Box[] = FUNDS.map((_, i) => ({ x: fx0 + i * (fw + fg), y: fundY, w: fw, h: fundH }));
    return {
      s, W: 1920, H: 1080, compact: false,
      head: { x: 110, y: 96, w: 620, size: 66 },
      head1: { x: 110, y: 400, w: 880, size: 92 },
      bal: { x: 1020, y: 150, size: 140 },
      pay1: { x: 1020, y: 360, w: 760 },
      resp: [{ x: 1000, y: 640, sc: 0.92 }, { x: 1440, y: 580, sc: 1 }, { x: 1250, y: 820, sc: 0.86 }] as Resp[],
      respW: 400,
      hub: { x: 960, y: lerp(lerp(420, 400, c4), 420, c5), size: lerp(80, 60, c5) },
      pay: { x: 1150, y: 84, w: 690 },
      rulesY: 512, ruleS: 1.08, ruleW: 420, ruleX: (i: number) => (1920 - (4 * 420 + 3 * 24)) / 2 + i * 444, ruleY: () => 512,
      pillY: 500, summary: { x: 1150, y: 70, w: 690 },
      funds, panel: { x: fx0 - 26, y: fundY - 66, w: 5 * fw + 4 * fg + 52, h: fundH + 92 },
      disclosureY: 1080 - 50, brandS: 1,
    };
  }
  const s = 1.4;
  const y0 = lerp(lerp(930, 1060, c4), 1086, c5), fh = lerp(lerp(150, 130, c4), 124, c5), gap = lerp(18, 14, c4);
  const funds: Box[] = FUNDS.map((_, i) => ({ x: 60, y: y0 + i * (fh + gap), w: 960, h: fh }));
  return {
    s, W: 1080, H: 1920, compact: true,
    head: { x: 80, y: 150, w: 920, size: 84 },
    head1: { x: 80, y: 200, w: 920, size: 112 },
    bal: { x: 80, y: 500, size: 150 },
    pay1: { x: 70, y: 760, w: 940 },
    resp: [{ x: 540, y: 1110, sc: 0.95 }, { x: 70, y: 1300, sc: 1 }, { x: 500, y: 1520, sc: 0.9 }] as Resp[],
    respW: 480,
    hub: { x: 540, y: lerp(lerp(770, 770, c4), 836, c5), size: lerp(90, 54, c5) },
    pay: { x: 70, y: 390, w: 940 },
    rulesY: 872, ruleS: 1.2, ruleW: 490, ruleX: (i: number) => (i % 2 ? 550 : 40), ruleY: (i: number) => 872 + Math.floor(i / 2) * 88,
    pillY: 900, summary: { x: 60, y: 356, w: 960 },
    funds, panel: { x: 36, y: y0 - 88, w: 1008, h: 5 * fh + 4 * gap + 112 },
    disclosureY: 1920 - 84, brandS: 1.12,
  };
};

export const PurposeFilm: React.FC<{ audio?: boolean; frameOverride?: number }> = ({ audio = false, frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const Sequence: React.FC<{ from: number; durationInFrames?: number; layout?: string; children: React.ReactNode }> = ({ from, durationInFrames = 1e9, children }) => (f >= from && f < from + durationInFrames ? <>{children}</> : null);
  const { fps, width, height } = useVideoConfig();
  const v = height > width;
  const L = layout(v, f);
  const s = L.s;
  const sp = (a: number, d: number, damping = 18) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 120, mass: 1 } });

  // ---- backgrounds: porcelain → lavender gradient (S2) → brand blue (S6)
  const lavT = kk(f, 128, 40, ease.inOut);
  const blueT = kk(f, T.s6, 18, ease.inOut);

  // ---- money state
  const values = FUNDS.map((_, i) => fundValue(i, f));
  const assigned = sum(values);
  const unalloc = PAY - assigned;
  assertEq("assigned + unallocated", assigned + unalloc, PAY);
  const balance = OPENING + Math.round(PAY * kk(f, T.balance, 30, ease.inOut));

  // ---- scene 1 → 2: paycheck moves up and inward
  const payIn = sp(T.payIn, 14, 16);
  const move = sp(T.s2, 34, 20);
  const pay1 = L.pay1;
  const payX = lerp(pay1.x, L.pay.x, move) + (1 - payIn) * (v ? 0 : 340);
  const payY = lerp(pay1.y, L.pay.y, move) + (1 - payIn) * (v ? 260 : 0);
  const payW = lerp(pay1.w, L.pay.w, move);
  const payOut = kk(f, T.s5, 16, ease.in);
  const s1out = 1 - kk(f, T.s2, 16, ease.in);

  // ---- hub
  const hubT = sp(T.hub, 22, 16);
  const ring = kk(f, T.hub + 4, 30);
  const pulse = kk(f, T.linkPulse + 16, 18);
  const hub = L.hub;
  const hubTop = { x: hub.x, y: hub.y - hub.size * 0.75 };
  const hubBot = { x: hub.x, y: hub.y + hub.size * 0.75 };
  const payBottom = { x: payX + payW / 2, y: payY + (102 + 56 * kk(f, T.s3 + 4, 14)) * s };
  const linkD = curveV(payBottom, hubTop);

  // ---- fund paths: hub → each fund
  const fundD = L.funds.map((b) =>
    v ? `M ${hub.x - hub.size * 0.4} ${hubBot.y - 6} C ${hub.x - hub.size * 0.4} ${b.y + b.h / 2 - 40}, 70 ${b.y + b.h / 2}, ${b.x} ${b.y + b.h / 2}` : curveV(hubBot, { x: b.x + b.w / 2, y: b.y }),
  );
  const pathDim = 1 - 0.7 * kk(f, T.s4, 20);
  const end = kk(f, T.s6, 14, ease.in);

  // ---- rule chips & their links
  const ruleT = (i: number) => sp(T.rules + i * 14, 18, 18);
  const ruleCheck = (i: number) => kk(f, T.rules + i * 14 + 10, 10);
  const collapse = kk(f, T.s5, 22, ease.inOut);
  const ruleBox = (i: number) => ({ x: L.ruleX(i), y: L.ruleY(i) });
  const rs = L.ruleS;
  const ruleLink = (i: number) => {
    const r = ruleBox(i), b = L.funds[RULES[i].fund];
    if (v) {
      const a = { x: r.x + (i % 2 ? L.ruleW - 30 : 30), y: r.y + 58 * rs };
      const side = i % 2 ? b.x + b.w : b.x;
      return `M ${a.x} ${a.y} C ${a.x} ${a.y + 80}, ${i % 2 ? 1066 : 14} ${b.y + b.h / 2 - 40}, ${side} ${b.y + b.h / 2}`;
    }
    return curveV({ x: r.x + L.ruleW / 2, y: r.y + 58 * rs }, { x: b.x + b.w / 2, y: b.y });
  };

  // ---- convergence into the logo (S6)
  const conv = kk(f, T.s6, 26, ease.inOut);
  const centre = { x: L.W / 2, y: L.H / 2 - 40 * s };

  const headSize = L.head.size;
  return (
    <AbsoluteFill style={{ background: K.porcelain, overflow: "hidden" }}>
      {audio ? <Audio src={staticFile("audio/purpose/score30.wav")} /> : null}
      {/* atmospheric gradients */}
      <AbsoluteFill style={{ background: `radial-gradient(70% 55% at 75% 18%, rgba(145,121,203,0.16), transparent 70%), radial-gradient(60% 50% at 15% 90%, rgba(66,104,255,0.06), transparent 70%)` }} />
      <AbsoluteFill style={{ opacity: lavT, background: `linear-gradient(165deg, #EFEAFA 0%, ${K.lavSoft} 45%, #DCD2F2 100%)` }}>
        <AbsoluteFill style={{ background: `radial-gradient(55% 45% at 50% 40%, rgba(255,255,255,0.75), transparent 70%), radial-gradient(50% 40% at 85% 95%, rgba(145,121,203,0.22), transparent 70%)` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: blueT, background: K.blue }}>
        <AbsoluteFill style={{ background: `radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.40), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.22), transparent 70%)` }} />
      </AbsoluteFill>

      {/* the financial environment: one controlled transform (slow push, then convergence) */}
      <AbsoluteFill style={{ opacity: 1 - end, transform: `scale(${(1 + 0.02 * kk(f, 0, 800, ease.soft)) * (1 - 0.12 * conv)})`, transformOrigin: `${centre.x}px ${centre.y}px` }}>
        <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* S1 — disconnected lines that stop short of each responsibility */}
          <Sequence from={0} durationInFrames={T.s2 + 20} layout="none">
            <g opacity={s1out}>
              {L.resp.map((r, i) => {
                const a = { x: L.pay1.x + L.pay1.w * (0.25 + 0.25 * i), y: L.pay1.y + 104 * s };
                const b = { x: r.x + (L.respW * r.sc) / 2, y: r.y - 8 };
                return <FinancialFlowPath key={i} d={curveV(a, b)} draw={kk(f, T.lines + i * 8, 22)} stopShort={0.3} color={K.slate} frame={f} width={2.5} />;
              })}
            </g>
          </Sequence>
          {/* S2 — paycheck → hub */}
          {f >= T.link ? <FinancialFlowPath d={linkD} draw={kk(f, T.link, 16)} color={K.blue} frame={f} width={3} opacity={(1 - payOut) * pathDim} /> : null}
          <FlowParticle d={linkD} k={kk(f, T.linkPulse, 16, ease.inOut)} color={K.blue} />
          {/* S3 — hub → funds */}
          {FUNDS.map((fd, i) =>
            f >= flowAt(i) ? (
              <g key={fd.key}>
                <FinancialFlowPath d={fundD[i]} draw={kk(f, flowAt(i), 20)} color={fd.color} frame={f} width={3} opacity={pathDim * (1 - conv)} />
                <FlowParticle d={fundD[i]} k={kk(f, flowAt(i) + 12, 16, ease.inOut)} color={fd.color} />
              </g>
            ) : null,
          )}
          {/* S4 — rules ↔ funds */}
          {f >= T.rules
            ? RULES.map((r, i) => <FinancialFlowPath key={r.label} d={ruleLink(i)} draw={kk(f, T.rules + i * 14 + 8, 16)} color={FUNDS[r.fund].color} frame={f} width={1.6} opacity={1 - collapse} />)
            : null}
          {/* S6 — connections converge toward the logo */}
          {f >= T.s6 - 2
            ? L.funds.map((b, i) => {
                const a = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
                const d = `M ${a.x} ${a.y} Q ${(a.x + centre.x) / 2} ${a.y - 120} ${centre.x} ${centre.y}`;
                return <FinancialFlowPath key={i} d={d} draw={kk(f, T.s6 - 2, 12)} color={K.white} frame={f} width={2.5} />;
              })
            : null}
        </svg>

        {/* S1 — balance and the three unplanned responsibilities */}
        <Sequence from={0} durationInFrames={T.s2 + 20} layout="none">
          <div style={{ position: "absolute", left: L.bal.x, top: L.bal.y, opacity: kk(f, 0, 8) * s1out }}>
            <div style={{ fontFamily: font.ui, fontSize: 26 * s, fontWeight: 600, color: K.slate, letterSpacing: "0.02em" }}>Balance</div>
            <AnimatedCurrency cents={balance} size={L.bal.size} weight={600} />
          </div>
          {[
            { label: "Upcoming bills", icon: "calendar" as const, ...L.resp[0] },
            { label: "Everyday spending", icon: "cart" as const, ...L.resp[1] },
            { label: "Future goals", icon: "target" as const, ...L.resp[2] },
          ].map((r, i) => {
            const t = sp(T.resp + i * 9, 18, 18);
            return (
              <div key={r.label} style={{ position: "absolute", left: r.x, top: r.y, width: L.respW, boxSizing: "border-box", padding: `${16 * s}px ${18 * s}px`, borderRadius: 20 * s, background: "rgba(255,255,255,0.86)", border: `1px solid ${K.border}`, boxShadow: SHADOW_LOW, display: "flex", alignItems: "center", gap: 14 * s, opacity: clamp01(t * 1.5) * s1out * (0.7 + 0.3 * r.sc), transform: `translateY(${(1 - t) * 24}px) scale(${r.sc})`, transformOrigin: "0 0" }}>
                <IconChip name={r.icon} size={44 * s} bg="#F1EEF6" fg={K.slate} radius={14 * s} />
                <div>
                  <div style={{ fontFamily: font.ui, fontSize: 21 * s, fontWeight: 650, color: K.charcoal, whiteSpace: "nowrap" }}>{r.label}</div>
                  <div style={{ fontFamily: font.ui, fontSize: 16 * s, fontWeight: 500, color: K.slate, whiteSpace: "nowrap" }}>No plan yet</div>
                </div>
              </div>
            );
          })}
        </Sequence>

        {/* S5 — the funds become one structured composition */}
        {f >= T.s5 ? <div style={{ position: "absolute", left: L.panel.x, top: L.panel.y, width: L.panel.w, height: L.panel.h, borderRadius: 30 * s, background: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.9)", opacity: kk(f, T.s5 + 6, 20) }}>
          <div style={{ position: "absolute", left: 28 * s, top: 18 * s, right: 28 * s, display: "flex", justifyContent: "space-between", fontFamily: font.ui, fontSize: 20 * s, fontWeight: 700, color: K.charcoal }}>
            <span>Your Funds</span><AnimatedCurrency cents={assigned} size={22 * s} color={K.charcoal} />
          </div>
        </div> : null}

        {/* paycheck */}
        <PaycheckCard x={payX} y={payY} w={payW} s={s} amount={PAY} unallocated={unalloc} showUnalloc={kk(f, T.s3 + 4, 14)} opacity={clamp01(payIn * 1.6) * (1 - payOut)} scale={1 - 0.06 * payOut} />

        {/* hub */}
        {f >= T.hub - 2 ? <FiniumAllocationHub cx={hub.x} cy={hub.y} size={hub.size} t={hubT} ring={ring} pulse={pulse} frame={f} /> : null}

        {/* funds */}
        {FUNDS.map((fd, i) => {
          const b = L.funds[i];
          const t = sp(T.fundsIn + i * 6, 18, 17);
          const bump = Math.sin(Math.PI * kk(f, arriveAt(i), 18, ease.soft));
          const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
          const ex = lerp(0, centre.x - cx, conv), ey = lerp(0, centre.y - cy, conv);
          // scene 4 extras
          const ex4 = kk(f, T.rules + 40 + i * 6, 14);
          let badge: React.ReactNode = null;
          let sub: string | undefined;
          if (fd.key === "safe") badge = <Badge s={s} t={ex4} color={K.emerald} bg={K.emeraldMist}>Protected balance</Badge>;
          if (fd.key === "goals") {
            const g = kk(f, T.rules + 50, 50, ease.inOut);
            badge = <Badge s={s} t={ex4} color={K.lavDeep} bg="#ECE6F8">Trip goal {Math.round(lerp(58, 64, g))}%</Badge>;
          }
          if (fd.key === "every" && ex4 > 0.5) sub = "Allocated for everyday spending: $650";
          return (
            <div key={fd.key} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${ex}px,${ey}px) scale(${1 - 0.6 * conv})`, transformOrigin: `${cx}px ${cy}px`, opacity: 1 - conv }}>
              <PurposeFundCard f={fd} x={b.x} y={b.y} w={b.w} h={b.h} s={s} value={values[i]} t={t} bump={bump} compactRow={L.compact} badge={badge} sub={sub} glow={kk(f, T.rules + i * 14 + 8, 10) * (1 - collapse) * (RULES.some((r) => r.fund === i) ? 0.6 : 0)} />
            </div>
          );
        })}

        {/* S4 rules, collapsing into the completed-plan indicator in S5 */}
        <Sequence from={T.rules - 2} durationInFrames={T.s6 - T.rules + 2} layout="none">
          {RULES.map((r, i) => {
            const b = ruleBox(i);
            const pillX = L.W / 2 - L.ruleW / 2;
            void pillX;
            return (
              <div key={r.label} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${lerp(0, L.W / 2 - L.ruleW / 2 - b.x, collapse)}px,${lerp(0, L.pillY - b.y, collapse)}px)` }}>
                <RuleChip x={b.x} y={b.y} w={L.ruleW} s={rs} label={r.label} t={ruleT(i)} check={ruleCheck(i)} dir={i % 2 ? 1 : -1} opacity={1 - collapse} />
              </div>
            );
          })}
          <div style={{ position: "absolute", left: L.W / 2 - 250 * rs, width: 500 * rs, top: L.pillY, height: 58 * rs, borderRadius: 999, background: K.charcoal, color: K.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 * s, fontFamily: font.ui, fontSize: 19 * rs, fontWeight: 650, opacity: kk(f, T.s5 + 12, 12) * (1 - conv), transform: `scale(${0.9 + 0.1 * kk(f, T.s5 + 12, 12)})` }}>
            <span style={{ width: 22 * rs, height: 22 * rs, borderRadius: "50%", background: K.emerald, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14 * rs }}>✓</span>
            Plan complete · 4 priorities applied
          </div>
        </Sequence>

        {/* S5 summary */}
        <Sequence from={T.summary} durationInFrames={T.s6 + 20 - T.summary} layout="none">
          <AllocationSummary x={L.summary.x} y={L.summary.y} w={L.summary.w} s={s} t={sp(T.summary, 20, 18) * (1 - conv)} income={PAY} assigned={assigned} rowsT={[0, 1, 2].map((i) => kk(f, T.summary + 6 + i * 7, 12))} />
        </Sequence>
      </AbsoluteFill>

      {/* headlines (clipped baseline reveals) */}
      <div style={{ position: "absolute", left: L.head1.x, top: L.head1.y, opacity: f < T.s2 + 10 ? 1 : 0 }}>
        <ClipHeadline frame={f} fps={fps} text="You just got paid. | Now what?" inAt={T.head1} outAt={T.s2 - 6} size={L.head1.size} width={L.head1.w} color={K.charcoal} accent={["Now", "what"]} accentColor={K.lav} />
      </div>
      {[
        { text: "Meet Your Funds.", inAt: T.head2, outAt: T.s3 - 2, accent: ["Funds"] },
        { text: "Money that knows where to go.", inAt: T.head3, outAt: T.s4 - 4, accent: [] as string[] },
        { text: v ? "Your priorities. | Automatically coordinated." : "Your priorities. Automatically coordinated.", inAt: T.head4, outAt: T.s5 - 2, accent: [] as string[], size: v ? 68 : undefined },
        { text: "Every dollar has a purpose.", inAt: T.head5, outAt: T.s6 - 4, accent: ["purpose"] },
      ].map((h) =>
        f >= h.inAt - 1 && f < h.outAt + 16 ? (
          <div key={h.text} style={{ position: "absolute", left: L.head.x, top: L.head.y }}>
            <ClipHeadline frame={f} fps={fps} text={h.text} inAt={h.inAt} outAt={h.outAt} size={(h as { size?: number }).size ?? headSize} width={L.head.w} color={K.charcoal} accent={h.accent} accentColor={K.lav} />
          </div>
        ) : null,
      )}

      {/* S6 brand */}
      <Sequence from={T.s6} layout="none">
        <BrandEndCard frame={f} at={T.brand} s={L.brandS} vert={v} />
      </Sequence>
      <ProductConceptDisclosure W={L.W} y={L.disclosureY} s={s} dark={blueT > 0.5} />
    </AbsoluteFill>
  );
};

/** 15-second vertical cut: the same master timeline, re-timed (no re-animation, so every figure stays reconciled). */
const CUT: { at: number; from: number; to: number }[] = [
  { at: 0, from: 0, to: 110 }, // paid → "Now what?"
  { at: 78, from: 140, to: 232 }, // hub + Meet Your Funds
  { at: 140, from: 250, to: 480 }, // distribution (≈2×)
  { at: 250, from: 540, to: 640 }, // rules (2×)
  { at: 300, from: 715, to: 785 }, // reconciled summary + headline
  { at: 360, from: 810, to: 899 }, // brand + CTA (CTA held > 2 s)
];
export const cutSource = (frame: number) => {
  for (let i = CUT.length - 1; i >= 0; i--) {
    const c = CUT[i];
    if (frame >= c.at) {
      const next = i < CUT.length - 1 ? CUT[i + 1].at : 450;
      const k = clamp01((frame - c.at) / Math.max(1, next - c.at));
      return Math.min(c.to, Math.round(lerp(c.from, c.to, k)));
    }
  }
  return 0;
};
export const PurposeCut15: React.FC<{ audio?: boolean }> = ({ audio = false }) => {
  const frame = useCurrentFrame();
  const src = cutSource(frame);
  // a 4-frame dissolve into each new segment
  const seg = CUT.findIndex((c, i) => frame >= c.at && (i === CUT.length - 1 || frame < CUT[i + 1].at));
  const into = seg > 0 ? clamp01((frame - CUT[seg].at) / 4) : 1;
  const prev = seg > 0 ? CUT[seg - 1].to : 0;
  return (
    <AbsoluteFill>
      {audio ? <Audio src={staticFile("audio/purpose/score15.wav")} /> : null}
      {into < 1 ? (
        <PurposeFilm frameOverride={prev} />
      ) : null}
      <AbsoluteFill style={{ opacity: into }}>
        <PurposeFilm frameOverride={src} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export { C };
