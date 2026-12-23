import React from "react";
import { ALEX, CROWD, Person, STRIDE, stand, walk } from "./rig";
import { Car, Glow, Glyph, Layer, Status, camPath, useFmt, type Cam, type GlyphKind } from "./kit";
import { EyebrowText } from "./system";
import { F, P, shade } from "./theme";
import { clamp01, ease, hash, lerp, life, out, win } from "./timeline";

/** Scenes 5 & 6 — Your Funds, then life changes (car repair → proposal → approval → plan update). */

type FundKey = "ess" | "spend" | "safe" | "goals" | "grow";
const FUNDS: { k: FundKey; name: string; g: GlyphKind; c: string; amt: number; w: number; h: number; shape: "tank" | "jar" | "capsule" | "tube" | "step" }[] = [
  { k: "ess", name: "Essentials", g: "home", c: "#6F58AE", amt: 2100, w: 1.18, h: 1.0, shape: "tank" },
  { k: "spend", name: "Spending", g: "bag", c: "#E39A5B", amt: 900, w: 1.0, h: 0.9, shape: "jar" },
  { k: "safe", name: "Safety", g: "shield", c: "#7E9C7A", amt: 400, w: 0.96, h: 0.94, shape: "capsule" },
  { k: "goals", name: "Goals", g: "flag", c: "#9179CB", amt: 500, w: 0.8, h: 1.08, shape: "tube" },
  { k: "grow", name: "Growth", g: "sprout", c: "#6F7FA6", amt: 300, w: 1.0, h: 0.98, shape: "step" },
];
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
// priority order: initial, then Alex drags Goals above Spending (31.0–31.8)
const ORDER0: FundKey[] = ["ess", "safe", "spend", "goals", "grow"];
const ORDER1: FundKey[] = ["ess", "safe", "goals", "spend", "grow"];
const FILL: Record<FundKey, [number, number]> = { ess: [31.9, 33.0], safe: [33.0, 33.6], goals: [33.6, 34.3], spend: [34.3, 35.2], grow: [35.2, 35.9] };
// scene 6: approved adjustment moves $380 from Spending and $260 from Goals to the repair (total $640)
const REPAIR = 640, FROM_SPEND = 380, FROM_GOALS = 260;
const APPROVE = 42.4;

const layout = (v: boolean) => {
  const xs = v ? [-404, -202, 0, 202, 404] : [-250, -10, 230, 470, 710];
  return {
    xs,
    base: v ? 40 : 300,
    vw: v ? 150 : 158,
    vh: v ? 420 : 430,
    pipeY: v ? -540 : -300,
    panel: v ? { x: -60, y: 360, w: 470 } : { x: -810, y: -250, w: 430 },
    alex: v ? { x: -370, y: 800, s: 1.0 } : { x: -920, y: 420, s: 0.95 },
  };
};

const vesselPath = (shape: string, w: number, h: number) => {
  const x = -w / 2;
  switch (shape) {
    case "tank": return `M ${x} ${-h + 24} Q ${x} ${-h} ${x + 24} ${-h} L ${-x - 24} ${-h} Q ${-x} ${-h} ${-x} ${-h + 24} L ${-x} -20 Q ${-x} 0 ${-x - 20} 0 L ${x + 20} 0 Q ${x} 0 ${x} -20 Z`;
    case "jar": return `M ${x * 0.55} ${-h} L ${-x * 0.55} ${-h} L ${-x * 0.55} ${-h + 34} Q ${-x} ${-h + 60} ${-x} ${-h + 120} L ${-x} -30 Q ${-x} 0 ${-x - 30} 0 L ${x + 30} 0 Q ${x} 0 ${x} -30 L ${x} ${-h + 120} Q ${x} ${-h + 60} ${x * 0.55} ${-h + 34} Z`;
    case "capsule": return `M ${x} ${-h + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${-x} ${-h + w / 2} L ${-x} ${-w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x} ${-w / 2} Z`;
    case "tube": return `M ${x} ${-h + 18} Q ${x} ${-h} ${x + 18} ${-h} L ${-x - 18} ${-h} Q ${-x} ${-h} ${-x} ${-h + 18} L ${-x} -18 Q ${-x} 0 ${-x - 18} 0 L ${x + 18} 0 Q ${x} 0 ${x} -18 Z`;
    default: return `M ${x} -16 L ${x} ${-h * 0.55} L ${x * 0.6} ${-h * 0.55} L ${x * 0.6} ${-h * 0.8} L ${x * 0.25} ${-h * 0.8} L ${x * 0.25} ${-h} L ${-x * 0.25} ${-h} L ${-x * 0.25} ${-h * 0.8} L ${-x * 0.6} ${-h * 0.8} L ${-x * 0.6} ${-h * 0.55} L ${-x} ${-h * 0.55} L ${-x} -16 Q ${-x} 0 ${-x - 16} 0 L ${x + 16} 0 Q ${x} 0 ${x} -16 Z`;
  }
};

