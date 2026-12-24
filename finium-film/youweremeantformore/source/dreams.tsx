import React from "react";
import { P, F, shade } from "../flagship/theme";
import { clamp01, ease, out } from "../flagship/timeline";

/** The five childhood drawings. k = pencil reveal (0..1), alive = colour + motion (0..1). Local coords ±170. */
export const DREAMS = ["Mountains", "Build", "Art", "Travel", "Help"] as const;
const pencil = "#3A3348";
const Line: React.FC<{ d: string; k: number; w?: number; c?: string }> = ({ d, k, w = 4, c = pencil }) => (
  <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(k)} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
const Fig: React.FC<{ x: number; y: number; s?: number; c: string; arm?: number; k: number; a: number }> = ({ x, y, s = 1, c, arm = 30, k, a }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle cx={0} cy={-58} r={11} fill={c} opacity={a} />
    <path d="M -9 -44 L 9 -44 L 7 -14 L -7 -14 Z" fill={c} opacity={a} />
    <Line k={k} w={3} d={`M 0 -69 a 11 11 0 1 0 0.1 0 M 0 -46 L 0 -14 M 0 -14 L -8 0 M 0 -14 L 8 0 M 0 -40 L ${-20 * Math.cos((arm * Math.PI) / 180)} ${-40 - 20 * Math.sin((arm * Math.PI) / 180)} M 0 -40 L 16 -26`} />
  </g>
);

