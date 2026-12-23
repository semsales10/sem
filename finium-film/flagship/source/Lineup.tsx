import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ALEX, CROWD, MIA, Person, SAM, SEAT, run, sit, stand, walk, type Spec } from "./rig";
import { P } from "./theme";

export const FlagshipLineup: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cast: Spec[] = [ALEX, SAM, MIA, ...CROWD];
  return (
    <AbsoluteFill style={{ background: P.porcelain }}>
      <svg width={1920} height={1080}>
        {cast.map((c, i) => (
          <Person key={i} spec={c} pose={stand(t, i, { mouth: 0.6 })} x={110 + i * 140} y={430} s={0.9} />
        ))}
        <Person spec={ALEX} pose={walk(0.6)} x={140} y={900} s={1.2} />
        <Person spec={ALEX} pose={walk(2.2)} x={420} y={900} s={1.2} />
        <Person spec={SAM} pose={walk(4)} x={700} y={900} s={1.2} face={-1} />
        <Person spec={MIA} pose={run(1)} x={900} y={900} s={1.2} />
        <rect x={1100} y={900 - SEAT * 1.2} width={90} height={14} fill={P.wood} />
        <Person spec={ALEX} pose={sit({ armN: [70, 30], brow: -1, mouth: -0.6 })} x={1150} y={900} s={1.2} seat={SEAT} />
        <Person spec={ALEX} pose={sit({ armN: [150, 60], lean: 14, head: 20, eyes: 0.3, brow: -1, mouth: -0.4 })} x={1450} y={900} s={1.2} seat={SEAT} />
        <Person spec={SAM} pose={stand(0, 1, { armN: [60, 50], turn: 1, mouth: 1 })} x={1750} y={900} s={1.2} />
        <line x1={0} x2={1920} y1={900} y2={900} stroke={P.slate} />
      </svg>
    </AbsoluteFill>
  );
};
