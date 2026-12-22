import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { Quality } from "../engine/Stage";
import type { Cam } from "../engine/project";
import { Shot3D } from "../alex/Shot";
import { font } from "../../film/tokens";
import { World } from "./world";
import { LIVING } from "./look";

export const ENV_VIEWS: Record<string, { cam: Cam; label: string }> = {
  overview: { cam: { pos: [40, 36, 66], look: [-4, 0, 2], fov: 32 }, label: "Overview" },
  residential: { cam: { pos: [-14, 9, -10], look: [-24, 2.5, 14], fov: 42 }, label: "Residential" },
  commercial: { cam: { pos: [-14, 6, 8], look: [-20, 2.4, -10], fov: 44 }, label: "Commercial" },
  workplace: { cam: { pos: [16, 9, 4], look: [28, 5, -20], fov: 46 }, label: "Workplace + plaza" },
  park: { cam: { pos: [6, 12, 2], look: [24, 0, 26], fov: 46 }, label: "Park" },
  home: { cam: { pos: [3.0, 2.4, 12.8], look: [-5.6, 1.4, 12.4], fov: 38 }, label: "Home window" },
};
export const LivingGates: React.FC<{ quality: Quality; view: string }> = ({ quality, view }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const v = ENV_VIEWS[view] ?? ENV_VIEWS.overview;
  return (
    <Shot3D cam={v.cam} look={LIVING} focus={v.cam.look} quality={quality} bokeh={0.2} focusRange={60} shadowExtent={view === "overview" ? 60 : 30}
      overlay={<AbsoluteFill style={{ padding: 36 }}><div style={{ fontFamily: font.ui, fontWeight: 700, fontSize: 34, color: "#2B2522", background: "rgba(255,255,255,0.7)", padding: "6px 16px", borderRadius: 10, alignSelf: "flex-start" }}>{v.label}</div></AbsoluteFill>}>
      <World t={t} />
    </Shot3D>
  );
};

import { Figure } from "../figure/Figure";
import { CHILD_SCALE } from "../figure/cast";
import { blink, EXPR } from "../figure/face";
import { stand } from "../figure/moves";
import { CAST, CHILDREN } from "./cast";
import { STUDIO } from "../things/gates";
/** Gate 2: the cast in one of three views. */
export const LivingCast: React.FC<{ quality: Quality; view: "front" | "three" | "side" }> = ({ quality, view }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const h = view === "front" ? 0 : view === "three" ? 0.7 : Math.PI / 2;
  const n = CAST.length;
  return (
    <Shot3D cam={{ pos: [0, 1.9, 17], look: [0, 1.0, 0], fov: 32 }} look={STUDIO} focus={[0, 1, 0]} quality={quality} fog={false} bokeh={0.3} focusRange={14} shadowExtent={11}
      overlay={<AbsoluteFill style={{ padding: 36 }}><div style={{ fontFamily: font.ui, fontWeight: 700, fontSize: 30, color: "#2B2522", background: "rgba(255,255,255,0.75)", padding: "6px 16px", borderRadius: 10, alignSelf: "flex-start" }}>{`Cast (${n}) — ${view === "three" ? "three-quarter" : view}`}</div></AbsoluteFill>}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial color="#D9D0C0" roughness={0.95} />
      </mesh>
      {CAST.map((s, i) => (
        <Figure key={s.name} spec={s} pose={stand(t + i)} face={{ ...(i % 2 ? EXPR.smile : EXPR.neutral), lid: (i % 2 ? EXPR.smile : EXPR.neutral).lid + blink(t, i) }} position={[(i - (n - 1) / 2) * 0.98, 0, (i % 2) * -0.6]} heading={h} scale={CHILDREN.has(s) ? CHILD_SCALE : 1} t={t + i} />
      ))}
    </Shot3D>
  );
};