export const Dream: React.FC<{ i: number; k: number; alive: number; t: number; clip?: string }> = ({ i, k, alive, t }) => {
  const a = alive;
  switch (i) {
    case 0: {
      const climb = ease(clamp01(a * 1.3 - 0.1));
      const cx = -70 + 100 * climb, cy = 70 - 150 * climb;
      return (
        <g>
          <circle cx={70} cy={-60} r={46} fill="#F7D9A8" opacity={a} transform={`translate(0,${(1 - a) * 40})`} />
          <path d="M -170 120 L -60 -50 L -10 20 L 50 -100 L 170 120 Z" fill="#9C8BC9" opacity={a} />
          <path d="M -170 120 L -90 10 L -30 80 L 40 20 L 170 120 Z" fill="#7E9C7A" opacity={a} />
          <path d="M 50 -100 L 28 -66 L 44 -72 L 56 -60 L 72 -66 Z" fill={P.white} opacity={a} />
          <Line k={k} d="M -170 120 L -60 -50 L -10 20 L 50 -100 L 170 120" />
          <Line k={k * 1.2 - 0.2} w={3} d="M -70 70 Q -20 40 0 0 T 50 -96" />
          <Line k={k * 1.4 - 0.4} w={3} d="M 50 -100 L 50 -150 L 84 -138 L 50 -126" />
          <path d={`M 50 -150 Q ${66 + Math.sin(t * 6) * 4} -146 84 -138 L 50 -126 Z`} fill={P.lav} opacity={a} />
          <Fig x={cx} y={cy} s={0.6} c={P.warmDeep} k={k * 1.5 - 0.5} a={a} arm={60 + 20 * Math.sin(t * 5)} />
        </g>
      );
    }
    case 1: {
      const h = 60 + 150 * ease(a);
      const sw = Math.sin(t * 1.4) * 10;
      return (
        <g>
          <rect x={-60} y={120 - h} width={120} height={h} fill="#C9BCEB" opacity={a} />
          {Array.from({ length: Math.floor(h / 30) }).map((_, j) => [0, 1, 2].map((c) => <rect key={`${j}${c}`} x={-44 + c * 34} y={110 - j * 30 - 16} width={20} height={14} fill={(j + c) % 3 ? "#F7D9A8" : P.white} opacity={a} />))}
          <Line k={k} d="M -60 120 L -60 -90 L 60 -90 L 60 120 M -170 120 L 170 120" />
          <Line k={k * 1.3 - 0.3} w={3} d="M 110 120 L 110 -150 M 110 -150 L -60 -150" />
          <g transform={`rotate(${sw * a} 110 -150)`}>
            <path d="M 110 -150 L -40 -150" stroke="#E39A5B" strokeWidth={8} opacity={a} />
            <path d={`M -20 -150 L -20 ${-110 + 10 * Math.sin(t * 3)}`} stroke={pencil} strokeWidth={2} opacity={a} />
            <rect x={-34} y={-112 + 10 * Math.sin(t * 3)} width={28} height={16} fill="#7E9C7A" opacity={a} />
          </g>
          <path d="M 110 120 L 110 -150" stroke="#E39A5B" strokeWidth={8} opacity={a} />
          <Fig x={-120} y={120} s={0.7} c="#6F7FA6" k={k * 1.5 - 0.5} a={a} arm={110} />
        </g>
      );
    }
    case 2: {
      const strokes = ["#9179CB", "#F3C892", "#7E9C7A", "#E98CA0", "#6F7FA6"];
      return (
        <g>
          <rect x={-90} y={-120} width={180} height={140} fill={P.white} opacity={0.6 + 0.4 * a} />
          {strokes.map((c, j) => (
            <path key={j} d={`M ${-80} ${-100 + j * 26} Q 0 ${-120 + j * 26 + 20 * Math.sin(j)} 80 ${-96 + j * 26}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(a * 1.6 - j * 0.15)} stroke={c} strokeWidth={20} strokeLinecap="round" fill="none" opacity={0.9} />
          ))}
          <Line k={k} d="M -90 -120 L 90 -120 L 90 20 L -90 20 Z M -60 20 L -100 130 M 60 20 L 100 130 M 0 20 L 0 130" />
          <Fig x={130} y={130} s={0.75} c="#E98CA0" k={k * 1.5 - 0.5} a={a} arm={150 + 20 * Math.sin(t * 7)} />
        </g>
      );
    }
    case 3: {
      const u = (t * 0.35) % 1;
      const px = -150 + 300 * u, py = 40 - Math.sin(Math.PI * u) * 140;
      return (
        <g>
          {[0, 1, 2].map((j) => <ellipse key={j} cx={((j * 120 + t * 20) % 380) - 190} cy={60 + j * 30} rx={50} ry={16} fill={P.white} opacity={0.8 * a} />)}
          <path d="M -170 120 Q -60 80 0 110 T 170 100 L 170 170 L -170 170 Z" fill="#9FB7CC" opacity={a} />
          <Line k={k} d="M -150 40 Q 0 -240 150 40" w={3} c={shade(pencil, 1.6)} />
          <path d={`M -150 40 Q 0 -240 ${px} ${py}`} stroke={P.lav} strokeWidth={4} strokeDasharray="8 10" fill="none" opacity={a} />
          <g transform={`translate(${a > 0 ? px : -20},${a > 0 ? py : -60}) rotate(${a > 0 ? -50 + 100 * u : 0})`}>
            <path d="M -30 0 L 30 0 M 0 0 L -12 -26 M 0 0 L -12 26 M -28 0 L -36 -10" stroke={pencil} strokeWidth={5} strokeLinecap="round" opacity={clamp01(k * 2 - 1)} />
            <path d="M -30 -5 L 30 -3 Q 36 0 30 3 L -30 5 Z M 0 -2 L -14 -28 L -6 -28 L 10 -2 Z M 0 2 L -14 28 L -6 28 L 10 2 Z" fill="#6F58AE" opacity={a} />
          </g>
          <Line k={k * 1.3 - 0.3} w={3} d="M -150 120 L -150 70 L -130 50 L -110 70 L -110 120 M 120 120 L 120 60 L 150 60 L 150 120" />
        </g>
      );
    }
    default: {
      const up = ease(clamp01(a * 1.2));
      return (
        <g>
          <circle cx={0} cy={-40} r={70 + 10 * Math.sin(t * 2)} fill="#F7D9A8" opacity={0.6 * a} />
          <path d="M -170 120 L -20 120 L -20 60 L 170 60 L 170 120" fill="#C9BCEB" opacity={a} />
          <Line k={k} d="M -170 120 L -20 120 L -20 60 L 170 60" />
          <Fig x={30} y={60} s={0.9} c="#7E9C7A" k={k * 1.4 - 0.4} a={a} arm={-30} />
          <Fig x={-60} y={120 - 40 * up} s={0.75} c="#E39A5B" k={k * 1.6 - 0.6} a={a} arm={20 + 20 * up} />
        </g>
      );
    }
  }
};

/** A drawing on paper (pencil only) — used on the desk. */
export const Sheet: React.FC<{ i: number; k: number; t: number; s?: number }> = ({ i, k, t, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-190} y={-180} width={380} height={330} rx={6} fill="#FBF8F2" />
    <g transform="scale(0.95)"><Dream i={i} k={k} alive={0} t={t} /></g>
  </g>
);
/** The dream bubble in the sky: a framed, glowing living window. */
export const Bubble: React.FC<{ i: number; x: number; y: number; s: number; k: number; alive: number; t: number; a: number }> = ({ i, x, y, s, k, alive, t, a }) => {
  const id = `bub${i}`;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={a}>
      <defs><clipPath id={id}><circle r={176} /></clipPath></defs>
      <circle r={200} fill="url(#gl-warm)" opacity={0.6 * alive} />
      <circle r={176} fill={alive > 0 ? "#FBF6EE" : "#FBF8F2"} />
      <circle r={176} fill="#F3E6F6" opacity={0.6 * alive} />
      <g clipPath={`url(#${id})`}><Dream i={i} k={k} alive={alive} t={t} /></g>
      <circle r={176} fill="none" stroke="#F7E6C4" strokeWidth={5} opacity={0.8} />
      <text y={214} textAnchor="middle" fontFamily={F.ui} fontSize={22} fontWeight={600} letterSpacing={4} fill="#F7E6C4" opacity={alive * 0}>{DREAMS[i]}</text>
    </g>
  );
};
export { out };
