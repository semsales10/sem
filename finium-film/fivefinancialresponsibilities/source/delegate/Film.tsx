import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, ease } from "../film/motion";
import { font } from "../film/tokens";
import { FinMark } from "../film/components/brand";
import { EditorialBackground } from "../workload40/components";
import { FiniumEndCard } from "../workload40/components";
import {
  AuthorizationBoundary, BillPreparationCard, FinancialWorkflowHub, KineticHeadline, MerchantComparisonCard, P, ProductConceptDisclosure, RecurringSubscriptionCard,
  ResponsibilityCounter, SavingsAllocationCard, TaskCard, TransactionClassificationCard, Tx, billState, classifyState, compareState, kk, lerp, lerpBox, recurringState, savingsState, type Box, type State,
} from "./components";

/** FINIUM — Five Financial Responsibilities You Could Delegate. 30 s · 900 f · silent. */
export const S = [90, 210, 330, 450, 570];
export const T = { s7: 690, bloom: 786, brand: 804, end: 900 };
if (T.end - (T.brand + 32) < 60) throw new Error("brand + CTA must hold ≥ 2 s");

const HEADS = ["1. Organizing | your transactions.", "2. Keeping track of | recurring expenses.", "3. Preparing recurring | bill payments.", "4. Organizing money | toward your goals.", "5. Comparing purchases | before committing."];
const DEMOS = [TransactionClassificationCard, RecurringSubscriptionCard, BillPreparationCard, SavingsAllocationCard, MerchantComparisonCard];
const STATES: ((t: number) => State | undefined)[] = [classifyState, recurringState, billState, savingsState, compareState];

type Mode = "v" | "car" | "land";
const layout = (W: number, H: number) => {
  const mode: Mode = H / W > 1.5 ? "v" : H > W ? "car" : "land";
  const pent = (cx: number, cy: number, R: number, sq: number, w: number, h: number) => [0, 1, 2, 3, 4].map((k) => {
    const a = (-90 + 72 * k) * (Math.PI / 180);
    return { x: cx + Math.cos(a) * R - w / 2, y: cy + Math.sin(a) * R * sq - h / 2, w, h };
  });
  if (mode === "v") return {
    mode, W, H, s: 1.2,
    counter: { x: 80, y: 90 }, head: { x: 80, y: 150, w: 920, size: 62 }, hook: { x: 80, y: 170, w: 920, size: 78 },
    stage: { x: 60, y: 380, w: 960, h: 740 } as Box,
    chips: [0, 1, 2, 3, 4].map((k) => ({ x: 66 + k * 192, y: 1400, w: 180, h: 180 })) as Box[],
    hubSmall: { x: 540, y: 1262, r: 40 }, hub: { x: 540, y: 1040, r: 70 },
    net: pent(540, 1040, 400, 1, 300, 130),
    pills: { x: 0, y: 1600, w: 1080, dir: "row" as const }, disc: { x: 0, y: 1800, w: 1080, align: "center" as const },
    toStage: (h: { x: number; y: number }) => `M ${h.x} ${h.y - 36} C ${h.x} ${h.y - 70}, 540 ${1150}, 540 1120`,
  };
  if (mode === "car") return {
    mode, W, H, s: 1.1,
    counter: { x: 80, y: 60 }, head: { x: 80, y: 108, w: 920, size: 56 }, hook: { x: 80, y: 110, w: 920, size: 70 },
    stage: { x: 60, y: 300, w: 960, h: 740 } as Box,
    chips: [0, 1, 2, 3, 4].map((k) => ({ x: 66 + k * 192, y: 1090, w: 180, h: 112 })) as Box[],
    hubSmall: { x: 540, y: -200, r: 0 }, hub: { x: 540, y: 770, r: 62 },
    net: pent(540, 770, 330, 1, 270, 120),
    pills: { x: 0, y: 1150, w: 1080, dir: "row" as const }, disc: { x: 0, y: 1272, w: 1080, align: "center" as const },
    toStage: () => "",
  };
  return {
    mode, W, H, s: 1,
    counter: { x: 90, y: 70 }, head: { x: 90, y: 128, w: 660, size: 58 }, hook: { x: 90, y: 150, w: 700, size: 60 },
    stage: { x: 800, y: 140, w: 1000, h: 771 } as Box,
    chips: [0, 1, 2, 3, 4].map((k) => ({ x: 90 + k * 130, y: 860, w: 118, h: 108 })) as Box[],
    hubSmall: { x: 412, y: 770, r: 30 }, hub: { x: 1250, y: 560, r: 64 },
    net: pent(1250, 560, 340, 0.84, 300, 128),
    pills: { x: 90, y: 520, w: 600, dir: "col" as const }, disc: { x: 90, y: 1012, w: 1100, align: "left" as const },
    toStage: (h: { x: number; y: number }) => `M ${h.x + 30} ${h.y} C ${h.x + 220} ${h.y}, 640 525, 800 525`,
  };
};