const Vessel: React.FC<{ f: (typeof FUNDS)[number]; x: number; y: number; w: number; h: number; level: number; t: number; funded: number; locked: number; scan: number; amount: number; idx: number }> = ({ f, x, y, w, h, level, t, funded, locked, scan, amount, idx }) => {
  const id = `vclip-${f.k}`;
  const d = vesselPath(f.shape, w, h);
  const ly = -h * level;
  const wave = (k: number) => 5 * Math.sin(t * 3 + k * 0.05 + idx) * (level > 0.01 ? 1 : 0);
  const pts = Array.from({ length: 13 }).map((_, i) => {
    const xx = -w / 2 + (w * i) / 12;
    return `L ${xx.toFixed(1)} ${(ly + wave(xx)).toFixed(1)}`;
  });
  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <clipPath id={id}><path d={d} /></clipPath>
      </defs>
      <ellipse cx={0} cy={8} rx={w * 0.7} ry={14} fill={P.charcoal} opacity={0.1} />
      <path d={d} fill={P.white} opacity={0.7} />
      <g clipPath={`url(#${id})`}>
        <path d={`M ${-w / 2} 10 ${pts.join(" ")} L ${w / 2} 10 Z`} fill={f.c} opacity={0.9} />
        <path d={`M ${-w / 2} ${ly + 14} ${pts.map((p) => p.replace(/L ([-\d.]+) ([-\d.]+)/, (_, a, b) => `L ${a} ${Number(b) + 10}`)).join(" ")}`} stroke={shade(f.c, 1.3)} strokeWidth={6} fill="none" opacity={0.6} />
        <rect x={-w / 2 + 10} y={-h} width={14} height={h} fill={P.white} opacity={0.25} />
        {scan > 0 && scan < 1 ? <rect x={-w / 2} y={-h + h * scan - 30} width={w} height={60} fill={P.lav} opacity={0.25 * Math.sin(Math.PI * scan)} /> : null}
      </g>
      {/* funded line */}
      <path d={`M ${-w / 2 - 6} ${-h * 0.8} L ${w / 2 + 6} ${-h * 0.8}`} stroke={P.charcoal} strokeWidth={2} strokeDasharray="6 6" opacity={0.25} />
      <path d={d} fill="none" stroke={shade(f.c, 0.9)} strokeWidth={4} opacity={0.75} />
      {/* badge */}
      <g transform={`translate(0,${-h - 40})`}>
        <circle r={27} fill={P.white} stroke={f.c} strokeWidth={3} />
        <Glyph k={f.g} s={1.1} c={f.c} w={2.4} />
      </g>
      {/* label + amount */}
      <text x={0} y={46} textAnchor="middle" fontFamily={F.ui} fontSize={22} fontWeight={700} fill={P.charcoal}>{f.name}</text>
      <text x={0} y={76} textAnchor="middle" fontFamily={F.display} fontSize={21} fontWeight={600} fill={P.slate} opacity={clamp01(level * 3)}>{usd(Math.round(amount))}</text>
      {funded > 0 ? (
        <g transform={`translate(0,${-h * 0.8 - 26}) scale(${0.8 + 0.2 * out(funded)})`} opacity={funded}>
          <rect x={-46} y={-15} width={92} height={30} rx={15} fill={P.white} stroke={f.c} strokeWidth={2} />
          <Glyph k="check" x={-28} y={0} s={0.7} c={f.c} w={3} />
          <text x={-16} y={5} fontFamily={F.ui} fontSize={13} fontWeight={700} fill={P.charcoal}>Funded</text>
        </g>
      ) : null}
      {locked > 0 ? (
        <g transform={`translate(${w / 2 - 6},${-h + 10})`} opacity={locked}>
          <rect x={-8} y={-18} width={122} height={34} rx={17} fill={P.charcoal} />
          <Glyph k="lock" x={10} y={-1} s={0.75} c={P.white} w={2.4} />
          <text x={24} y={4} fontFamily={F.ui} fontSize={13.5} fontWeight={700} fill={P.white}>Protected</text>
        </g>
      ) : null}
    </g>
  );
};

