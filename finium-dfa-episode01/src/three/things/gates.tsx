import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { Look, Quality } from "../engine/Stage";
import { DUSK } from "../engine/Stage";
import { Shot3D } from "../alex/Shot";
import { Figure } from "../figure/Figure";
import { ALEX, CHILD, CHILD_SCALE, SUPPORTING } from "../figure/cast";
import { blink, EXPR, type ExprName } from "../figure/face";
import { carryR, phaseFor, stand, walkR } from "../figure/moves";
import { Stack } from "../figure/Box";
import { font } from "../../film/tokens";

export const STUDIO: Look = {
  ...DUSK,
  skyTop: "#C9C3B8",
  skyMid: "#DDD6CA",
  horizon: "#EDE6DA",
  ground: "#CFC6B6",
  fog: "#E6DFD2",
  fogDensity: 0.01,
  sunColor: "#FFF1DE",
  sunIntensity: 3.4,
  sunDir: [-0.45, 0.7, 0.55],
  hemiSky: "#F1ECE2",
  hemiGround: "#9A8E7E",
  hemiIntensity: 1.0,
  envIntensity: 0.6,
  bloom: { intensity: 0.3, threshold: 0.95, smoothing: 0.2, radius: 0.5 },
  saturation: 0.05,
  contrast: 0.08,
};
const Floor: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <circleGeometry args={[40, 48]} />
    <meshStandardMaterial color="#D9D0C0" roughness={0.95} />
  </mesh>
);
const Tag: React.FC<{ text: string }> = ({ text }) => (
  <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "flex-start", padding: 40 }}>
    <div style={{ fontFamily: font.ui, fontSize: 34, fontWeight: 700, color: "#2B2522", background: "rgba(255,255,255,0.7)", padding: "8px 18px", borderRadius: 12 }}>{text}</div>
  </AbsoluteFill>
);

export type GateId = "lineup" | "turn" | "faces" | "walk";
export const ThingsGates: React.FC<{ quality: Quality; gate: GateId }> = ({ quality, gate }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (gate === "lineup") {
    const cast = [ALEX, ...SUPPORTING];
    return (
      <Shot3D cam={{ pos: [0, 1.5, 11.5], look: [0, 0.95, 0], fov: 30 }} look={STUDIO} focus={[0, 1, 0]} quality={quality} fog={false} bokeh={0.5} focusRange={10} shadowExtent={8} overlay={<Tag text="Cast lineup — Alex + 9 supporting designs" />}>
        <Floor />
        {cast.map((s, i) => (
          <Figure key={s.name} spec={s} pose={stand(t + i)} face={{ ...(i % 3 === 0 ? EXPR.smile : EXPR.neutral), lid: (i % 3 === 0 ? EXPR.smile : EXPR.neutral).lid + blink(t, i) }} position={[(i - (cast.length - 1) / 2) * 0.95, 0, i % 2 ? -0.5 : 0]} heading={-((i - 4.5) * 0.05)} scale={s === CHILD ? CHILD_SCALE : 1} t={t + i} />
        ))}
      </Shot3D>
    );
  }
  if (gate === "turn") {
    const views: [number, string][] = [[0, "front"], [0.75, "three-quarter"], [Math.PI / 2, "side"]];
    return (
      <Shot3D cam={{ pos: [0, 1.35, 5.4], look: [0, 1.05, 0], fov: 32 }} look={STUDIO} focus={[0, 1, 0]} quality={quality} fog={false} bokeh={0.4} focusRange={6} shadowExtent={5} overlay={<Tag text="Alex — front · three-quarter · side" />}>
        <Floor />
        {views.map(([h, n], i) => (
          <Figure key={n} spec={ALEX} pose={stand(1.2)} face={EXPR.neutral} position={[(i - 1) * 1.15, 0, 0]} heading={h} t={1.2} />
        ))}
      </Shot3D>
    );
  }
  if (gate === "faces") {
    const set: ExprName[][] = [
      ["neutral", "smile", "inconvenienced", "frustrated", "strained"],
      ["tired", "surprised", "curious", "relieved", "joy"],
    ];
    const row = set[Math.min(1, Math.floor(t))];
    return (
      <Shot3D cam={{ pos: [0, 1.62, 3.9], look: [0, 1.6, 0], fov: 30 }} look={STUDIO} focus={[0, 1.6, 0]} quality={quality} fog={false} bokeh={0.3} focusRange={4} shadowExtent={4}
        overlay={
          <AbsoluteFill style={{ justifyContent: "flex-end" }}>
            <div style={{ display: "flex", justifyContent: "space-around", padding: "0 120px 60px", fontFamily: font.ui, fontSize: 30, fontWeight: 650, color: "#2B2522" }}>
              {row.map((e) => <span key={e}>{e}</span>)}
            </div>
          </AbsoluteFill>
        }
      >
        <Floor />
        {row.map((e, i) => (
          <Figure key={e} spec={ALEX} pose={{ ...stand(0), headYaw: 0, headPitch: 0 }} face={EXPR[e]} position={[(i - 2) * 0.62, 0, 0]} heading={-(i - 2) * 0.12} />
        ))}
      </Shot3D>
    );
  }
  // walk + carry test (5 s): Alex walks with two boxes; the second lands at 2.0 s and he adjusts his grip.
  const speed = 1.2;
  const x = -3 + speed * t;
  const ph = phaseFor(speed * t, ALEX.build.legs);
  const appear2 = Math.min(1, Math.max(0, (t - 2.0) / 0.35));
  const load = 0.3 + 0.5 * appear2;
  const pose = carryR(ph, load, t);
  const cam = { pos: [x - 1.6 + 0.4 * t, 1.5, 3.6] as [number, number, number], look: [x + 0.4, 1.0, 0] as [number, number, number], fov: 34 };
  const face = { ...(t > 2.2 ? EXPR.inconvenienced : EXPR.neutral), lid: (t > 2.2 ? EXPR.inconvenienced : EXPR.neutral).lid + blink(t, 3), lookY: -0.2 };
  return (
    <Shot3D cam={cam} look={STUDIO} focus={[x, 1, 0]} quality={quality} fog={false} bokeh={1.0} focusRange={3} shadowExtent={6} overlay={<Tag text="Walk + carry test (5 s)" />}>
      <Floor />
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[-4 + i * 0.9, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.86, 1.4]} />
          <meshStandardMaterial color={i % 2 ? "#CBC1B0" : "#C3B9A8"} roughness={0.9} />
        </mesh>
      ))}
      <Figure spec={ALEX} pose={pose} face={face} position={[x, 0, 0]} heading={Math.PI / 2} t={t} chest={<Stack labels={["BILLS", "BUDGETING"]} appear={[1, appear2]} t={t} wobble={appear2} position={[0, -0.08, 0.2]} />} />
      <Figure spec={CHILD} pose={walkR(phaseFor(0.9 * t, CHILD.build.legs))} face={EXPR.smile} position={[2.6 - 0.9 * t, 0, -1.4]} heading={-Math.PI / 2} scale={CHILD_SCALE} t={t} />
    </Shot3D>
  );
};
