import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, ease } from "../film/motion";
import { font } from "../film/tokens";
import { KineticHeadline } from "../workload/components";
import { EditorialBackground, EditorialKicker } from "../workload40/components";
import { ALLOCATIONS, allocatedAt } from "./money";
import { AUTO, AutomationPanel, BH, BW, FiniumEndCard, HistoricalResearchChart, P, PaycheckEvent, PolicyScenario, TrackingPanel, Tx, lerp, type Box } from "./components";

/** FINIUM — Tracking vs. Automating Your Money. 35 s · 1,050 f. */
export const T = { s2: 120, s3: 300, s4: 510, s5: 720, s6: 900, brand: 965, end: 1050, allocStart: 350, allocStep: 32, allocDur: 28 };
if (T.allocStart + 3 * T.allocStep + T.allocDur > T.s4 - 20) throw new Error("allocation must finish before the research scene");

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.inOut) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
type PB = { x: number; y: number; sc: number };
const mix = (a: PB, b: PB, t: number): PB => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), sc: lerp(a.sc, b.sc, t) });

const layout = (v: boolean) => {
  if (v) {
    const split = { T: { x: 216, y: 330, sc: 0.72 }, A: { x: 216, y: 1080, sc: 0.72 } };
    const big = { x: 57, y: 400, sc: 1.074 }, park = { x: 338, y: 1440, sc: 0.45 };
    const mc = { x: 540, y: 1050 }, ms = 0.34;
    return {
      v, W: 1080, H: 1920, s: 1.2, split, big, park,
      merge: { T: { x: mc.x - (BW * ms) / 2 - 40, y: mc.y - (BH * ms) / 2 - 40, sc: ms }, A: { x: mc.x - (BW * ms) / 2 + 40, y: mc.y - (BH * ms) / 2 + 40, sc: ms } }, mc,
      kicker: { x: 80, y: 64 }, head: { x: 80, y: 150, w: 920, size: 64 }, core: { x: 80, y: 104, w: 920, size: 54 },
      label: { size: 32, dy: -62 }, boundary: { x1: 80, y1: 1010, x2: 1000, y2: 1010 },
      tx: { w: 560, h: 120 }, chart: { x: 60, y: 360, w: 960, h: 1180 } as Box, finalHead: { x: 80, y: 220 },
    };
  }
  const split = { T: { x: 150, y: 270, sc: 0.8 }, A: { x: 1050, y: 270, sc: 0.8 } };
  const big = { x: 900, y: 120, sc: 0.98 }, park = { x: 90, y: 700, sc: 0.36 };
  const mc = { x: 1360, y: 560 }, ms = 0.4;
  return {
    v, W: 1920, H: 1080, s: 1, split, big, park,
    merge: { T: { x: mc.x - (BW * ms) / 2 - 50, y: mc.y - (BH * ms) / 2 - 40, sc: ms }, A: { x: mc.x - (BW * ms) / 2 + 50, y: mc.y - (BH * ms) / 2 + 40, sc: ms } }, mc,
    kicker: { x: 90, y: 50 }, head: { x: 90, y: 170, w: 740, size: 64 }, core: { x: 150, y: 110, w: 1640, size: 46 },
    label: { size: 32, dy: -58 }, boundary: { x1: 960, y1: 200, x2: 960, y2: 1000 },
    tx: { w: 520, h: 110 }, chart: { x: 90, y: 120, w: 1740, h: 860 } as Box, finalHead: { x: 90, y: 380 },
  };
};

