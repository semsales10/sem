import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, ease } from "../film/motion";
import { KineticHeadline } from "../workload/components";
import {
  AnimatedConnector, CoordinationHub, EditorialBackground, EditorialKicker, FinancialCalendar, FinancialResponsibilityCard, FinancialTimeline,
  FiniumEndCard, KINDS, ObligationCard, P, PopulationMatrix, ResearchStatistic, Tx, TransactionCard, UnexpectedExpenseCard, lerp, lerpBox, type Box, type Marker, type Unit,
} from "./components";
import { STATS, VERIFIED } from "./research";

/** FINIUM — The Hidden Workload of Personal Finance. 40 s · 1,200 f · research-backed editorial film. */
export const T = {
  s2: 150, s3: 360, s4: 570, s5: 780, s6: 1050, brand: 1080, end: 1200,
  lit51: 236, lit59: 476, lit16: 662, step51: 0.8, step59: 0.7, step16: 1.2,
};
if (T.end - (T.brand + 32) < 60) throw new Error("brand + CTA must hold ≥ 2 s");

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const RANK = Array.from({ length: 100 }, (_, i) => i).sort((a, b) => hash(a) - hash(b)).reduce<number[]>((r, u, i) => { r[u] = i; return r; }, []);
/** How many units are lit for a statistic at frame f (row-major from the top-left). Exactly `value` when complete. */
export const litCount = (f: number, at: number, step: number, value: number) => (f < at ? 0 : Math.min(value, Math.floor((f - at) / step) + 1));

const OBLIGATIONS = [
  { unit: 13, icon: "card" as const, title: "Credit card statement", sub: "Statement balance · minimum due", dates: ["Jun 14", "Jul 14", "Aug 14", "Sep 14"] },
  { unit: 26, icon: "car" as const, title: "Vehicle loan", sub: "Monthly installment", dates: ["Jun 20", "Jul 20", "Aug 20", "Sep 20"] },
  { unit: 38, icon: "doc" as const, title: "Personal loan", sub: "Fixed repayment", dates: ["Jun 28", "Jul 28", "Aug 28", "Sep 28"] },
];
const CAL = [
  { day: 1, label: "Housing", icon: "home" as const }, { day: 6, label: "Utilities", icon: "bolt" as const }, { day: 12, label: "Insurance", icon: "shield" as const },
  { day: 15, label: "Debt payments", icon: "card" as const }, { day: 22, label: "Subscriptions", icon: "refresh" as const },
];

const layout = (v: boolean) => {
  if (v) {
    const s = 1.2, cell = 54, gap = 8, mx = (1080 - (10 * cell + 9 * gap)) / 2, my = 480;
    return {
      v, s, W: 1080, H: 1920,
      kicker: { x: 80, y: 64 }, head: { x: 80, y: 118, w: 920, size: 64 },
      stat: { x: 80, y: 112, w: 920, size: 172 },
      pay: { x: 220, y: 330, w: 640, h: 130 } as Box,
      s1: [0, 1, 2, 3, 4, 5].map((k) => ({ x: 60 + (k % 2) * 500, y: 560 + Math.floor(k / 2) * 270, w: 460, h: 240 })) as Box[],
      cell: (u: number): Box => ({ x: mx + (u % 10) * (cell + gap), y: my + Math.floor(u / 10) * (cell + gap), w: cell, h: cell }),
      legend: { x: 0, y: my + 10 * cell + 9 * gap + 16, w: 1080 },
      bandLabel: { x: 60, y: 1148 },
      ob: [0, 1, 2].map((j) => ({ x: 60, y: 1192 + j * 188, w: 960, h: 168 })) as Box[],
      timeline: { x: 60, y: 1196, w: 960, h: 540 } as Box,
      repairFrom: { x: 1200, y: 1150, w: 330, h: 84 } as Box,
      cal: { x: 84, y: 1212, w: 912, h: 520 } as Box,
      frag: [[70, 520, -5], [570, 600, 4], [30, 880, 3], [620, 960, -4], [110, 1240, -3], [580, 1310, 5]].map(([x, y, r]) => ({ b: { x, y, w: 400, h: 250 }, r })),
      coord: [0, 1, 2, 3, 4, 5].map((k) => ({ x: k < 3 ? 40 : 640, y: 560 + (k % 3) * 300, w: 400, h: 250 })) as Box[],
      hub: { x: 540, y: 985, r: 46 },
      payCam: { x: 540, y: 395, to: { x: 540, y: 960 } },
    };
  }
  const s = 1.0, cell = 38, gap = 6, mx = 90, my = 560;
  return {
    v, s, W: 1920, H: 1080,
    kicker: { x: 90, y: 50 }, head: { x: 90, y: 104, w: 620, size: 56 },
    stat: { x: 90, y: 96, w: 620, size: 150 },
    pay: { x: 1060, y: 92, w: 520, h: 120 } as Box,
    s1: [0, 1, 2, 3, 4, 5].map((k) => ({ x: 740 + (k % 3) * 380, y: 300 + Math.floor(k / 3) * 300, w: 350, h: 260 })) as Box[],
    cell: (u: number): Box => ({ x: mx + (u % 10) * (cell + gap), y: my + Math.floor(u / 10) * (cell + gap), w: cell, h: cell }),
    legend: { x: mx, y: my + 10 * cell + 9 * gap + 12, w: 440 },
    bandLabel: { x: 860, y: 120 },
    ob: [0, 1, 2].map((j) => ({ x: 860, y: 160 + j * 250, w: 940, h: 210 })) as Box[],
    timeline: { x: 790, y: 190, w: 1060, h: 640 } as Box,
    repairFrom: { x: 2000, y: 140, w: 330, h: 84 } as Box,
    cal: { x: 840, y: 190, w: 980, h: 680 } as Box,
    frag: [[780, 150, -4], [1240, 110, 3], [1470, 380, -3], [820, 470, 4], [1180, 710, -5], [1500, 690, 3]].map(([x, y, r]) => ({ b: { x, y, w: 380, h: 240 }, r })),
    coord: [0, 1, 2, 3, 4, 5].map((k) => ({ x: k < 3 ? 760 : 1460, y: 110 + (k % 3) * 300, w: 380, h: 240 })) as Box[],
    hub: { x: 1300, y: 590, r: 44 },
    payCam: { x: 1320, y: 152, to: { x: 1320, y: 520 } },
  };
};

