import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { assertEq, clamp01, ease } from "../film/motion";
import { curveH, curveV } from "../purpose/components";
import {
  BrandEndCard, ClipHeadline, ConceptDisclosure, ConnectionPath, FinancialAccountCard, FinancialHub, FinancialStateSummary, FlowParticle, K,
  LiabilityCard, PermissionIndicator, RelationshipCard, type Account, type Box,
} from "./components";

/** FINIUM — One financial life. 26 s · 780 frames @30. All balances fictional, integer cents. */
export const ACCOUNTS: Account[] = [
  { key: "chk", label: "Checking", icon: "bank", amt: 420000, liability: false, sub: "Bank app · updated today", cat: 0 },
  { key: "sav", label: "Savings", icon: "wallet", amt: 180000, liability: false, sub: "Another bank · updated 3 days ago", cat: 0 },
  { key: "inv", label: "Investments", icon: "chart", amt: 60000, liability: false, sub: "Brokerage app · checked last month", cat: 1 },
  { key: "cc", label: "Credit card", icon: "card", amt: 45000, liability: true, sub: "Statement due in 9 days", cat: 2 },
  { key: "auto", label: "Auto loan", icon: "car", amt: 480000, liability: true, sub: "Payment due on the 15th", cat: 2 },
];
export const CATS = [
  { label: "Cash accounts", detail: "Checking + Savings", icon: "bank" as const, accent: K.blue, tint: K.blueMist, total: 600000 },
  { label: "Investments", detail: "Investment account", icon: "chart" as const, accent: K.lav, tint: "#EFEAFA", total: 60000 },
  { label: "Outstanding debt", detail: "Credit card + Auto loan", icon: "doc" as const, accent: K.charcoal, tint: "#ECEAF0", total: 525000 },
];
CATS.forEach((c, ci) => assertEq(`category ${c.label}`, ACCOUNTS.filter((a) => a.cat === ci).reduce((s, a) => s + a.amt, 0), c.total));

// relationships, in the order they are revealed (index into ACCOUNTS)
const RELS = [
  { a: 0, labels: ["Recurring obligations"], title: "Rent, utilities, phone", detail: "Paid from checking monthly", icon: "calendar" as const },
  { a: 1, labels: ["Cash reserve", "Financial goal"], title: "Reserve & trip goal", detail: "Set aside in savings", icon: "target" as const },
  { a: 3, labels: ["Financial plan"], title: "Card balance in your plan", detail: "Statement due in 9 days", icon: "doc" as const },
  { a: 4, labels: ["Upcoming repayment"], title: "Next loan repayment", detail: "Due on the 15th", icon: "clock" as const },
  { a: 2, labels: ["Long-term position"], title: "Part of the bigger picture", detail: "Counted with your accounts", icon: "chart" as const },
];

// ---------------------------------------------------------------- timing
const connAt = (i: number) => 168 + i * 11; // path draws [connAt, +16]
const connEnd = (i: number) => connAt(i) + 16;
const relAt = (r: number) => 262 + r * 34;
const catAt = (c: number) => 470 + c * 8;
const toCatAt = (i: number) => 516 + i * 12; // pulse account → category [.., +14]
const arriveCat = (i: number) => toCatAt(i) + 14;
const S6 = 690, BRAND = 708;

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
/** Exact value of category c at frame f: the balances whose pulse has arrived. */
export const catValue = (c: number, f: number) => ACCOUNTS.reduce((s, a, i) => (a.cat === c ? s + Math.round(a.amt * kk(f, arriveCat(i), 12, ease.inOut)) : s), 0);