const PriorityPanel: React.FC<{ t: number; x: number; y: number; w: number }> = ({ t, x, y, w }) => {
  const drag = ease((t - 31.0) / 0.8);
  const rowH = 66;
  const a = win(t, 29.4, 30.0);
  const yOf = (k: FundKey) => {
    const i0 = ORDER0.indexOf(k), i1 = ORDER1.indexOf(k);
    return lerp(i0, i1, drag) * rowH;
  };
  const dragging = t > 30.75 && t < 31.95;
  return (
    <g transform={`translate(${x},${y + (1 - a) * 30})`} opacity={a}>
      <rect x={6} y={10} width={w} height={86 + rowH * 5 + 60} rx={30} fill={P.charcoal} opacity={0.1} />
      <rect x={0} y={0} width={w} height={86 + rowH * 5 + 60} rx={30} fill={P.white} />
      <text x={28} y={46} fontFamily={F.ui} fontSize={22} fontWeight={700} fill={P.charcoal}>Your priorities</text>
      <text x={w - 28} y={46} textAnchor="end" fontFamily={F.ui} fontSize={14} fontWeight={600} fill={P.lav}>Set by you</text>
      {FUNDS.map((f) => {
        const ry = 70 + yOf(f.k);
        const active = f.k === "goals" && dragging;
        const filling = t >= FILL[f.k][0] && t < FILL[f.k][1] + 0.3;
        return (
          <g key={f.k} transform={`translate(${active ? 10 : 0},${ry}) scale(${active ? 1.03 : 1})`}>
            <rect x={16} y={4} width={w - 32} height={rowH - 10} rx={16} fill={active ? P.lavSoft : filling ? "#F4F1FA" : P.porcelain} stroke={active ? P.lav : "none"} strokeWidth={2} />
            <circle cx={50} cy={4 + (rowH - 10) / 2} r={15} fill={f.c} />
            <text x={50} y={4 + (rowH - 10) / 2 + 5} textAnchor="middle" fontFamily={F.ui} fontSize={14} fontWeight={700} fill={P.white}>{ORDER1.indexOf(f.k) < 0 ? "" : Math.round(lerp(ORDER0.indexOf(f.k), ORDER1.indexOf(f.k), drag > 0.5 ? 1 : 0)) + 1}</text>
            <Glyph k={f.g} x={92} y={4 + (rowH - 10) / 2} s={0.95} c={f.c} />
            <text x={118} y={4 + (rowH - 10) / 2 + 7} fontFamily={F.ui} fontSize={19} fontWeight={650} fill={P.charcoal}>{f.name}</text>
            {[0, 1, 2].map((i) => <rect key={i} x={w - 62} y={4 + (rowH - 10) / 2 - 8 + i * 7} width={22} height={3} rx={1.5} fill={P.slate} opacity={0.6} />)}
            {active ? <g transform={`translate(${w - 50},${(rowH - 10) / 2 + 20})`}><rect x={-14} y={-10} width={28} height={44} rx={13} fill={ALEX.skin} /><rect x={-14} y={-10} width={28} height={14} rx={7} fill={shade(ALEX.skin, 1.15)} /></g> : null}
          </g>
        );
      })}
      <text x={28} y={86 + rowH * 5 + 30} fontFamily={F.ui} fontSize={14} fontWeight={600} fill={P.slate}>Essentials are always funded first.</text>
    </g>
  );
};

