import React from "react";
import { ALEX, Person, stand } from "./rig";
import { Glow, Glyph, Layer, Status, camPath, useFmt, type Cam, type GlyphKind } from "./kit";
import { F, P, shade } from "./theme";
import { clamp01, ease, hash, life, out, win } from "./timeline";

/** Scene 4 — one connected financial life: an isometric miniature landscape (no dashboard). */

type V2 = [number, number];
export type NodeKey = "income" | "acct" | "bills" | "debt" | "save" | "goals";
export const NODES = (v: boolean): Record<NodeKey, V2> =>
  v
    ? { income: [-170, -980], acct: [140, -560], bills: [-250, -120], debt: [300, 40], save: [-160, 470], goals: [230, 880] }
    : { income: [-880, -60], acct: [-330, 40], bills: [230, -270], debt: [170, 330], save: [680, 200], goals: [930, -240] };
const LABEL: Record<NodeKey, string> = { income: "Income", acct: "Accounts", bills: "Expenses", debt: "Debt", save: "Savings", goals: "Goals" };
/** When each node lights (synced to narration: income · expenses · responsibilities · goals). */
export const LIGHT: Record<NodeKey, number> = { income: 23.4, acct: 24.0, bills: 24.8, debt: 25.7, save: 26.4, goals: 27.0 };
const FLOWS: [NodeKey, NodeKey][] = [["income", "acct"], ["acct", "bills"], ["acct", "debt"], ["acct", "save"], ["save", "goals"]];