export const WorkloadResearchFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(height > width);
  const s = L.s;
  const sp = (a: number, d = 24, damping = 20) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 110, mass: 1 } });
  const pending = !VERIFIED;

  // ---- camera: S1 pull-back from the paycheck; quiet drift elsewhere; S5 settles
  const pull = kk(f, 6, 140, ease.inOut);
  const z = lerp(1.42, 1, pull) * (1 + 0.006 * Math.sin(f / 90)) * lerp(1.03, 1, kk(f, T.s5 + 60, 140, ease.inOut) + (f < T.s5 ? 1 : 0));
  const tx = (L.payCam.to.x - L.payCam.x) * (1 - pull), ty = (L.payCam.to.y - L.payCam.y) * (1 - pull);
  const camera = `translate(${tx}px, ${ty}px) scale(${z})`;
  const blue = kk(f, T.s6 + 10, 26, ease.inOut);
  const sceneOut = 1 - kk(f, T.s6 + 30, 8);

  // ---- responsibility cards
  const payC = { x: L.pay.x + L.pay.w / 2, y: L.pay.y + L.pay.h / 2 };
  const s1Out = kk(f, T.s2, 26, ease.inOut);
  const coordK = (k: number) => kk(f, 880 + k * 6, 90, ease.inOut);
  const toHub = (k: number) => kk(f, T.s6 + k * 2, 26, ease.inOut);
  const hubBox: Box = { x: L.hub.x - 10, y: L.hub.y - 10, w: 20, h: 20 };
  const cardBox = (k: number): { b: Box; r: number; t: number; o: number } => {
    if (f < T.s5) {
      const e = sp(34 + k * 9, 30);
      return { b: lerpBox({ x: payC.x - 40, y: payC.y - 30, w: 80, h: 60 }, L.s1[k], e), r: 0, t: e, o: 1 - s1Out };
    }
    const re = sp(816 + k * 5, 26);
    const ck = coordK(k);
    const fr = L.frag[k];
    let b = lerpBox(fr.b, L.coord[k], ck);
    b = lerpBox(b, hubBox, toHub(k));
    return { b, r: fr.r * (1 - ck), t: re, o: 1 - kk(f, T.s6 + 16, 12) };
  };
  const cards = KINDS.map((_, k) => cardBox(k));

  // ---- population units (one per 1 in 100 people)
  const units: Unit[] = Array.from({ length: 100 }, (_, u) => {
    const c = L.cell(u), src = L.s1[u % 6];
    const origin: Box = { x: src.x + src.w * (0.12 + 0.76 * hash(u + 7)) - 4, y: src.y + src.h * (0.2 + 0.7 * hash(u + 19)) - 4, w: 8, h: 8 };
    const go = kk(f, T.s2 + 6 + RANK[u] * 0.42, 32, ease.inOut);
    const back = kk(f, T.s5 + 10 + RANK[u] * 0.35, 30, ease.inOut);
    const fr = L.frag[u % 6].b;
    const home: Box = { x: fr.x + fr.w * (0.12 + 0.76 * hash(u + 31)) - 4, y: fr.y + fr.h * (0.2 + 0.7 * hash(u + 43)) - 4, w: 8, h: 8 };
    const b = f < T.s5 ? lerpBox(origin, c, go) : lerpBox(c, home, back);
    const op = f < T.s5 ? clamp01(go * 3) : 1 - clamp01((back - 0.7) / 0.3);
    // explicit lighting states per statistic
    const lit51 = u < STATS.debt.value ? clamp01((f - (T.lit51 + u * T.step51)) / 5) : 0;
    const off51 = clamp01((f - (T.s3 + 12 + ((u % 10) + Math.floor(u / 10)) * 1.2)) / 8);
    const lit59 = u < STATS.unexpected.value ? clamp01((f - (T.lit59 + u * T.step59)) / 5) : 0;
    const flipK = clamp01((f - (T.s4 + 16 + (u % 10) * 2.5)) / 16);
    const lit16 = u < STATS.bills.value ? clamp01((f - (T.lit16 + u * T.step16)) / 5) : 0;
    const lit = f < T.s3 + 10 ? lit51 : f < T.s4 + 10 ? lit51 * (1 - off51) + lit59 : flipK < 0.5 ? lit59 : lit16;
    const exitLit = 1 - kk(f, T.s5, 12);
    return { x: b.x, y: b.y, size: b.w, lit: lit * exitLit, opacity: op, flip: f >= T.s4 ? flipK : 0 };
  });
  const matrixOn = f >= T.s2 + 6 && f < T.s5 + 60;

  // ---- research statistics (counts are derived from the lit units, so text and graphic always agree)
  const n51 = litCount(f, T.lit51, T.step51, STATS.debt.value);
  const n59 = litCount(f, T.lit59, T.step59, STATS.unexpected.value);
  const n16 = litCount(f, T.lit16, T.step16, STATS.bills.value);

  // ---- S2 → S3 obligations (lift out of three lit units)
  const obK = (j: number) => kk(f, 288 + j * 10, 30, ease.inOut);
  const obToLane = (j: number) => kk(f, T.s3 + 8 + j * 6, 30, ease.inOut);
  // ---- S3 timeline
  const lanes = ["Unexpected", "Credit card", "Vehicle loan", "Personal loan", "Savings"];
  const tlT = kk(f, T.s3 + 20, 24);
  const repairT = kk(f, 440, 34, ease.inOut);
  const shift = kk(f, 470, 36, ease.inOut);
  const AUG = 0.4;
  const months = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
  const laneOf = (j: number) => j + 1;
  const markers: Marker[] = [];
  [0.14, 0.34, 0.54, 0.74].forEach((a, i) => OBLIGATIONS.forEach((o, j) => {
    const base = a + j * 0.03;
    const appear = kk(f, T.s3 + 36 + i * 6 + j * 3, 12);
    markers.push({ lane: laneOf(j), at: base + (base > AUG - 0.05 ? 0.1 * shift : 0), label: o.dates[i].split(" ")[1], opacity: appear });
  }));
  [0.04, 0.24, 0.44, 0.64, 0.84].forEach((a, i) => markers.push({ lane: 4, at: a + (a > AUG - 0.05 ? 0.08 * shift : 0), label: "Save", opacity: kk(f, T.s3 + 50 + i * 5, 12) }));
  const tlOut = 1 - kk(f, T.s4, 18);
  const tb = L.timeline, labelW = 150 * s, laneH = (tb.h - 46 * s) / lanes.length;
  const repairBox: Box = lerpBox(L.repairFrom, { x: tb.x + labelW + AUG * (tb.w - labelW) - 165 * s, y: tb.y + laneH * 0.5 - 42 * s, w: 330 * s, h: 84 * s }, repairT);
  // ---- S4 calendar
  const calT = kk(f, T.s4 + 6, 22);
  const today = lerp(3, 24, kk(f, T.s4 + 30, 190, (x) => x));
  const calOut = 1 - kk(f, T.s5, 18);

  // ---- S5 connectors: tangled → coordinated
  const conn = (k: number) => {
    const c = cards[k].b, ck = coordK(k);
    const fr = L.frag[k].b, other = L.frag[(k + 3) % 6].b;
    const a = { x: lerp(fr.x + fr.w / 2, k < 3 ? c.x + c.w : c.x, ck), y: lerp(fr.y + fr.h / 2, c.y + c.h / 2, ck) };
    const e = { x: lerp(other.x + other.w / 2, L.hub.x + (k < 3 ? -1 : 1) * L.hub.r, ck), y: lerp(other.y + other.h / 2, L.hub.y, ck) };
    const w1 = { x: lerp(a.x + (hash(k) - 0.5) * 700, (a.x + e.x) / 2, ck), y: lerp(a.y + (hash(k + 9) - 0.5) * 500, a.y, ck) };
    const w2 = { x: lerp(e.x + (hash(k + 3) - 0.5) * 700, (a.x + e.x) / 2, ck), y: lerp(e.y + (hash(k + 5) - 0.5) * 500, e.y, ck) };
    return `M ${a.x} ${a.y} C ${w1.x} ${w1.y}, ${w2.x} ${w2.y}, ${e.x} ${e.y}`;
  };
  const hubT = kk(f, 900, 30) * (1 - kk(f, T.s6 + 30, 10));

  // ---- S1 connectors
  const s1Conn = (): { d: string; at: number }[] => {
    const B = L.s1, top = (b: Box) => ({ x: b.x + b.w / 2, y: b.y }), bot = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h });
    const cv = (a: { x: number; y: number }, b: { x: number; y: number }) => `M ${a.x} ${a.y} C ${a.x} ${(a.y + b.y) / 2}, ${b.x} ${(a.y + b.y) / 2}, ${b.x} ${b.y}`;
    const ph = (a: Box, b: Box) => `M ${a.x + a.w} ${a.y + a.h / 2} L ${b.x} ${b.y + b.h / 2}`;
    const pb = { x: payC.x, y: L.pay.y + L.pay.h };
    if (L.v) return [
      { d: cv(pb, top(B[0])), at: 40 }, { d: cv(pb, top(B[1])), at: 49 },
      { d: cv(bot(B[0]), top(B[2])), at: 60 }, { d: cv(bot(B[1]), top(B[3])), at: 70 }, { d: cv(bot(B[2]), top(B[4])), at: 80 }, { d: cv(bot(B[3]), top(B[5])), at: 88 },
      { d: ph(B[0], B[1]), at: 100 }, { d: ph(B[2], B[3]), at: 106 }, { d: ph(B[4], B[5]), at: 112 },
    ];
    return [
      { d: cv(pb, top(B[0])), at: 40 }, { d: cv(pb, top(B[1])), at: 49 }, { d: cv(pb, top(B[2])), at: 58 },
      { d: cv(bot(B[0]), top(B[3])), at: 70 }, { d: cv(bot(B[1]), top(B[4])), at: 78 }, { d: cv(bot(B[2]), top(B[5])), at: 86 },
      { d: ph(B[0], B[1]), at: 100 }, { d: ph(B[1], B[2]), at: 104 }, { d: ph(B[3], B[4]), at: 108 }, { d: ph(B[4], B[5]), at: 112 },
    ];
  };

  const kickers = [
    { num: "01", label: "The invisible work", a: 0, b: 140 },
    { num: "02", label: "Multiple financial obligations", a: 160, b: T.s3 },
    { num: "03", label: "Life changes", a: T.s3 + 10, b: T.s4 },
    { num: "04", label: "Recurring obligations", a: T.s4 + 10, b: T.s5 },
    { num: "05", label: "A better possibility", a: T.s5 + 10, b: T.s6 + 10 },
  ];
  const legend = (txt: string, a: number, b: number) => (f >= a && f < b + 14 ? (
    <div style={{ position: "absolute", left: L.legend.x, top: L.legend.y, width: L.legend.w, textAlign: L.v ? "center" : "left", opacity: kk(f, a, 12) * (1 - kk(f, b, 12)) }}>
      <Tx s={s} size={15.5} w={600} c={P.slate}>{txt}</Tx>
    </div>
  ) : null);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <EditorialBackground W={L.W} H={L.H} frame={f} lav={kk(f, T.s2, 120) * (1 - 0.4 * kk(f, T.s5, 120))} />

      <Sequence name="Financial environment (camera)" layout="none">
        <AbsoluteFill style={{ transform: camera, transformOrigin: `${L.payCam.x}px ${L.payCam.y}px`, opacity: sceneOut }}>
          <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {f < T.s2 + 30 ? s1Conn().map((c, i) => <AnimatedConnector key={i} d={c.d} draw={kk(f, c.at, 22)} frame={f} pulses={1} speed={110} phase={i * 23} opacity={1 - s1Out} />) : null}
            {f >= T.s5 + 30 && f < T.s6 + 30 ? KINDS.map((_, k) => <AnimatedConnector key={k} d={conn(k)} draw={kk(f, T.s5 + 40 + k * 5, 26)} frame={f} width={1.4 + 0.4 * coordK(k)} pulses={coordK(k) > 0.95 ? 2 : 1} speed={coordK(k) > 0.95 ? 90 : 150} phase={coordK(k) > 0.95 ? 0 : k * 37} opacity={(0.55 + 0.45 * coordK(k)) * (1 - toHub(k))} />) : null}
          </svg>

          {f < T.s2 + 30 ? <TransactionCard b={L.pay} s={s} t={sp(-14, 22)} opacity={1 - s1Out} /> : null}
          {cards.map((c, k) => (c.o > 0 && (f < T.s2 + 30 || f >= T.s5 + 30) ? <FinancialResponsibilityCard key={k} b={c.b} s={s * (c.b.w / (f < T.s5 ? L.s1[k].w : L.coord[k].w))} t={c.t} kind={KINDS[k].kind} frame={f} reveal={f < T.s5 ? kk(f, 46 + k * 9, 46) : 1} rot={c.r} opacity={c.o} glow={f >= T.s5 ? 0.6 * coordK(k) * (1 - toHub(k)) : 0} /> : null))}
          {f >= 880 ? <CoordinationHub cx={L.hub.x} cy={L.hub.y} r={L.hub.r} t={hubT} frame={f} /> : null}
        </AbsoluteFill>
      </Sequence>

      <Sequence name="Research layer" layout="none">
        {matrixOn ? <PopulationMatrix W={L.W} H={L.H} units={units} /> : null}
        {legend("Each square represents 1 in 100 adults", 232, T.s3)}
        {legend("Each square represents 1 in 100 U.S. adults", T.s3 + 10, T.s5)}

        {/* S2 obligations: lifted out of three lit units — illustrative, not the measured mix of debt types */}
        {f >= 286 && f < T.s3 + 50 ? (
          <>
            <div style={{ position: "absolute", left: L.bandLabel.x, top: L.bandLabel.y, opacity: kk(f, 300, 14) * (1 - kk(f, T.s3, 14)) }}>
              <Tx s={s} size={15} w={650} c={P.slate}>Illustrative obligations · not the measured mix of debt types</Tx>
            </div>
            {OBLIGATIONS.map((o, j) => {
              const k = obK(j), lane = obToLane(j);
              const laneBox: Box = { x: tb.x, y: tb.y + laneH * (laneOf(j) + 0.5) - 14 * s, w: labelW - 10 * s, h: 28 * s };
              const b = lerpBox(lerpBox(L.cell(o.unit), L.ob[j], k), laneBox, lane);
              return <ObligationCard key={o.title} b={b} s={s} contentT={clamp01((k - 0.45) / 0.4) * (1 - clamp01(lane * 2))} icon={o.icon} title={o.title} sub={o.sub} dates={o.dates} schedT={kk(f, 312 + j * 10, 40, (x) => x)} frame={f} opacity={1 - clamp01((lane - 0.6) / 0.4)} />;
            })}
          </>
        ) : null}

        {/* S3 timeline + unexpected expense */}
        {f >= T.s3 + 16 && f < T.s4 + 20 ? (
          <>
            <FinancialTimeline b={tb} s={s} t={tlT} months={months} lanes={lanes} markers={markers} frame={f} opacity={tlOut} />
            <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, opacity: tlOut * repairT }}>
              <line x1={tb.x + labelW + AUG * (tb.w - labelW)} y1={tb.y + laneH} x2={tb.x + labelW + AUG * (tb.w - labelW)} y2={tb.y + tb.h - 36 * s} stroke={P.amber} strokeWidth={2} strokeDasharray="5 6" opacity={shift} />
            </svg>
            {f >= 436 ? <UnexpectedExpenseCard b={repairBox} s={s} t={repairT} opacity={tlOut} /> : null}
          </>
        ) : null}

        {/* S4 calendar */}
        {f >= T.s4 && f < T.s5 + 20 ? <FinancialCalendar b={L.cal} s={s} t={calT} frame={f} today={today} chips={CAL} chipT={CAL.map((_, i) => sp(T.s4 + 30 + i * 9, 20))} opacity={calOut} /> : null}

        {/* statistics */}
        {f >= T.lit51 - 6 && f < T.s3 + 24 ? <ResearchStatistic {...L.stat} s={s} frame={f} shown={n51} at={T.lit51 - 6} claim={STATS.debt.claim} footer={STATS.debt.footer} pending={pending} opacity={1 - kk(f, T.s3 + 4, 16)} /> : null}
        {f >= T.lit59 - 8 && f < T.s4 + 24 ? <ResearchStatistic {...L.stat} s={s} frame={f} shown={n59} at={T.lit59 - 8} claim={STATS.unexpected.claim} footer={STATS.unexpected.footer} pending={pending} opacity={1 - kk(f, T.s4 + 4, 16)} /> : null}
        {f >= T.lit16 - 12 && f < T.s5 + 24 ? <ResearchStatistic {...L.stat} s={s} frame={f} shown={n16} at={T.lit16 - 12} claim={STATS.bills.claim} footer={STATS.bills.footer} pending={pending} note="Financial pressure has many causes, including insufficient income." opacity={1 - kk(f, T.s5 + 4, 16)} /> : null}
      </Sequence>

      <Sequence name="Editorial type" layout="none">
        {kickers.map((k) => (f >= k.a && f < k.b + 14 ? <EditorialKicker key={k.num} x={L.kicker.x} y={L.kicker.y} s={s} t={kk(f, k.a, 14) * (1 - kk(f, k.b, 12))} num={k.num} label={k.label} /> : null))}
        {f < 156 ? <div style={{ position: "absolute", left: L.head.x, top: L.head.y }}><KineticHeadline frame={f} fps={fps} text="Managing money is | more than making money." inAt={6} outAt={138} size={L.head.size} width={L.head.w + 40} color={P.charcoal} accentAt={[4, 5, 6]} accentColor={P.lavDeep} /></div> : null}
        {f >= T.s3 + 14 && f < T.lit59 ? <div style={{ position: "absolute", left: L.head.x, top: L.head.y }}><KineticHeadline frame={f} fps={fps} text="Life changes." inAt={T.s3 + 18} outAt={T.lit59 - 14} size={L.head.size * 1.1} width={L.head.w + 40} color={P.charcoal} accentAt={[1]} accentColor={P.amber} /></div> : null}
        {f >= 920 && f < T.s6 + 20 ? <div style={{ position: "absolute", left: L.head.x, top: L.head.y }}><KineticHeadline frame={f} fps={fps} text="What if managing money | required less management?" inAt={924} outAt={T.s6 + 2} size={L.head.size * 0.94} width={L.head.w + 40} color={P.charcoal} accentAt={[5, 6]} accentColor={P.lavDeep} /></div> : null}
      </Sequence>

      <Sequence name="Brand reveal" layout="none">
        {blue > 0 ? <AbsoluteFill style={{ background: P.blue, clipPath: `circle(${blue * Math.hypot(L.W, L.H)}px at ${L.hub.x}px ${L.hub.y}px)` }}><AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.45), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.2), transparent 70%)" }} /></AbsoluteFill> : null}
        {f >= T.brand ? <FiniumEndCard frame={f} at={T.brand} s={L.v ? 1.05 : 0.95} vert={L.v} W={L.W} H={L.H} /> : null}
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 15 s research cut: real-time segments only (so music and data stay in sync)
export const CUT15 = [
  { at: 0, from: 20, len: 80 }, { at: 80, from: 212, len: 110 }, { at: 190, from: 446, len: 90 }, { at: 280, from: 640, len: 85 }, { at: 365, from: 1103, len: 85 },
];
if (CUT15.reduce((a, c) => a + c.len, 0) !== 450) throw new Error("cut must be 450 frames");
export const WorkloadResearch15: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = CUT15.findIndex((c) => frame >= c.at && frame < c.at + c.len);
  const c = CUT15[Math.max(0, seg)];
  const src = c.from + (frame - c.at);
  const into = seg > 0 ? clamp01((frame - c.at) / 6) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <WorkloadResearchFilm frameOverride={CUT15[seg - 1].from + CUT15[seg - 1].len - 1} /> : null}
      <AbsoluteFill style={{ opacity: into }}><WorkloadResearchFilm frameOverride={src} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