const ProposalPanel: React.FC<{ t: number; x: number; y: number; w: number }> = ({ t, x, y, w }) => {
  const a = win(t, 41.0, 41.5);
  const pressed = win(t, APPROVE, APPROVE + 0.15);
  const approved = win(t, APPROVE + 0.15, APPROVE + 0.45);
  const rows: [GlyphKind, string, string, string][] = [
    ["car", "Car repair", usd(REPAIR), P.charcoal],
    ["bag", "From Spending", `−${usd(FROM_SPEND)}`, "#E39A5B"],
    ["flag", "From Goals · trip moves 3 weeks", `−${usd(FROM_GOALS)}`, "#9179CB"],
    ["lock", "Essentials", "Protected", "#6F58AE"],
  ];
  return (
    <g transform={`translate(${x},${y + (1 - a) * 30})`} opacity={a}>
      <rect x={6} y={10} width={w} height={420} rx={30} fill={P.charcoal} opacity={0.12} />
      <rect x={0} y={0} width={w} height={420} rx={30} fill={P.white} />
      <text x={28} y={48} fontFamily={F.ui} fontSize={22} fontWeight={700} fill={P.charcoal}>Adjusted plan</text>
      <Status x={w - 200} y={40} kind={approved > 0.5 ? "reviewed" : "approval"} s={0.95} />
      {rows.map(([g, l, val, c], i) => (
        <g key={i} transform={`translate(0,${80 + i * 58})`} opacity={win(t, 41.2 + i * 0.18, 41.5 + i * 0.18)}>
          <circle cx={46} cy={22} r={17} fill={P.porcelain} />
          <Glyph k={g} x={46} y={22} s={0.85} c={c} />
          <text x={74} y={28} fontFamily={F.ui} fontSize={16.5} fontWeight={600} fill={P.charcoal}>{l}</text>
          <text x={w - 28} y={28} textAnchor="end" fontFamily={F.display} fontSize={18} fontWeight={650} fill={c}>{val}</text>
        </g>
      ))}
      <g transform={`translate(28,${330})`}>
        <rect x={0} y={0} width={w - 56} height={60} rx={30} fill={approved > 0.5 ? P.lavSoft : P.lav} transform={`scale(${1 - 0.03 * pressed * (1 - approved)})`} />
        <text x={(w - 56) / 2} y={38} textAnchor="middle" fontFamily={F.ui} fontSize={20} fontWeight={700} fill={approved > 0.5 ? P.lavDeep : P.white}>{approved > 0.5 ? "Approved by you" : "Approve adjustment"}</text>
        {t > APPROVE - 0.6 && t < APPROVE + 0.8 ? (
          <g transform={`translate(${(w - 56) / 2 + 40},${44 + 30 * (1 - win(t, APPROVE - 0.6, APPROVE)) - 6 * pressed})`} opacity={1 - win(t, APPROVE + 0.5, APPROVE + 0.8)}>
            <rect x={-15} y={-8} width={30} height={48} rx={14} fill={ALEX.skin} />
            <rect x={-15} y={-8} width={30} height={14} rx={7} fill={shade(ALEX.skin, 1.15)} />
          </g>
        ) : null}
        {pressed > 0 && approved < 1 ? <circle cx={(w - 56) / 2 + 40} cy={34} r={20 + 40 * approved} fill="none" stroke={P.lav} strokeWidth={4 * (1 - approved)} /> : null}
      </g>
    </g>
  );
};

