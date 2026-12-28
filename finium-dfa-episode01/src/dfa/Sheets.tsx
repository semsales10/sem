/**
 * Pre-production sheets rendered from the real rigs: turnarounds, expression sheet, cast lineup,
 * document/prop sheet. Comp `DFASheets`, prop `sheet`.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Quality } from "../three/engine/Stage";
import { Shot3D } from "../three/alex/Shot";
import { STUDIO } from "../three/things/gates";
import { Figure } from "../three/figure/Figure";
import { stand } from "../three/figure/moves";
import type { Face } from "../three/figure/face";
import { ALEX_DFA, ALEX_FACE, EMPLOYEES, hunch, MARTIN, MARTIN_FACE, HOME_PARTNER } from "./cast";
import { appointmentTex, brochureCoverTex, compensationTex, DFAInstitutionalSeal, Panel, scheduleCoverTex, schedulePanelTex, stampInkTex } from "./identity";
import { M3_HEADINGS } from "./timeline";

const Floor: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <circleGeometry args={[40, 48]} />
    <meshStandardMaterial color="#CFC9BA" roughness={0.95} />
  </mesh>
);
const Tag: React.FC<{ text: string; sub?: string }> = ({ text, sub }) => (
  <AbsoluteFill style={{ padding: 44, justifyContent: "flex-start" }}>
    <div style={{ fontFamily: "Bitstream Charter, serif", fontSize: 40, fontWeight: 700, color: "#20272E", letterSpacing: 2 }}>{text}</div>
    {sub ? <div style={{ fontFamily: "Inter, sans-serif", fontSize: 24, color: "#455E70", marginTop: 6 }}>{sub}</div> : null}
  </AbsoluteFill>
);

export type SheetId = "turnMartin" | "turnAlex" | "exprMartin" | "exprAlex" | "lineup" | "props";
export const DFASheets: React.FC<{ sheet: SheetId; quality?: Quality }> = ({ sheet, quality = "preview" }) => {
  const t = 1.2;
  if (sheet === "turnMartin" || sheet === "turnAlex") {
    const spec = sheet === "turnMartin" ? MARTIN : ALEX_DFA;
    const face = sheet === "turnMartin" ? MARTIN_FACE.deadpan : ALEX_FACE.curious;
    const pose = sheet === "turnMartin" ? hunch(stand(t)) : stand(t);
    const views = [0, Math.PI / 4, Math.PI / 2, Math.PI, -Math.PI / 2];
    return (
      <AbsoluteFill>
        <Shot3D cam={{ pos: [0, 1.25, 9.5], look: [0, 1.0, 0], fov: 28 }} look={STUDIO} focus={[0, 1, 0]} quality={quality} fog={false} shadowExtent={6} overlay={<Tag text={spec.name.toUpperCase()} sub="Turnaround · front · ¾ · side · back · side" />}>
          <Floor />
          {views.map((h, i) => (
            <Figure key={i} spec={spec} pose={{ ...pose, headYaw: 0 }} face={face} position={[-3.2 + i * 1.6, 0, 0]} heading={h} t={t} />
          ))}
        </Shot3D>
      </AbsoluteFill>
    );
  }
  if (sheet === "exprMartin" || sheet === "exprAlex") {
    const martin = sheet === "exprMartin";
    const list: [string, Face][] = Object.entries(martin ? MARTIN_FACE : ALEX_FACE);
    const spec = martin ? MARTIN : ALEX_DFA;
    const eyeY = martin ? 1.93 : 1.7;
    const n = list.length;
    return (
      <AbsoluteFill>
        <Shot3D cam={{ pos: [0, eyeY + 0.05, n > 4 ? 5.9 : 4.6], look: [0, eyeY - 0.12, 0], fov: 22 }} look={STUDIO} focus={[0, eyeY, 0]} quality={quality} fog={false} shadowExtent={5} overlay={<Tag text={`${spec.name.toUpperCase()} · EXPRESSIONS`} sub={list.map((x) => x[0]).join(" · ")} />}>
          <Floor />
          {list.map(([name, f], i) => (
            <Figure key={name} spec={spec} pose={martin ? { ...hunch(stand(t)), headYaw: 0 } : { ...stand(t), headYaw: 0 }} face={f} position={[(i - (n - 1) / 2) * 0.78, 0, 0]} heading={0} t={t} />
          ))}
        </Shot3D>
      </AbsoluteFill>
    );
  }
  if (sheet === "lineup") {
    const all = [MARTIN, ALEX_DFA, HOME_PARTNER, ...EMPLOYEES];
    return (
      <AbsoluteFill>
        <Shot3D cam={{ pos: [0, 2.2, 17], look: [0, 1.0, 0], fov: 30 }} look={STUDIO} focus={[0, 1, 0]} quality={quality} fog={false} shadowExtent={10} overlay={<Tag text="DFA CAST" sub="Martin Whitmore · Alex · Sam · 12 employees (all original)" />}>
          <Floor />
          {all.map((s, i) => {
            const row = i < 8 ? 0 : 1;
            const k = row ? i - 8 : i;
            return <Figure key={s.name} spec={s} pose={s === MARTIN ? hunch(stand(t + i)) : stand(t + i)} face={s === MARTIN ? MARTIN_FACE.deadpan : { ...ALEX_FACE.curious, lookY: 0 }} position={[-6.3 + k * 1.8 + row * 0.9, 0, row ? -2.2 : 0]} heading={0.0} t={t + i} />;
          })}
        </Shot3D>
      </AbsoluteFill>
    );
  }
  // props / documents
  return (
    <AbsoluteFill>
      <Shot3D cam={{ pos: [0, 1.5, 6.4], look: [0, 1.3, 0], fov: 34 }} look={STUDIO} focus={[0, 1.3, 0]} quality={quality} fog={false} shadowExtent={5} overlay={<Tag text="DFA PAPERWORK" sub="Emblem · appointment · schedule A · compensation · benefits · stamp" />}>
        <Floor />
        <DFAInstitutionalSeal position={[-3.0, 1.9, -0.5]} r={0.55} metal />
        <DFAInstitutionalSeal position={[-3.0, 0.75, -0.5]} r={0.45} />
        <Panel tex={appointmentTex()} tkey="appointment" w={1.0} h={1.29} position={[-1.6, 1.4, 0]} />
        <Panel tex={stampInkTex()} tkey="ink" w={0.62} h={0.25} position={[-1.6, 1.25, 0.01]} rotation={[0, 0, 0.12]} transparent />
        <Panel tex={compensationTex()} tkey="comp" w={1.0} h={1.29} position={[-0.45, 1.4, 0]} />
        <Panel tex={scheduleCoverTex()} tkey="sched-cover" w={0.75} h={1.0} position={[0.55, 1.45, 0]} />
        {M3_HEADINGS.slice(0, 3).map((h, i) => (
          <Panel key={h} tex={schedulePanelTex(i, h)} tkey={`sched|${i}`} w={0.6} h={0.8} position={[1.35 + i * 0.65, 1.85, 0]} />
        ))}
        {M3_HEADINGS.slice(3).map((h, i) => (
          <Panel key={h} tex={schedulePanelTex(i + 3, h)} tkey={`sched|${i + 3}`} w={0.6} h={0.8} position={[1.35 + i * 0.65, 0.95, 0]} />
        ))}
        <Panel tex={brochureCoverTex()} tkey="broch-cover" w={0.5} h={0.88} position={[3.55, 1.4, 0]} />
      </Shot3D>
    </AbsoluteFill>
  );
};