// ---------------------------------------------------------------- layouts
type Frag = Box & { rot: number; dx: number; dy: number };
const layout = (v: boolean) => {
  if (v) {
    const W = 1080, H = 1920, s = 1.1, cw = 440, ch = 176;
    const net: Box[] = [[60, 680], [580, 680], [320, 1340], [60, 1010], [580, 1010]].map(([x, y]) => ({ x, y, w: cw, h: ch }));
    const hub = { x: 540, y: 480, size: 80 };
    const hubB = hub.y + 64;
    const netPath = net.map((b, i) => {
      const my = b.y + ch / 2;
      if (i === 2) return `M 540 ${hubB} V ${b.y}`;
      const left = b.x < 300, row = b.y > 900 ? 1 : 0;
      const sx = left ? 528 - row * 14 : 552 + row * 14, ex = left ? b.x + cw : b.x;
      return `M ${sx} ${hubB} V ${my - 40} Q ${sx} ${my} ${ex} ${my}`;
    });
    const cats: Box[] = [50, 382, 714].map((x) => ({ x, y: 830, w: 316, h: 290 }));
    const sec: Box[] = [[50, 1200], [50, 1366], [382, 1200], [714, 1200], [714, 1366]].map(([x, y]) => ({ x, y, w: 316, h: 132 }));
    const secHub = { x: 540, y: 640, size: 70 };
    const hubCat = cats.map((c) => curveV({ x: 540, y: secHub.y + 52 }, { x: c.x + c.w / 2, y: c.y }));
    const catAcc = sec.map((b, i) => {
      const c = cats[ACCOUNTS[i].cat];
      const x = i === 1 || i === 4 ? c.x + c.w - 54 : c.x + 54;
      return `M ${x} ${b.y} V ${c.y + c.h}`; // drawn account → category
    });
    return {
      v, W, H, s, cw, ch, net, hub, netPath, cats, sec, secHub, hubCat, catAcc,
      frag: [[70, 420, -1.2, -1, 0], [570, 600, 1.4, 1, 0], [300, 1440, 0.8, 0, 1], [90, 880, -1.6, -1, 0], [590, 1140, 1.1, 1, 0]].map(([x, y, rot, dx, dy]) => ({ x, y, w: cw, h: ch, rot, dx, dy })) as Frag[],
      rel: net.map((b) => ({ x: b.x + 56, y: b.y + ch + 24, w: cw - 56, h: 110 })),
      relPath: net.map((b) => { const m = b.y + ch + 24 + 55; return `M ${b.x + 28} ${b.y + ch} V ${m - 20} Q ${b.x + 28} ${m} ${b.x + 56} ${m}`; }),
      perm: { x: 540, y: 1570 },
      head: { x: 80, y: 150, w: 920 },
      sizes: { h1: 84, h2: 84, h3: 60, h4: 72, h5: 96 },
      disclosureY: H - 84, brandS: 1.12,
    };
  }
  const W = 1920, H = 1080, s = 1.15, cw = 420, ch = 180;
  const net: Box[] = [[110, 230], [1390, 230], [750, 690], [110, 630], [1390, 630]].map(([x, y]) => ({ x, y, w: cw, h: ch }));
  const hub = { x: 960, y: 460, size: 80 };
  const netPath = net.map((b, i) => {
    const my = b.y + ch / 2;
    if (i === 2) return curveV({ x: 960, y: hub.y + 60 }, { x: 960, y: b.y });
    const left = b.x < 900;
    const sy = hub.y + (b.y < 400 ? -16 : 16);
    return curveH({ x: left ? 900 : 1020, y: sy }, { x: left ? b.x + cw : b.x, y: my });
  });
  const cats: Box[] = [445, 795, 1145].map((x) => ({ x, y: 470, w: 330, h: 250 }));
  const sec: Box[] = [[50, 420], [50, 590], [790, 770], [1530, 420], [1530, 590]].map(([x, y]) => ({ x, y, w: 340, h: 116 }));
  const secHub = { x: 960, y: 330, size: 62 };
  const hubCat = cats.map((c) => curveV({ x: 960, y: secHub.y + 50 }, { x: c.x + c.w / 2, y: c.y }));
  const catAcc = sec.map((b, i) => {
    const c = cats[ACCOUNTS[i].cat];
    const my = b.y + b.h / 2;
    if (i === 2) return curveV({ x: 960, y: b.y }, { x: 960, y: c.y + c.h });
    const left = b.x < 900;
    return curveH({ x: left ? b.x + b.w : b.x, y: my }, { x: left ? c.x : c.x + c.w, y: c.y + c.h / 2 + (i === 1 || i === 4 ? 30 : -30) });
  });
  return {
    v, W, H, s, cw, ch, net, hub, netPath, cats, sec, secHub, hubCat, catAcc,
    frag: [[150, 250, -1.2, -1, 0], [820, 200, 1.3, 0, -1], [640, 700, 0.9, 0, 1], [200, 640, -1.5, -1, 0], [1420, 420, 1.2, 1, 0]].map(([x, y, rot, dx, dy]) => ({ x, y, w: cw, h: ch, rot, dx, dy })) as Frag[],
    rel: net.map((b) => ({ x: b.x + 56, y: b.y + ch + 22, w: cw - 56, h: 108 })),
    relPath: net.map((b) => { const m = b.y + ch + 22 + 54; return `M ${b.x + 28} ${b.y + ch} V ${m - 20} Q ${b.x + 28} ${m} ${b.x + 56} ${m}`; }),
    perm: { x: 960, y: 920 },
    head: { x: 110, y: 64, w: 1700 },
    sizes: { h1: 72, h2: 72, h3: 60, h4: 64, h5: 80 },
    disclosureY: H - 46, brandS: 1,
  };
};