const Estimate: React.FC<{ x: number; y: number; s: number; t: number; funded: number }> = ({ x, y, s, funded }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-150} y={-70} width={300} height={140} rx={20} fill={P.charcoal} opacity={0.12} transform="translate(6,10)" />
    <rect x={-150} y={-70} width={300} height={140} rx={20} fill={P.white} />
    <circle cx={-110} cy={-28} r={24} fill="#FBE9DD" />
    <Glyph k="car" x={-110} y={-28} s={1.1} c={P.warmDeep} />
    <text x={-76} y={-32} fontFamily={F.ui} fontSize={18} fontWeight={700} fill={P.charcoal}>Car repair estimate</text>
    <text x={-76} y={-10} fontFamily={F.ui} fontSize={14} fontWeight={500} fill={P.slate}>Brakes · due this week</text>
    <text x={-128} y={44} fontFamily={F.display} fontSize={30} fontWeight={650} fill={P.charcoal}>{usd(REPAIR)}</text>
    <rect x={10} y={22} width={120} height={14} rx={7} fill={P.lavSoft} />
    <rect x={10} y={22} width={120 * funded} height={14} rx={7} fill={P.lav} />
    <text x={130} y={56} textAnchor="end" fontFamily={F.ui} fontSize={12.5} fontWeight={650} fill={funded > 0.99 ? P.lavDeep : P.slate}>{funded > 0.99 ? "Funded · planned" : "Not yet funded"}</text>
  </g>
);