export const DelegateFilm: React.FC<{ frameOverride?: number; carousel?: boolean }> = ({ frameOverride, carousel }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(width, height);
  const s = L.s;

  // ---- choreography: every card lives in one system (network → chip strip ⇄ stage → network → hub)
  type K = { f: number; at: "net" | "chip" | "stage" | "hub" };
  const keysFor = (i: number): K[] => {
    const k: K[] = [{ f: 0, at: "net" }, { f: 70, at: "net" }];
    if (i === 0) k.push({ f: 100, at: "stage" }, { f: S[1] - 12, at: "stage" }, { f: S[1] + 12, at: "chip" });
    else {
      const close = i < 4 ? S[i + 1] - 12 : T.s7 - 4;
      k.push({ f: 100, at: "chip" }, { f: S[i] - 12, at: "chip" }, { f: S[i] + 12, at: "stage" }, { f: close, at: "stage" });
      if (i < 4) k.push({ f: S[i + 1] + 12, at: "chip" });
    }
    k.push({ f: T.s7 - 4, at: k[k.length - 1].at }, { f: T.s7 + 26, at: "net" }, { f: T.bloom - 10, at: "net" }, { f: T.bloom + 12, at: "hub" });
    return k;
  };
  const boxOf = (i: number, at: K["at"]): Box => at === "net" ? L.net[i] : at === "chip" ? L.chips[i] : at === "stage" ? L.stage : { x: L.hub.x - 20, y: L.hub.y - 14, w: 40, h: 28 };
  const cards = [0, 1, 2, 3, 4].map((i) => {
    const ks = keysFor(i);
    let j = 0; while (j < ks.length - 2 && f >= ks[j + 1].f) j++;
    const a = ks[j], b = ks[j + 1];
    const t = kk(f, a.f, Math.max(1, b.f - a.f));
    const box = lerpBox(boxOf(i, a.at), boxOf(i, b.at), t);
    const open = (a.at === "stage" ? 1 - t : 0) + (b.at === "stage" ? t : 0);
    return { box, open };
  });
  const sceneIdx = f < S[0] ? -1 : f >= T.s7 ? 5 : S.filter((x) => f >= x).length - 1;
  const stateOf = (i: number): State | undefined => (f < S[i] ? undefined : STATES[i](Math.min(f - S[i], 115)));

  const dark = kk(f, T.s7, 24);
  const hubPos = (() => {
    const toSmall = kk(f, 72, 30), toBig = kk(f, T.s7 - 4, 30);
    const p = { x: lerp(L.hub.x, L.hubSmall.x, toSmall), y: lerp(L.hub.y, L.hubSmall.y, toSmall), r: lerp(L.hub.r, L.hubSmall.r, toSmall) };
    return { x: lerp(p.x, L.hub.x, toBig), y: lerp(p.y, L.hub.y, toBig), r: lerp(p.r, L.hub.r, toBig) };
  })();
  const blue = kk(f, T.bloom, 24);
  const camera = `scale(${(1 + 0.008 * Math.sin(f / 70)) * lerp(1.06, 1, kk(f, 0, 50)) * lerp(1, 0.97, kk(f, T.s7, 60))})`;

  // ---- links
  const centre = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  const link = (a: { x: number; y: number }, b: { x: number; y: number }) => `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + (L.mode === "land" ? 0 : -30)}, ${b.x} ${b.y}`;
  const netLinkDraw = f < 100 ? 0.55 * kk(f, 10, 40) : f >= T.s7 ? kk(f, T.s7 + 20, 30) : 0;

  const H = (text: string, a: number, b: number, size: number, pos: { x: number; y: number; w: number }, color = P.charcoal, accent = P.lavDeep, acc: number[] = [0]) => (f >= a - 2 && f < b + 10 ? (
    <div style={{ position: "absolute", left: pos.x, top: pos.y }}><KineticHeadline frame={f} fps={fps} text={text} inAt={a} outAt={b} size={size} width={pos.w + 40} color={color} accentAt={acc} accentColor={accent} /></div>
  ) : null);

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: P.porcelain }}>
      <EditorialBackground W={L.W} H={L.H} frame={f} lav={0.15 + 0.85 * kk(f, S[0], 560, (x) => x)} />
      <AbsoluteFill style={{ background: `radial-gradient(80% 60% at 70% 20%, ${P.navy2}, ${P.navy} 70%)`, opacity: dark }} />

      <AbsoluteFill style={{ transform: camera, transformOrigin: `${L.W / 2}px ${L.H / 2}px` }}>
        <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* network links (incomplete at first, complete and coordinated in scene 7) */}
          {netLinkDraw > 0 ? cards.map((c, i) => {
            const d = link(centre(c.box), hubPos);
            return <path key={i} d={d} fill="none" stroke={dark > 0.5 ? "rgba(160,180,255,0.7)" : P.lav} strokeWidth={2} strokeDasharray={f < 100 ? "6 8" : "none"} pathLength={1} style={{ strokeDasharray: f < 100 ? undefined : `${netLinkDraw} 1` }} opacity={f < 100 ? 0.8 : 1} />;
          }) : null}
          {f >= T.s7 + 50 && f < T.bloom + 10 ? cards.map((c, i) => {
            const a = centre(c.box), k = ((f * 0.02 + i * 0.2) % 1);
            const x = lerp(a.x, hubPos.x, k), y = lerp(a.y, hubPos.y, k);
            return <circle key={i} cx={x} cy={y} r={5} fill="#A9B8FF" opacity={Math.sin(k * Math.PI)} />;
          }) : null}
          {/* chip strip → hub, hub → stage */}
          {f >= 96 && f < T.s7 + 10 && L.hubSmall.r > 0 ? (
            <g opacity={kk(f, 96, 14) * (1 - kk(f, T.s7 - 6, 14))}>
              {L.chips.map((c, i) => <path key={i} d={L.mode === "land" ? `M ${c.x + c.w / 2} ${c.y} L ${c.x + c.w / 2} ${c.y - 20} Q ${c.x + c.w / 2} ${L.hubSmall.y} ${L.hubSmall.x} ${L.hubSmall.y}` : `M ${c.x + c.w / 2} ${c.y} Q ${c.x + c.w / 2} ${L.hubSmall.y} ${L.hubSmall.x} ${L.hubSmall.y}`} fill="none" stroke={i === sceneIdx ? P.lavDeep : "#D6CCEF"} strokeWidth={i === sceneIdx ? 2.5 : 1.5} />)}
              <path d={L.toStage(L.hubSmall)} fill="none" stroke={P.lavDeep} strokeWidth={2.5} strokeDasharray="2 8" strokeDashoffset={-f * 1.2} />
            </g>
          ) : null}
        </svg>

        <FinancialWorkflowHub cx={hubPos.x} cy={hubPos.y} r={Math.max(1, hubPos.r)} t={kk(f, 4, 20) * (L.hubSmall.r > 0 || f < 80 || f > T.s7 ? 1 : 1 - kk(f, 72, 20))} frame={f} dark={dark} />
        {f >= T.s7 ? <AuthorizationBoundary cx={hubPos.x} cy={hubPos.y} r={hubPos.r * 2.1} t={kk(f, T.s7 + 22, 30)} frame={f} s={s} /> : null}

        {/* cards: stage card on top */}
        {[0, 1, 2, 3, 4].sort((a, b) => cards[a].open - cards[b].open).map((i) => {
          const c = cards[i];
          const DemoC = DEMOS[i];
          const st = stateOf(i);
          return (
            <TaskCard key={i} b={c.box} i={i} open={c.open} state={st} frame={f} o={kk(f, i * 2, 10, ease.out) * (1 - kk(f, T.bloom + 6, 8))} glow={f >= T.s7 + 30 ? 0.5 + 0.5 * Math.sin(f / 12 + i) : 0}>
              {c.open > 0.4 ? <DemoC t={f - S[i]} frame={f} /> : null}
            </TaskCard>
          );
        })}
      </AbsoluteFill>

      {/* type */}
      <ResponsibilityCounter x={L.counter.x} y={L.counter.y} s={s} active={sceneIdx >= 0 && sceneIdx < 5 ? sceneIdx + 1 : 0} lit={sceneIdx < 0 ? Math.floor(5 * kk(f, 8, 34, (x) => x)) : sceneIdx >= 5 ? 5 : sceneIdx + 1} dark={dark} o={1 - kk(f, T.bloom - 6, 10)} />
      {H("5 financial responsibilities | you could delegate.", 2, 84, L.hook.size, L.hook)}
      {S.map((a, i) => <React.Fragment key={i}>{H(HEADS[i], a + 6, (i < 4 ? S[i + 1] : T.s7) - 6, L.head.size, L.head)}</React.Fragment>)}
      {H("Delegate the work. | Keep the control.", T.s7 + 30, T.bloom - 2, L.head.size * 1.08, L.mode === "land" ? { x: 90, y: 230, w: 640 } : L.head, P.white, "#A9B8FF", [3, 4, 5])}
      {f >= T.s7 + 40 && f < T.bloom + 10 ? (
        <div style={{ position: "absolute", left: L.pills.x, top: L.pills.y, width: L.pills.w, display: "flex", flexDirection: L.pills.dir === "row" ? "row" : "column", justifyContent: L.pills.dir === "row" ? "center" : "flex-start", gap: 14 * s }}>
          {["Your priorities", "Your boundaries", "Your decisions"].map((p, i) => {
            const k = kk(f, T.s7 + 44 + i * 6, 14, ease.out) * (1 - kk(f, T.bloom - 4, 10));
            return (
              <div key={p} style={{ opacity: k, transform: `translateY(${(1 - k) * 12}px)`, display: "inline-flex", alignItems: "center", gap: 10 * s, padding: `${10 * s}px ${18 * s}px`, borderRadius: 999, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.28)", alignSelf: "flex-start" }}>
                <div style={{ width: 10 * s, height: 10 * s, borderRadius: "50%", background: "#A9B8FF" }} />
                <Tx s={s} size={18} w={700} c={P.white}>{p}</Tx>
              </div>
            );
          })}
        </div>
      ) : null}
      {f < T.bloom ? <ProductConceptDisclosure x={L.disc.x} y={L.disc.y} w={L.disc.w} s={L.mode === "v" ? 1.35 : s} dark={dark} align={L.disc.align} o={kk(f, 10, 16)} /> : null}
      {carousel && f >= T.s7 ? (
        <div style={{ position: "absolute", left: 0, width: L.W, top: L.H - 150, display: "flex", justifyContent: "center" }}>
          <span style={{ padding: "14px 28px", borderRadius: 999, background: P.white, fontFamily: font.ui, fontWeight: 750, fontSize: 24, color: P.blue }}>Join the waitlist — finium.si</span>
        </div>
      ) : null}

      {/* brand */}
      {blue > 0 ? <AbsoluteFill style={{ background: P.blue, clipPath: `circle(${blue * Math.hypot(L.W, L.H)}px at ${L.hub.x}px ${L.hub.y}px)` }}><AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.45), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.25), transparent 70%)" }} /></AbsoluteFill> : null}
      {f >= T.brand ? <FiniumEndCard frame={f} at={T.brand} s={L.mode === "land" ? 0.95 : 1.05} vert={L.mode !== "land"} W={L.W} H={L.H} /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- derived deliverables
const Dissolve: React.FC<{ segs: { from: number; len: number }[] }> = ({ segs }) => {
  const frame = useCurrentFrame();
  let at = 0, seg = 0;
  for (let i = 0; i < segs.length; i++) { if (frame < at + segs[i].len) { seg = i; break; } at += segs[i].len; seg = i; }
  const c = segs[seg];
  const into = seg > 0 ? clamp01((frame - at) / 6) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <DelegateFilm frameOverride={segs[seg - 1].from + segs[seg - 1].len - 1} /> : null}
      <AbsoluteFill style={{ opacity: into }}><DelegateFilm frameOverride={c.from + (frame - at)} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
export const CUT15 = [{ from: 0, len: 45 }, ...S.map((a) => ({ from: a + 36, len: 56 })), { from: T.s7 + 42, len: 45 }, { from: 812, len: 80 }];
if (CUT15.reduce((a, c) => a + c.len, 0) !== 450) throw new Error("15 s cut must be 450 frames");
export const Delegate15: React.FC = () => <Dissolve segs={CUT15} />;

/** Standalone clip per responsibility: its own demonstration only (opened card → final state, held), then a product-concept slate (150 f). */
export const DelegateClip: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const v = height > width;
  if (frame < 120) return <DelegateFilm frameOverride={S[i] + 12 + Math.min(frame, 95)} />;
  const k = kk(frame, 120, 12);
  return (
    <AbsoluteFill>
      <DelegateFilm frameOverride={S[i] + 107} />
      <AbsoluteFill style={{ background: P.porcelain, opacity: k, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}><FinMark size={v ? 72 : 60} /><Tx s={v ? 1.3 : 1.1} size={44} w={700} style={{ fontFamily: font.display, letterSpacing: "-0.03em" }}>finium Personal</Tx></div>
        <Tx s={v ? 1.2 : 1} size={20} w={650} c={P.slate}>Product concept — in development</Tx>
        <Tx s={v ? 1.2 : 1} size={22} w={750} c={P.blue}>finium.si</Tx>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 7-slide carousel (1080 × 1350): hook, five responsibilities, control + CTA. */
export const CAROUSEL = [60, ...S.map((a) => a + 108), T.s7 + 80];
export const DelegateCarousel: React.FC = () => {
  const frame = useCurrentFrame();
  return <DelegateFilm frameOverride={CAROUSEL[Math.min(6, frame)]} carousel />;
};