export const OneFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(height > width);
  const s = L.s;
  const sp = (a: number, d: number, damping = 18) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 120, mass: 1 } });

  const lavT = kk(f, 120, 40, ease.inOut);
  const blueT = kk(f, S6 + 6, 18, ease.inOut);
  const conv = kk(f, S6, 24, ease.inOut);
  const info = 1 - kk(f, S6, 12);
  const centre = { x: L.W / 2, y: L.H / 2 - 40 };
  const cam = lerp(1.07, 1, kk(f, 0, 100, ease.soft)) * (1 + 0.015 * kk(f, 240, 390, ease.soft) * (1 - kk(f, 630, 40, ease.inOut)));

  // hub
  const hubIn = sp(140, 22, 16);
  const secT = kk(f, 456, 34, ease.inOut);
  const hub = { x: lerp(L.hub.x, L.secHub.x, secT), y: lerp(L.hub.y, L.secHub.y, secT), size: lerp(L.hub.size, L.secHub.size, secT) };
  const lastArrive = ACCOUNTS.map((_, i) => kk(f, connEnd(i) + 16, 16)).find((x) => x > 0 && x < 1) ?? 0;

  // money (asserted every frame)
  const catVals = CATS.map((_, c) => catValue(c, f));
  if (f >= 600) CATS.forEach((c, ci) => assertEq(`${c.label} at frame ${f}`, catVals[ci], c.total));

  const relOut = 1 - kk(f, 450, 16, ease.in);
  const netPathOpacity = 1 - kk(f, 452, 14);

  const headlines = [
    { text: "Your money lives everywhere.", inAt: 22, outAt: 112, size: L.sizes.h1, accentAt: [] as number[] },
    { text: "What if it all worked together?", inAt: 148, outAt: 234, size: L.sizes.h2, accentAt: [] },
    { text: L.v ? "Not just connected accounts. | A connected financial life." : "Not just connected accounts. A connected financial life.", inAt: 250, outAt: 444, size: L.sizes.h3, accentAt: [L.v ? 6 : 5] },
    { text: L.v ? "One place to understand | your financial life." : "One place to understand your financial life.", inAt: 476, outAt: 624, size: L.sizes.h4, accentAt: [] },
    { text: "One financial life.", inAt: 638, outAt: 684, size: L.sizes.h5, accentAt: [] },
  ];

  return (
    <AbsoluteFill style={{ background: K.porcelain, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 55% at 78% 14%, rgba(145,121,203,0.14), transparent 70%), radial-gradient(60% 50% at 12% 92%, rgba(66,104,255,0.05), transparent 70%)" }} />
      <AbsoluteFill style={{ opacity: lavT, background: `linear-gradient(165deg, #EFEAFA 0%, ${K.lavSoft} 48%, #DCD2F2 100%)` }}>
        <AbsoluteFill style={{ background: "radial-gradient(50% 40% at 50% 38%, rgba(255,255,255,0.7), transparent 70%)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: blueT, background: K.blue }}>
        <AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.40), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.22), transparent 70%)" }} />
      </AbsoluteFill>

      <AbsoluteFill style={{ transform: `scale(${cam * (1 - 0.1 * conv)})`, transformOrigin: `${centre.x}px ${centre.y}px`, opacity: 1 - kk(f, S6 + 14, 12) }}>
        <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* S2: account → hub. Pulses show information becoming connected (travel toward the hub). */}
          {L.netPath.map((d, i) => (
            <g key={i} opacity={netPathOpacity}>
              <ConnectionPath id={`np${i}`} d={d} draw={kk(f, connAt(i), 16)} color={K.blue} frame={f} reverse />
              <FlowParticle d={d} k={1 - kk(f, connEnd(i), 16, ease.inOut)} color={K.blue} r={6} />
            </g>
          ))}
          {/* S3: one relationship at a time */}
          {RELS.map((r, ri) => (
            <g key={ri} opacity={relOut}>
              <ConnectionPath id={`rp${ri}`} d={L.relPath[r.a]} draw={kk(f, relAt(ri), 14)} color={K.lavDeep} frame={f} width={2} />
            </g>
          ))}
          {/* S4/S5: hub → categories → accounts */}
          {L.hubCat.map((d, c) => (
            <g key={c} opacity={1 - conv}>
              <ConnectionPath id={`hc${c}`} d={d} draw={kk(f, catAt(c) + 6, 16)} color={CATS[c].accent} frame={f} />
              <FlowParticle d={d} k={kk(f, 642, 16, ease.inOut)} color={CATS[c].accent} r={6} />
            </g>
          ))}
          {L.catAcc.map((d, i) => (
            <g key={i} opacity={1 - conv}>
              <ConnectionPath id={`ca${i}`} d={d} draw={kk(f, 500 + i * 6, 14)} color={CATS[ACCOUNTS[i].cat].accent} frame={f} width={2} />
              <FlowParticle d={d} k={kk(f, toCatAt(i), 14, ease.inOut)} color={CATS[ACCOUNTS[i].cat].accent} r={5.5} />
              <FlowParticle d={d} k={1 - kk(f, 656, 16, ease.inOut)} color={CATS[ACCOUNTS[i].cat].accent} r={5} />
            </g>
          ))}
        </svg>

        {/* relationship cards */}
        {RELS.map((r, ri) => {
          const t = sp(relAt(ri) + 10, 16, 18) * relOut;
          return t > 0.001 ? <RelationshipCard key={ri} b={L.rel[r.a]} s={s} t={t} labels={r.labels} title={r.title} detail={r.detail} icon={r.icon} /> : null;
        })}

        {/* hub */}
        {f >= 138 ? <FinancialHub cx={hub.x} cy={hub.y} size={hub.size} t={hubIn * (1 - conv)} ring={kk(f, 144, 30)} pulse={lastArrive || kk(f, 642, 18)} frame={f} /> : null}

        {/* category summaries emerge from the hub */}
        {f >= catAt(0) - 1
          ? CATS.map((c, ci) => {
              const t = sp(catAt(ci), 22, 17);
              const bumps = ACCOUNTS.map((a, i) => (a.cat === ci ? Math.sin(Math.PI * kk(f, arriveCat(i), 14)) : 0));
              const b = L.cats[ci];
              const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
              return (
                <div key={ci} style={{ position: "absolute", inset: 0, transform: `translate(${(centre.x - cx) * conv}px,${(centre.y - cy) * conv}px) scale(${1 - 0.5 * conv})`, transformOrigin: `${cx}px ${cy}px`, opacity: 1 - conv }}>
                  <FinancialStateSummary b={b} s={s} t={t} label={c.label} detail={c.detail} icon={c.icon} accent={c.accent} tint={c.tint} value={catVals[ci]} bump={Math.max(...bumps)} origin={hub} />
                </div>
              );
            })
          : null}

        {/* accounts */}
        {ACCOUNTS.map((a, i) => {
          const fr = L.frag[i];
          const enter = sp(4 + i * 7, 18, 15);
          const pNet = sp(124 + i * 4, 34, 20);
          const pSec = kk(f, 456 + i * 3, 34, ease.inOut);
          let b = lerpBox(lerpBox(fr, L.net[i], pNet), L.sec[i], pSec);
          b = { ...b, x: b.x + fr.dx * 160 * (1 - enter), y: b.y + fr.dy * 160 * (1 - enter) };
          const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
          const connected = kk(f, connEnd(i), 10);
          const outline = kk(f, connEnd(i), 8) * (1 - 0.6 * kk(f, connEnd(i) + 10, 18)) * (1 - pSec);
          const bump = Math.max(Math.sin(Math.PI * kk(f, connEnd(i), 16)), 0.6 * Math.sin(Math.PI * kk(f, toCatAt(i), 12)));
          const Card = a.liability ? LiabilityCard : FinancialAccountCard;
          return (
            <div key={a.key} style={{ position: "absolute", inset: 0, transform: `translate(${(centre.x - cx) * conv}px,${(centre.y - cy) * conv}px) scale(${1 - 0.55 * conv})`, transformOrigin: `${cx}px ${cy}px`, opacity: clamp01(enter * 1.6) * (1 - 0.22 * pSec) * (1 - conv) }}>
              <Card a={a} b={b} s={s * lerp(1, 0.94, pSec)} frame={f} seed={i} connected={connected} outline={outline} bump={bump} compact={pSec} info={info} rot={fr.rot * (1 - pNet)} />
            </div>
          );
        })}

        {f >= 586 ? <PermissionIndicator x={L.perm.x} y={L.perm.y} s={s} t={kk(f, 588, 14) * (1 - conv)} /> : null}
      </AbsoluteFill>

      {headlines.map((h) =>
        f >= h.inAt - 1 && f < h.outAt + 18 ? (
          <div key={h.text} style={{ position: "absolute", left: L.head.x, top: L.head.y }}>
            <ClipHeadline frame={f} fps={fps} text={h.text} inAt={h.inAt} outAt={h.outAt} size={h.size} width={L.head.w} color={K.charcoal} accentAt={h.accentAt} accentColor={K.blue} />
          </div>
        ) : null,
      )}

      {f >= S6 ? <BrandEndCard frame={f} at={BRAND} s={L.brandS} vert={L.v} /> : null}
      <ConceptDisclosure W={L.W} y={L.disclosureY} s={s} dark={blueT > 0.5} />
    </AbsoluteFill>
  );
};