export const FundsScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const L = layout(v);
  const s6 = t > 39;
  // levels
  const lvl = (k: FundKey) => {
    const [a, b] = FILL[k];
    let l = 0.8 * ease((t - a) / (b - a));
    const move = ease((t - (APPROVE + 0.5)) / 1.4);
    if (k === "spend") l -= 0.8 * (FROM_SPEND / 900) * move;
    if (k === "goals") l -= 0.8 * (FROM_GOALS / 500) * move;
    return l;
  };
  const amount = (k: FundKey) => {
    const f = FUNDS.find((x) => x.k === k)!;
    const [a, b] = FILL[k];
    let m = f.amt * ease((t - a) / (b - a));
    const move = ease((t - (APPROVE + 0.5)) / 1.4);
    if (k === "spend") m -= FROM_SPEND * move;
    if (k === "goals") m -= FROM_GOALS * move;
    return m;
  };
  const appear = (i: number) => out((t - 29.2 - i * 0.12) / 0.6);
  const scan = (t - 40.2) / 0.9;
  const locked = win(t, 40.6, 41.0);
  const R: Cam = { x: v ? 0 : -110, y: v ? -100 : 40, z: 1 };
  const cam = camPath(
    v
      ? [
          { t: 29, c: { x: 0, y: -240, z: 1.12 } },
          { t: 31, c: { x: 0, y: -100, z: 1.0 } },
          { t: 37.4, c: { x: 0, y: -60, z: 0.98 } },
          { t: 39.4, c: { x: 0, y: -160, z: 1.04 } },
          { t: 45.4, c: { x: 0, y: -60, z: 0.98 } },
        ]
      : [
          { t: 29, c: { x: 0, y: -40, z: 1.1 } },
          { t: 31, c: { x: -110, y: 40, z: 1.0 } },
          { t: 37.4, c: { x: -120, y: 40, z: 0.98 } },
          { t: 39.4, c: { x: -60, y: -20, z: 1.02 } },
          { t: 45.4, c: { x: -110, y: 40, z: 0.98 } },
        ],
    t,
  );
  const pourKey = (Object.keys(FILL) as FundKey[]).find((k) => t >= FILL[k][0] && t < FILL[k][1]);
  const estArrive = ease((t - 39.6) / 0.8);
  const estX = v ? 0 : 240, estY = v ? -760 : -300;
  const repairFunded = ease((t - (APPROVE + 0.5)) / 1.4);
  const alexPhone = <g><rect x={-10} y={-6} width={20} height={34} rx={4} fill={P.charcoal} /><rect x={-7} y={-3} width={14} height={26} rx={2} fill={P.lavLight} /></g>;
  return (
    <g>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill={P.porcelain} />
      <Layer cam={cam} r={R} d={0.5}>
        <Glow x={0} y={-200} r={1300} c="lavsoft" a={0.55} />
        <path d={v ? "M -900 260 L 900 260" : "M -1600 520 L 1600 520"} stroke={P.lavSoft} strokeWidth={3} />
      </Layer>
      <Layer cam={cam} r={R} d={1}>
        {/* plinth */}
        <rect x={L.xs[0] - L.vw} y={L.base + 4} width={L.xs[4] - L.xs[0] + L.vw * 2} height={20} rx={10} fill={P.lavSoft} />
        {/* manifold pipe from income */}
        <g opacity={win(t, 29.8, 30.4)}>
          <path d={`M ${L.xs[0] - (v ? 300 : 700)} ${L.pipeY} L ${L.xs[4] + 40} ${L.pipeY}`} stroke={P.lavSoft} strokeWidth={26} strokeLinecap="round" />
          <path d={`M ${L.xs[0] - (v ? 300 : 700)} ${L.pipeY} L ${L.xs[4] + 40} ${L.pipeY}`} stroke={P.lav} strokeWidth={8} strokeDasharray="16 14" strokeDashoffset={-t * 80} strokeLinecap="round" opacity={pourKey ? 1 : 0.4} />
          <text x={L.xs[0] - (v ? 290 : 690)} y={L.pipeY - 30} fontFamily={F.ui} fontSize={18} fontWeight={700} fill={P.slate}>Income</text>
          {FUNDS.map((f, i) => {
            const pour = pourKey === f.k;
            const x = L.xs[i];
            const top = L.pipeY + 10;
            const bot = L.base - L.vh * f.h * lvl(f.k);
            return (
              <g key={f.k}>
                <rect x={x - 16} y={L.pipeY - 16} width={32} height={32} rx={8} fill={pour ? P.lav : P.white} stroke={P.lav} strokeWidth={3} />
                {pour ? <rect x={x - 7} y={top} width={14} height={Math.max(0, bot - top)} rx={7} fill={f.c} opacity={0.85} /> : null}
              </g>
            );
          })}
        </g>
        {/* vessels */}
        {FUNDS.map((f, i) => (
          <g key={f.k} opacity={appear(i)} transform={`translate(0,${(1 - appear(i)) * 60})`}>
            <Vessel f={f} idx={i} x={L.xs[i]} y={L.base} w={L.vw * f.w} h={L.vh * f.h} level={Math.max(0, lvl(f.k))} t={t} funded={win(t, FILL[f.k][1] - 0.1, FILL[f.k][1] + 0.3)} locked={f.k === "ess" ? locked : 0} scan={scan} amount={amount(f.k)} />
          </g>
        ))}
        {/* essentials sub-items */}
        {["Rent", "Utilities", "Insurance"].map((s, i) => {
          const a = win(t, 32.2 + i * 0.25, 32.5 + i * 0.25) * (1 - win(t, 36.6, 37.2));
          const x = L.xs[0] - L.vw * 0.59 - (v ? 0 : 24);
          return a > 0 ? (
            <g key={s} transform={`translate(${x},${L.base - L.vh + 40 + i * 44})`} opacity={a}>
              <rect x={v ? -4 : -150} y={-16} width={140} height={32} rx={16} fill={P.white} stroke={P.lavLight} strokeWidth={1.5} />
              <Glyph k="check" x={(v ? -4 : -150) + 20} y={0} s={0.7} c={P.lavDeep} w={3} />
              <text x={(v ? -4 : -150) + 36} y={5} fontFamily={F.ui} fontSize={14} fontWeight={650} fill={P.charcoal}>{s}</text>
            </g>
          ) : null;
        })}
        {/* scene 6: estimate + streams to repair */}
        {s6 ? (
          <g>
            {t > APPROVE + 0.5 && t < APPROVE + 2.1
              ? (["spend", "goals"] as FundKey[]).map((k) => {
                  const i = FUNDS.findIndex((f) => f.k === k);
                  const f = FUNDS[i];
                  const x0 = L.xs[i], y0 = L.base - L.vh * f.h * Math.max(0, lvl(k));
                  const p = (t - APPROVE - 0.5) / 1.6;
                  return Array.from({ length: 6 }).map((_, j) => {
                    const u = (p * 2 + j / 6) % 1;
                    const x = lerp(x0, estX, u), y = lerp(y0, estY + 40, u) - Math.sin(Math.PI * u) * 120;
                    return <circle key={`${k}${j}`} cx={x} cy={y} r={8} fill={f.c} opacity={Math.sin(Math.PI * u) * (1 - win(p, 0.85, 1))} />;
                  });
                })
              : null}
            <g opacity={estArrive}>
              <Estimate x={lerp(estX, estX, estArrive)} y={lerp(estY - 500, estY, estArrive)} s={v ? 1.25 : 1.15} t={t} funded={repairFunded} />
            </g>
            <ProposalPanel t={t} x={L.panel.x} y={L.panel.y - (v ? 0 : 20)} w={L.panel.w} />
          </g>
        ) : (
          <PriorityPanel t={t} x={L.panel.x} y={L.panel.y} w={L.panel.w} />
        )}
        {/* Alex with his phone */}
        <Person spec={ALEX} pose={stand(t, 9, { armN: [62, 74], armF: [20, 30], head: 16, mouth: t > APPROVE + 0.3 ? 0.9 : 0.5, brow: t > 39.5 && t < APPROVE ? -0.4 : 0.2, look: 0.3 })} x={L.alex.x} y={L.alex.y} s={L.alex.s} holdN={alexPhone} />
        <Glow x={L.alex.x + 70} y={L.alex.y - 210} r={90} c="lav" a={0.5} />
      </Layer>
      <g opacity={life(t, 29.4, 37.4, 0.5, 0.4)}><EyebrowText t={t} text="YOUR FUNDS" /></g>
      <g opacity={life(t, 39.6, 45.4, 0.5, 0.4)}><EyebrowText t={t} text="LIFE CHANGES. THE PLAN ADAPTS." /></g>
      {t > APPROVE + 1.9 ? (
        <g opacity={life(t, APPROVE + 1.9, 45.4, 0.4, 0.3)}>
          <PlanUpdated v={v} />
        </g>
      ) : null}
    </g>
  );
};