// ---------------------------------------------------------------- iso drawing helpers
export const Slab: React.FC<{ x: number; y: number; w: number; h?: number; top?: string; lit?: number }> = ({ x, y, w, h = 26, top = P.white, lit = 0 }) => {
  const d = w * 0.5;
  return (
    <g>
      <ellipse cx={x} cy={y + d + h + 10} rx={w * 1.05} ry={d * 0.5} fill={P.charcoal} opacity={0.07} />
      <path d={`M ${x - w} ${y} L ${x} ${y + d} L ${x} ${y + d + h} L ${x - w} ${y + h} Z`} fill={shade(P.lavSoft, 0.94)} />
      <path d={`M ${x + w} ${y} L ${x} ${y + d} L ${x} ${y + d + h} L ${x + w} ${y + h} Z`} fill={shade(P.lavSoft, 0.84)} />
      <path d={`M ${x - w} ${y} L ${x} ${y - d} L ${x + w} ${y} L ${x} ${y + d} Z`} fill={top} />
      <path d={`M ${x - w} ${y} L ${x} ${y - d} L ${x + w} ${y} L ${x} ${y + d} Z`} fill="none" stroke={P.lav} strokeWidth={3} opacity={0.25 + 0.75 * lit} />
    </g>
  );
};
/** Iso box standing on (x,y): half-width w (diamond), height hgt. */
export const Box: React.FC<{ x: number; y: number; w: number; hgt: number; c: string; top?: string }> = ({ x, y, w, hgt, c, top }) => {
  const d = w * 0.5;
  return (
    <g>
      <path d={`M ${x - w} ${y} L ${x} ${y + d} L ${x} ${y + d - hgt} L ${x - w} ${y - hgt} Z`} fill={shade(c, 0.95)} />
      <path d={`M ${x + w} ${y} L ${x} ${y + d} L ${x} ${y + d - hgt} L ${x + w} ${y - hgt} Z`} fill={shade(c, 0.82)} />
      <path d={`M ${x - w} ${y - hgt} L ${x} ${y - d - hgt} L ${x + w} ${y - hgt} L ${x} ${y + d - hgt} Z`} fill={top ?? shade(c, 1.12)} />
    </g>
  );
};
const bez = (a: V2, b: V2, k: number, bend: number): V2 => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const nx = -(b[1] - a[1]), ny = b[0] - a[0];
  const c: V2 = [mx + nx * bend, my + ny * bend];
  const u = 1 - k;
  return [u * u * a[0] + 2 * u * k * c[0] + k * k * b[0], u * u * a[1] + 2 * u * k * c[1] + k * k * b[1]];
};
const bezPath = (a: V2, b: V2, bend: number, upto = 1) => {
  const pts: string[] = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const p = bez(a, b, (i / n) * upto, bend);
    pts.push(`${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
  }
  return pts.join(" ");
};

// ---------------------------------------------------------------- node objects
const NodeObject: React.FC<{ k: NodeKey; x: number; y: number; lit: number; t: number }> = ({ k, x, y, lit, t }) => {
  const g = (c: string) => shade(c, 0.85 + 0.15 * lit);
  switch (k) {
    case "income":
      return (
        <g>
          <Box x={x - 70} y={y} w={22} hgt={190} c={g(P.lavSoft)} />
          <Box x={x + 70} y={y} w={22} hgt={190} c={g(P.lavSoft)} />
          <path d={`M ${x - 96} ${y - 190} L ${x + 96} ${y - 190} L ${x + 96} ${y - 222} L ${x - 96} ${y - 222} Z`} fill={g(P.lav)} />
          <path d={`M ${x - 48} ${y - 4} L ${x + 48} ${y - 4} L ${x + 48} ${y - 176} L ${x - 48} ${y - 176} Z`} fill={P.lav} opacity={0.18 + 0.5 * lit} />
          <Glow x={x} y={y - 90} r={150} c="lav" a={0.6 * lit} />
        </g>
      );
    case "acct":
      return (
        <g>
          <Box x={x} y={y + 10} w={120} hgt={16} c={P.white} />
          {[-80, -27, 27, 80].map((dx, i) => <Box key={i} x={x + dx} y={y + 6 - Math.abs(dx) * 0.08} w={10} hgt={130} c={g(P.lavSoft)} />)}
          <Box x={x} y={y - 128} w={132} hgt={22} c={g(P.charcoal)} top={shade(P.charcoal, 1.5)} />
          <Box x={x + 4} y={y + 2} w={40} hgt={56} c={P.white} />
          <rect x={x - 30} y={y - 48} width={20} height={16} rx={3} fill={P.lav} opacity={0.6 + 0.4 * lit} />
          <Person spec={ALEX} pose={stand(t, 7, { mouth: 0.6, armN: [40, 30] })} x={x + 64} y={y + 34} s={0.3} />
        </g>
      );
    case "bills":
      return (
        <g>
          {[[-70, 10, 60, P.white], [20, -30, 80, P.lavSoft], [60, 40, 50, P.white]].map(([dx, dy, h, c], i) => (
            <g key={i}>
              <Box x={x + (dx as number)} y={y + (dy as number)} w={34} hgt={h as number} c={c as string} />
              <path d={`M ${x + (dx as number) - 38} ${y + (dy as number) - (h as number)} L ${x + (dx as number)} ${y + (dy as number) - (h as number) - 44} L ${x + (dx as number) + 38} ${y + (dy as number) - (h as number)} Z`} fill={g(P.lav)} />
              <rect x={x + (dx as number) - 10} y={y + (dy as number) - (h as number) * 0.55} width={10} height={14} fill={lit > 0.3 ? P.warm : P.lavLight} />
            </g>
          ))}
          <path d={`M ${x + 110} ${y - 10} L ${x + 110} ${y - 140} M ${x + 92} ${y - 120} L ${x + 128} ${y - 120}`} stroke={P.slate} strokeWidth={5} />
        </g>
      );
    case "debt": {
      const pay = clamp01((t - LIGHT.debt) / 3);
      return (
        <g>
          <g transform={`translate(${x},${y - 80}) skewY(-14)`}>
            <rect x={-80} y={-60} width={160} height={104} rx={14} fill={g(P.charcoal)} />
            <rect x={-80} y={-34} width={160} height={14} fill={shade(P.charcoal, 1.6)} />
            <rect x={-62} y={10} width={30} height={20} rx={4} fill={P.warm} opacity={0.8} />
          </g>
          <circle cx={x + 110} cy={y - 120} r={34} fill="none" stroke={P.lavSoft} strokeWidth={8} />
          <circle cx={x + 110} cy={y - 120} r={34} fill="none" stroke={P.lav} strokeWidth={8} strokeDasharray={`${213 * (0.25 + 0.3 * pay)} 400`} transform={`rotate(-90 ${x + 110} ${y - 120})`} />
        </g>
      );
    }
    case "save":
      return (
        <g>
          <ellipse cx={x} cy={y} rx={84} ry={42} fill={g(P.lavSoft)} />
          <rect x={x - 84} y={y - 130} width={168} height={130} fill={g(P.lavSoft)} />
          <rect x={x} y={y - 130} width={84} height={130} fill={shade(P.lavSoft, 0.88)} />
          <ellipse cx={x} cy={y - 130} rx={84} ry={42} fill={P.white} />
          <ellipse cx={x - 30} cy={y - 60} rx={30} ry={38} fill={P.white} stroke={P.lav} strokeWidth={4} />
          <g transform={`rotate(${t * 30} ${x - 30} ${y - 60})`}><path d={`M ${x - 46} ${y - 60} L ${x - 14} ${y - 60} M ${x - 30} ${y - 78} L ${x - 30} ${y - 42}`} stroke={P.lav} strokeWidth={4} /></g>
        </g>
      );
    case "goals": {
      const wave = Math.sin(t * 5) * 6;
      return (
        <g>
          {[0, 1, 2, 3].map((i) => <Box key={i} x={x - 60 + i * 30} y={y + 20 - i * 15} w={30} hgt={20 + i * 28} c={P.white} />)}
          <path d={`M ${x + 40} ${y - 100} L ${x + 40} ${y - 260}`} stroke={P.charcoal} strokeWidth={5} />
          <path d={`M ${x + 40} ${y - 258} Q ${x + 80} ${y - 250 + wave} ${x + 120} ${y - 240} L ${x + 40} ${y - 206} Z`} fill={g(P.lav)} />
        </g>
      );
    }
  }
};

export const Landscape: React.FC<{ t: number; v: boolean; dim?: number; lightAll?: boolean }> = ({ t, v, dim = 1, lightAll }) => {
  const N = NODES(v);
  const keys = Object.keys(N) as NodeKey[];
  return (
    <g opacity={dim}>
      {/* ground grid */}
      {Array.from({ length: 30 }).map((_, i) => {
        const o = -2400 + i * 160;
        return (
          <g key={i} opacity={0.5}>
            <path d={`M ${o} -1600 L ${o + 3200} 0 L ${o} 1600`} stroke={P.lavSoft} strokeWidth={2} fill="none" />
          </g>
        );
      })}
      {/* flows */}
      {FLOWS.map(([a, b], i) => {
        const on = lightAll ? 1 : win(t, LIGHT[b] - 0.6, LIGHT[b]);
        const pa = N[a], pb = N[b];
        const bend = 0.12 * (i % 2 ? 1 : -1);
        return (
          <g key={i}>
            <path d={bezPath(pa, pb, bend)} stroke={P.lavSoft} strokeWidth={22} fill="none" strokeLinecap="round" />
            {on > 0 ? <path d={bezPath(pa, pb, bend, on)} stroke={P.lav} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="14 12" strokeDashoffset={-t * 60} /> : null}
            {on > 0.99
              ? Array.from({ length: 4 }).map((_, j) => {
                  const k = ((t * 0.45 + j / 4 + i * 0.13) % 1);
                  const p = bez(pa, pb, k, bend);
                  return <circle key={j} cx={p[0]} cy={p[1]} r={9} fill={P.lav} opacity={Math.sin(Math.PI * k)} />;
                })
              : null}
          </g>
        );
      })}
      {/* platforms + objects, back to front */}
      {[...keys].sort((a, b) => N[a][1] - N[b][1]).map((k) => {
        const [x, y] = N[k];
        const lit = lightAll ? 1 : win(t, LIGHT[k] - 0.2, LIGHT[k] + 0.3);
        const pop = out((t - LIGHT[k]) / 0.5);
        return (
          <g key={k}>
            <Slab x={x} y={y + 30} w={170} lit={lit} />
            <NodeObject k={k} x={x} y={y + 20} lit={lit} t={t} />
            <g transform={`translate(${x},${y + 150})`} opacity={lightAll ? 1 : 0.35 + 0.65 * pop}>
              <rect x={-74} y={-22} width={148} height={44} rx={22} fill={lit > 0.5 ? P.charcoal : P.white} />
              <text x={0} y={7} textAnchor="middle" fontFamily={F.ui} fontSize={19} fontWeight={650} fill={lit > 0.5 ? P.white : P.slate}>{LABEL[k]}</text>
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** The paycheck the camera follows. */
const Paycheck: React.FC<{ x: number; y: number; rot: number; s: number; a: number }> = ({ x, y, rot, s, a }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={a}>
    <rect x={-128} y={-74} width={256} height={148} rx={14} fill={P.charcoal} opacity={0.12} transform="translate(6,10)" />
    <rect x={-128} y={-74} width={256} height={148} rx={14} fill={P.white} />
    <rect x={-128} y={-74} width={256} height={40} rx={14} fill={P.lav} />
    <rect x={-128} y={-50} width={256} height={16} fill={P.lav} />
    <Glyph k="doc" x={-102} y={-54} s={0.9} c={P.white} />
    <text x={-84} y={-47} fontFamily={F.ui} fontSize={17} fontWeight={700} fill={P.white}>Paycheck</text>
    <text x={-108} y={0} fontFamily={F.ui} fontSize={15} fontWeight={600} fill={P.slate}>Alex · monthly salary</text>
    <text x={-108} y={44} fontFamily={F.display} fontSize={32} fontWeight={650} fill={P.charcoal}>$4,200</text>
    <rect x={40} y={20} width={68} height={30} rx={15} fill={P.lavSoft} />
    <Glyph k="check" x={74} y={35} s={0.8} c={P.lavDeep} />
  </g>
);

export const ConnectScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const N = NODES(v);
  // paycheck path: from off-frame above-left into the income gate (lands 23.3)
  const k = ease((t - 21.2) / 2.1);
  const start: V2 = v ? [N.income[0] - 520, N.income[1] - 900] : [N.income[0] - 900, N.income[1] - 620];
  const px = start[0] + (N.income[0] - start[0]) * k + Math.sin(k * Math.PI) * 120;
  const py = start[1] + (N.income[1] - 110 - start[1]) * k;
  const absorbed = win(t, 23.2, 23.7);
  const R: Cam = v ? { x: 40, y: -40, z: 0.78 } : { x: 30, y: 30, z: 0.78 };
  const cam = camPath(
    v
      ? [
          { t: 21.0, c: { x: px, y: py, z: 1.6 } },
          { t: 22.4, c: { x: start[0] * 0.25 + N.income[0] * 0.75, y: N.income[1] - 260, z: 1.25 } },
          { t: 23.6, c: { x: N.income[0] + 60, y: N.income[1] + 40, z: 1.1 } },
          { t: 25.4, c: { x: 40, y: -360, z: 0.95 } },
          { t: 27.4, c: { x: 40, y: -40, z: 0.8 } },
          { t: 29.4, c: { x: 40, y: 40, z: 0.76 } },
        ]
      : [
          { t: 21.0, c: { x: start[0] + 200, y: start[1] + 160, z: 1.7 } },
          { t: 22.4, c: { x: N.income[0] - 220, y: N.income[1] - 260, z: 1.35 } },
          { t: 23.6, c: { x: N.income[0] + 120, y: N.income[1] - 40, z: 1.2 } },
          { t: 25.4, c: { x: -60, y: 0, z: 0.95 } },
          { t: 27.4, c: { x: 30, y: 20, z: 0.8 } },
          { t: 29.4, c: { x: 60, y: 30, z: 0.78 } },
        ],
    t,
  );
  const burst = (t - 23.25) / 0.8;
  return (
    <g>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill={P.porcelain} />
      <Layer cam={cam} r={R} d={0.4}>
        <Glow x={0} y={0} r={1500} c="lavsoft" a={0.5} />
        {Array.from({ length: 14 }).map((_, i) => (
          <circle key={i} cx={-1400 + hash(i) * 2800} cy={-1300 + hash(i + 9) * 2600} r={4 + hash(i + 3) * 6} fill={P.lavLight} opacity={0.5} />
        ))}
      </Layer>
      <Layer cam={cam} r={R} d={1}>
        <Landscape t={t} v={v} />
        {burst > 0 && burst < 1 ? <circle cx={N.income[0]} cy={N.income[1] - 90} r={40 + 220 * burst} fill="none" stroke={P.lav} strokeWidth={8 * (1 - burst)} opacity={1 - burst} /> : null}
        <Paycheck x={px} y={py - 40 * absorbed} rot={(1 - k) * -14} s={1 - 0.75 * absorbed} a={1 - absorbed} />
      </Layer>
      <Layer cam={cam} r={R} d={1.5}>
        {Array.from({ length: 6 }).map((_, i) => (
          <circle key={i} cx={-1200 + hash(i + 40) * 2400} cy={-900 + hash(i + 50) * 1800} r={18 + hash(i) * 20} fill={P.lavSoft} opacity={0.6} />
        ))}
      </Layer>
      {/* eyebrow */}
      <g opacity={life(t, 24.2, 29.2, 0.5, 0.5)}>
        <EyebrowText t={t} text="ONE CONNECTED FINANCIAL LIFE" />
      </g>
    </g>
  );
};

export const EyebrowText: React.FC<{ t: number; text: string; y?: number }> = ({ text, y }) => {
  const { W, H, v } = useFmt();
  return (
    <text x={W / 2} y={y ?? (v ? 170 : 86)} textAnchor="middle" fontFamily={F.ui} fontSize={v ? 26 : 22} fontWeight={700} letterSpacing={v ? 6 : 5} fill={P.slate}>
      {text}
      {H < 0 ? null : null}
    </text>
  );
};
export { Status };
export type { GlyphKind };