/** 15-second vertical edit: the master timeline re-timed (identical figures and logic). */
const CUT: { at: number; from: number; to: number }[] = [
  { at: 0, from: 0, to: 112 },
  { at: 74, from: 124, to: 236 },
  { at: 150, from: 252, to: 446 },
  { at: 258, from: 468, to: 620 },
  { at: 334, from: 634, to: 684 },
  { at: 374, from: 692, to: 779 },
];
export const cutSource = (frame: number) => {
  for (let i = CUT.length - 1; i >= 0; i--) {
    const c = CUT[i];
    if (frame >= c.at) {
      const next = i < CUT.length - 1 ? CUT[i + 1].at : 450;
      return Math.min(c.to, Math.round(lerp(c.from, c.to, clamp01((frame - c.at) / Math.max(1, next - 1 - c.at)))));
    }
  }
  return 0;
};
export const OneCut15: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = CUT.findIndex((c, i) => frame >= c.at && (i === CUT.length - 1 || frame < CUT[i + 1].at));
  const into = seg > 0 ? clamp01((frame - CUT[seg].at) / 4) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <OneFilm frameOverride={CUT[seg - 1].to} /> : null}
      <AbsoluteFill style={{ opacity: into }}>
        <OneFilm frameOverride={cutSource(frame)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