const PlanUpdated: React.FC<{ v: boolean }> = ({ v }) => {
  const { W, H } = useFmt();
  const w = 360;
  return (
    <g transform={`translate(${W / 2 - w / 2},${v ? H - 160 : H - 92})`}>
      <rect width={w} height={52} rx={26} fill={P.charcoal} />
      <Glyph k="check" x={30} y={26} s={0.9} c={P.lavLight} w={3} />
      <text x={52} y={33} fontFamily={F.ui} fontSize={18} fontWeight={650} fill={P.white}>Plan updated · approved by you</text>
    </g>
  );
};

// ---------------------------------------------------------------- garage vignette (37.0–39.8)
export const GarageScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const ax = lerp(v ? -520 : -760, v ? -250 : -360, ease((t - 37.0) / 0.95));
  const walking = t < 37.95;
  const worry = win(t, 38.2, 38.5) * (1 - win(t, 39.3, 39.6));
  const lift = ease((t - 38.9) / 0.9);
  const carX = v ? 0 : 140, mx = v ? 260 : 520;
  const R: Cam = { x: v ? 0 : 40, y: v ? -330 : -300, z: v ? 1.3 : 1.15 };
  const cam = camPath([{ t: 37, c: { ...R, x: R.x - 60 } }, { t: 38.8, c: R }, { t: 39.9, c: { x: carX + (v ? 40 : 120), y: R.y - (v ? 120 : 280), z: R.z * 1.3 } }], t);
  const puff = (i: number) => {
    const ph = (t - 37 - i * 0.25) / 1.3;
    return ph > 0 && ph < 1 ? ph : -1;
  };
  return (
    <g>
      <Layer cam={cam} r={R} d={1}>
        <rect x={-2000} y={-1800} width={4000} height={1800} fill="#E8E2EC" />
        <rect x={-2000} y={-260} width={4000} height={260} fill="#DDD5E3" />
        {/* roll-up door with daylight */}
        <rect x={-1060} y={-640} width={420} height={640} fill="#F6EBDD" />
        {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-1060} y={-640 + i * 24} width={420} height={20} fill={P.stoneDark} opacity={0.8} />)}
        <Glow x={-850} y={-120} r={400} c="warm" a={0.5} />
        {/* pegboard + tools */}
        <rect x={-260} y={-760} width={640} height={320} rx={10} fill="#D2C3B2" />
        {Array.from({ length: 12 }).map((_, i) => Array.from({ length: 5 }).map((__, j) => <circle key={`${i}${j}`} cx={-230 + i * 52} cy={-730 + j * 60} r={3} fill={P.woodDark} opacity={0.5} />))}
        <path d="M -200 -700 L -200 -560 M -214 -700 L -186 -700" stroke={P.slate} strokeWidth={10} strokeLinecap="round" />
        <path d="M -120 -690 L -60 -560" stroke={P.charcoal} strokeWidth={12} strokeLinecap="round" />
        <rect x={0} y={-700} width={120} height={20} rx={8} fill={P.warmDeep} />
        <path d={`M 200 -700 a 30 30 0 1 0 0.1 0`} stroke={P.slate} strokeWidth={8} fill="none" />
        {/* tyres */}
        {[0, 1, 2].map((i) => <ellipse key={i} cx={800} cy={-40 - i * 56} rx={90} ry={30} fill={P.charcoal} stroke={P.slate} strokeWidth={6} />)}
        <rect x={-2000} y={0} width={4000} height={800} fill="#C9C0CF" />
        <path d="M -2000 0 L 2000 0" stroke="#B4AABD" strokeWidth={6} />
        <Car x={carX} y={0} s={v ? 1.05 : 1.25} c="#9DB4C8" hood={1} />
        {[0, 1, 2, 3].map((i) => {
          const p = puff(i);
          return p > 0 ? <circle key={i} cx={carX + 150 * (v ? 1.05 : 1.25) + Math.sin(i) * 20} cy={-150 - p * 220} r={24 + p * 50} fill={P.white} opacity={0.6 * (1 - p)} /> : null;
        })}
        <Person spec={CROWD[8]} pose={stand(t, 5, { armN: [74, 50], armF: [40, 60], turn: 0.2, mouth: 0.3 })} x={mx} y={0} s={1} face={-1}
          holdN={<g><rect x={-30} y={-10} width={60} height={44} rx={6} fill={P.charcoal} /><rect x={-26} y={-6} width={52} height={36} rx={4} fill={P.white} /></g>} />
        <Person spec={ALEX} pose={walking ? walk(((ax + 800) / STRIDE) * 6.283, 1) : stand(t, 2, { armN: [lerp(10, 170, worry), lerp(14, 70, worry)], head: -6 * worry, brow: 1.2 * worry - 0.3, mouth: -0.6 * worry, eyes: 1 })} x={ax} y={0} s={1} face={1} />
        {/* the estimate lifts off the tablet */}
        {t > 38.9 ? (
          <g transform={`translate(${lerp(mx - 70, carX + 120, lift)},${lerp(-200, -560, lift)}) scale(${lerp(0.25, 0.8, lift)})`} opacity={win(t, 38.9, 39.1)}>
            <rect x={-150} y={-70} width={300} height={140} rx={20} fill={P.white} />
            <circle cx={-110} cy={-28} r={24} fill="#FBE9DD" />
            <Glyph k="car" x={-110} y={-28} s={1.1} c={P.warmDeep} />
            <text x={-76} y={-24} fontFamily={F.ui} fontSize={18} fontWeight={700} fill={P.charcoal}>Car repair estimate</text>
            <text x={-128} y={44} fontFamily={F.display} fontSize={30} fontWeight={650} fill={P.charcoal}>{usd(REPAIR)}</text>
          </g>
        ) : null}
      </Layer>
      {hash(1) > 2 ? null : null}
    </g>
  );
};
