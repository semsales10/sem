import React from "react";
import { AbsoluteFill } from "remotion";
import { InkDefs, Paper, Grain } from "./ink";
import { ALEX, CLERKS, MARTIN, Figure, footShadow } from "./figures";

export const Ep01Lineup: React.FC = () => {
  const W = 1920, H = 1080, s = 4.4, gy = 980;
  const cast = [
    { spec: ALEX, pose: { armL: { sh: 8, el: 6, hand: "hold" as const }, armR: { sh: 10, el: 12 }, mouth: "rest" as const, turn: 0.25, brow: 0.3 } },
    { spec: MARTIN, pose: { armL: { sh: 12, el: 95, hand: "hold" as const }, armR: { sh: 6, el: 8 }, mouth: "flat" as const, turn: -0.2, eyes: [0.6, 0] as [number, number] } },
    ...CLERKS.map((spec, i) => ({ spec, pose: { armL: { sh: 8 + i * 3, el: 10 + i * 20 }, armR: { sh: 7, el: 6 + i * 8 }, mouth: (["smile", "closed", "flat", "E", "sigh"] as const)[i], turn: [0.3, -0.3, 0.1, -0.15, 0.2][i] } })),
  ];
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <InkDefs /><Paper W={W} H={H} />
        {cast.map((c, i) => { const x = 160 + i * 228; return <g key={i}>{footShadow(x, gy, s, 20)}<Figure spec={c.spec} pose={c.pose} x={x} y={gy} s={s} seed={i + 1} /></g>; })}
        <Grain W={W} H={H} />
      </svg>
    </AbsoluteFill>
  );
};