export const TrackingVsAutomationFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(height > width);

  // ---- panel choreography (keyframed, eased): split → tracking focus → automation focus → merge
  const keys: { f: number; T: PB; A: PB }[] = [
    { f: 0, ...L.split }, { f: T.s2, ...L.split }, { f: T.s2 + 32, T: L.big, A: L.park },
    { f: T.s3, T: L.big, A: L.park }, { f: T.s3 + 38, T: L.park, A: L.big },
    { f: T.s6, T: L.park, A: L.big }, { f: T.s6 + 40, ...L.merge },
  ];
  const at = (which: "T" | "A"): PB => {
    let i = 0; while (i < keys.length - 2 && f >= keys[i + 1].f) i++;
    const a = keys[i], b = keys[i + 1];
    return mix(a[which], b[which], kk(f, a.f, b.f - a.f));
  };
  const tP = at("T"), aP = at("A");
  const research = kk(f, T.s4 + 6, 26) * (1 - kk(f, T.s5 - 14, 26));
  const mergeOut = kk(f, T.s6 + 38, 22);
  const appear = kk(f, 30, 26, ease.out);
  const tO = appear * (1 - research) * (1 - mergeOut), aO = appear * (1 - 0.9 * research) * (1 - mergeOut);
  const shrink = (1 - 0.35 * mergeOut) * lerp(0.94, 1, appear);

  // ---- scene 2: tracking data updates
  const intro = kk(f, 34, 60, ease.out);
  const payT = kk(f, 168, 42);
  const tasksT = kk(f, 214, 50, (x) => x);
  // ---- scene 3: exact allocation in integer cents (sequential, by priority)
  const prog = ALLOCATIONS.map((_, i) => clamp01((f - (T.allocStart + i * T.allocStep)) / T.allocDur));
  const allocated = ALLOCATIONS.map((a, i) => allocatedAt(a.cents, prog[i]));
  const activeIdx = prog.findIndex((p) => p > 0 && p < 1);
  const active = activeIdx >= 0 ? activeIdx : prog[3] >= 1 ? 4 : -1;
  const incomeT = f >= T.s3 + 46 ? 1 : 0;
  // ---- scene 5: policy
  const routeO = 1 - kk(f, T.s5 + 4, 18);
  const policyT = kk(f, T.s5 + 16, 20);
  const approach = kk(f, 762, 50);
  const activeB = kk(f, 810, 10);
  const resultT = kk(f, 816, 40, (x) => x);
  const settle = kk(f, 852, 22);

  const panel = (p: PB, o: number, child: React.ReactNode, z: number) => (
    <div style={{ position: "absolute", left: p.x + (BW * p.sc * (1 - shrink)) / 2, top: p.y + (BH * p.sc * (1 - shrink)) / 2, width: BW, height: BH, transform: `scale(${p.sc * shrink})`, transformOrigin: "0 0", opacity: o, zIndex: z }}>{child}</div>
  );
  const toScreen = (p: PB, b: Box): Box => ({ x: p.x + b.x * p.sc, y: p.y + b.y * p.sc, w: b.w * p.sc, h: b.h * p.sc });

  // ---- scene 1: one transaction enters, divides into two identical representations
  const txIn = kk(f, 0, 26, ease.out);
  const split = kk(f, 34, 38);
  const centre: Box = { x: L.W / 2 - L.tx.w / 2, y: L.H / 2 - L.tx.h / 2 + (1 - txIn) * 60, w: L.tx.w, h: L.tx.h };
  const dock = (p: PB): Box => toScreen(p, { x: BW - 480, y: -64, w: 460, h: 92 });
  const trackDeliver = kk(f, 150, 28);
  const autoDeliver = kk(f, T.s3 + 24, 24);
  const trackCopy = (() => { const d = dock(tP); const tgt = toScreen(tP, { x: 48, y: 452, w: 376, h: 40 }); const a = lerpB(centre, d, split); return lerpB(a, tgt, trackDeliver); })();
  const autoCopy = (() => { const d = dock(aP); const tgt = toScreen(aP, AUTO.income); const a = lerpB(centre, d, split); return lerpB(a, tgt, autoDeliver); })();

  // ---- research morph: the savings container becomes the chart
  const savingsBox = toScreen(aP, AUTO.cont[1]);
  const morphIn = kk(f, T.s4 + 2, 34), morphOut = kk(f, T.s5 - 18, 30);
  const morphBox = lerpB(savingsBox, L.chart, morphIn * (1 - morphOut));
  const chartO = kk(f, T.s4 + 26, 12) * (1 - kk(f, T.s5 - 22, 12));

  // ---- camera: arrival push-in, slow drift
  const z = lerp(1.16, 1, kk(f, 0, 70)) * (1 + 0.006 * Math.sin(f / 70));
  const camera = `scale(${z})`;
  const blue = kk(f, T.s6 + 50, 26);

  const kickers = [
    { num: "01", label: "Two approaches", a: 0, b: T.s2 },
    { num: "02", label: "Financial tracking", a: T.s2 + 8, b: T.s3 },
    { num: "03", label: "Financial automation", a: T.s3 + 8, b: T.s4 },
    { num: "04", label: "Research evidence", a: T.s4 + 8, b: T.s5 },
    { num: "05", label: "Financial control", a: T.s5 + 8, b: T.s6 },
  ];
  const H = (text: string, a: number, b: number, accentAt: number[], size = L.head.size, pos: { x: number; y: number; w: number } = L.head) => (f >= a - 2 && f < b + 10 ? (
    <div style={{ position: "absolute", left: pos.x, top: pos.y }}><KineticHeadline frame={f} fps={fps} text={text} inAt={a} outAt={b} size={size} width={pos.w + 40} color={P.charcoal} accentAt={accentAt} accentColor={P.auto} /></div>
  ) : null);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <EditorialBackground W={L.W} H={L.H} frame={f} lav={0.4 + 0.4 * kk(f, T.s3, 120) - 0.3 * research} />
      <AbsoluteFill style={{ transform: camera, transformOrigin: `${L.W / 2}px ${L.H / 2}px` }}>
        {/* thin animated geometric boundary between the two environments */}
        {f < T.s2 + 30 ? (
          <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, opacity: kk(f, 22, 20) * (1 - kk(f, T.s2, 24)) }}>
            <line {...L.boundary} stroke={P.lav} strokeWidth={1.5} strokeDasharray="2 10" strokeDashoffset={-f * 0.6} />
            {[0, 1, 2, 3, 4].map((k) => {
              const t = ((k / 5 + f / 400) % 1), x = lerp(L.boundary.x1, L.boundary.x2, t), y = lerp(L.boundary.y1, L.boundary.y2, t);
              return <rect key={k} x={x - 5} y={y - 5} width={10} height={10} transform={`rotate(45 ${x} ${y})`} fill={P.porcelain} stroke={P.lav} strokeWidth={1.5} />;
            })}
          </svg>
        ) : null}

        {panel(tP, tO, <TrackingPanel frame={f} intro={intro} payT={payT} tasksT={tasksT} />, f >= T.s3 + 10 && f < T.s6 ? 1 : 2)}
        {panel(aP, aO, <AutomationPanel frame={f} intro={intro} incomeT={incomeT} allocated={allocated} active={active} routeO={routeO} hideSavings={morphIn * (1 - morphOut)}
          policy={f >= T.s5 + 10 ? <PolicyScenario frame={f} t={policyT} approach={approach} active={activeB} resultT={resultT} settle={settle} /> : null} />, f >= T.s3 + 10 && f < T.s6 ? 2 : 1)}

        {/* scene-1 labels */}
        {f < T.s2 + 30 ? (["T", "A"] as const).map((w) => {
          const p = w === "T" ? tP : aP;
          return (
            <div key={w} style={{ position: "absolute", left: p.x, top: p.y + L.label.dy, opacity: kk(f, w === "T" ? 44 : 52, 16, ease.out) * (1 - kk(f, T.s2 + 2, 16)), transform: `translateY(${(1 - kk(f, w === "T" ? 44 : 52, 16, ease.out)) * 14}px)` }}>
              <Tx s={1} size={L.label.size} w={700} c={w === "T" ? P.slate : P.charcoal} style={{ fontFamily: font.display, letterSpacing: "-0.03em" }}>{w === "T" ? "Tracking your money." : "Automating your money."}</Tx>
            </div>
          );
        }) : null}

        {/* the transaction and its two identical representations */}
        {f < 34 ? <PaycheckEvent b={centre} t={txIn} /> : null}
        {f >= 34 && f < 182 ? <PaycheckEvent b={trackCopy} t={1} opacity={1 - kk(f, 168, 12)} tint={P.track} /> : null}
        {f >= 34 && f < T.s3 + 50 ? <PaycheckEvent b={autoCopy} t={1} opacity={1 - kk(f, T.s3 + 42, 8)} tint={P.auto} /> : null}

        {/* research: savings container → historical chart */}
        {morphIn > 0 && morphOut < 1 ? <div style={{ position: "absolute", left: morphBox.x, top: morphBox.y, width: morphBox.w, height: morphBox.h, borderRadius: lerp(22 * aP.sc, 30, morphIn), background: P.white, border: `1.5px solid ${P.auto}`, boxShadow: "0 30px 60px -30px rgba(52,38,96,0.35)", opacity: 1 - chartO * 0.999, zIndex: 5 }} /> : null}
        {chartO > 0 ? <div style={{ position: "absolute", inset: 0, zIndex: 6 }}><HistoricalResearchChart b={L.chart} frame={f} at={T.s4 + 20} vert={L.v} o={chartO} /></div> : null}

        {/* merge into one coordinated system */}
        {f >= T.s6 + 20 && blue < 1 ? (
          <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0 }}>
            {[0, 1, 2].map((k) => <circle key={k} cx={L.mc.x} cy={L.mc.y} r={lerp(30, 120 + k * 60, kk(f, T.s6 + 24 + k * 5, 30))} fill="none" stroke={P.auto} strokeWidth={2} opacity={kk(f, T.s6 + 24, 10) * (1 - kk(f, T.s6 + 44, 20)) * (0.7 - k * 0.2)} />)}
            <circle cx={L.mc.x} cy={L.mc.y} r={lerp(0, 46, kk(f, T.s6 + 34, 18))} fill={P.blue} />
          </svg>
        ) : null}
      </AbsoluteFill>

      {/* editorial type (outside the camera so it stays crisp and steady) */}
      {kickers.map((k) => (f >= k.a && f < k.b + 14 ? <EditorialKicker key={k.num} x={L.kicker.x} y={L.kicker.y} s={L.s} t={kk(f, k.a, 14) * (1 - kk(f, k.b, 12))} num={k.num} label={k.label} /> : null))}
      {H(L.v ? "Seeing your money is | not the same as managing it." : "Seeing your money is not the same as managing it.", 62, 118, L.v ? [5, 6, 7, 8, 9] : [4, 5, 6, 7, 8], L.core.size, L.core)}
      {H("Tracking tells you | what happened.", 206, 296, [3, 4])}
      {H("Automation coordinates | what happens next.", 398, 504, [2, 3, 4])}
      {H("Automation does not mean | surrendering control.", 740, 818, [5, 6])}
      {H("Your rules. | Your permissions.", 826, 896, [0, 1, 3, 4])}
      {H("Beyond tracking. | Toward automated financial living.", 904, T.s6 + 56, [3, 4, 5, 6], L.v ? 64 : 54, { ...L.finalHead, w: L.v ? 920 : 760 })}

      {/* brand reveal */}
      {blue > 0 ? <AbsoluteFill style={{ background: P.blue, clipPath: `circle(${blue * Math.hypot(L.W, L.H)}px at ${L.mc.x}px ${L.mc.y}px)` }}><AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.45), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.2), transparent 70%)" }} /></AbsoluteFill> : null}
      {f >= T.brand ? <FiniumEndCard frame={f} at={T.brand} s={L.v ? 1.05 : 0.95} vert={L.v} W={L.W} H={L.H} /> : null}
    </AbsoluteFill>
  );
};
const lerpB = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

// ---------------------------------------------------------------- 15 s educational comparison cut (real-time segments → picture and music stay in sync)
export const CUT15 = [
  { at: 0, from: 20, len: 70 }, { at: 70, from: 175, len: 90 }, { at: 160, from: 355, len: 125 }, { at: 285, from: 600, len: 80 }, { at: 365, from: 962, len: 85 },
];
if (CUT15.reduce((a, c) => a + c.len, 0) !== 450) throw new Error("cut must be 450 frames");
export const TrackingVsAutomation15: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = CUT15.findIndex((c) => frame >= c.at && frame < c.at + c.len);
  const c = CUT15[Math.max(0, seg)];
  const into = seg > 0 ? clamp01((frame - c.at) / 6) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <TrackingVsAutomationFilm frameOverride={CUT15[seg - 1].from + CUT15[seg - 1].len - 1} /> : null}
      <AbsoluteFill style={{ opacity: into }}><TrackingVsAutomationFilm frameOverride={c.from + (frame - c.at)} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
