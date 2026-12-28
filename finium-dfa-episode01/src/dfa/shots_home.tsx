/**
 * The apartment (environment E): match cut from the DFA desk to Alex's kitchen table, then the warm home.
 * Shots 10b (48.9–51) and 11 (51–56, continues under the end card).
 */
import React from "react";
import type { V3 } from "../three/engine/math";
import { Box, Fridge, glowMat, KitchenCounter, Laptop, Mug, Plant, std } from "../three/assets/props";
import { cyl } from "../three/engine/geometry";
import { Figure } from "../three/figure/Figure";
import { lerpRig, sit, stand } from "../three/figure/moves";
import { ALEX_DFA, ALEX_FACE, faceAt, HOME_PARTNER, mixFace } from "./cast";
import { EXPR } from "../three/figure/face";
import { billTex, PAL, Sheet } from "./identity";
import { Stack } from "./machinery";
import { cam, push, Shot, usePortrait } from "./camera";
import { L_HOME } from "./looks";
import { BEAT, win } from "./timeline";
import type { SP } from "./shots_office";

const TOP = 0.75;
const TABLE: V3 = [0, 0, 0];
const ALEX_AT: V3 = [-0.6, 0, 0.0];

const Kitchen: React.FC<{ t: number; laptop: number }> = ({ t, laptop }) => (
  <group>
    {/* floor: warm wood boards */}
    {Array.from({ length: 14 }, (_, i) => <Box key={i} s={[0.42, 0.03, 8]} p={[-2.94 + i * 0.42, -0.015, 0]} c={i % 3 === 0 ? "#9A7452" : i % 3 === 1 ? "#A47C58" : "#8E6A4A"} r={0.004} />)}
    {/* walls (no shadows: the key light is the pendant direction) */}
    <mesh position={[0, 1.5, -3.0]} receiveShadow>
      <boxGeometry args={[6.2, 3.0, 0.1]} />
      <meshStandardMaterial color="#E8DCC8" roughness={0.95} />
    </mesh>
    <mesh position={[-3.05, 1.5, 0]} receiveShadow>
      <boxGeometry args={[0.1, 3.0, 6.2]} />
      <meshStandardMaterial color="#E4D6C0" roughness={0.95} />
    </mesh>
    {/* ceiling */}
    <mesh position={[0, 3.05, 0]}>
      <boxGeometry args={[6.4, 0.1, 6.4]} />
      <meshStandardMaterial color="#E2D5BE" roughness={0.95} />
    </mesh>
    {/* night window with city lights */}
    <group position={[-1.3, 1.6, -2.94]}>
      <Box s={[1.5, 1.3, 0.06]} c="#5A4A3A" r={0.01} />
      <Box s={[1.38, 1.18, 0.02]} p={[0, 0, 0.03]} m={glowMat("#2A3550", 0.9)} shadow={false} />
      {Array.from({ length: 18 }, (_, i) => <Box key={i} s={[0.05, 0.04, 0.01]} p={[-0.6 + ((i * 0.37) % 1.2), -0.5 + ((i * 0.53) % 0.8), 0.045]} m={glowMat(i % 3 ? "#F2C982" : "#C9D6F0", 1.4)} shadow={false} />)}
      <Box s={[0.04, 1.2, 0.03]} p={[0, 0, 0.05]} c="#5A4A3A" />
    </group>
    {/* kitchen run along the back wall */}
    <KitchenCounter position={[1.4, 0, -2.6]} w={2.8} />
    <Fridge position={[-2.45, 0, -2.6]} />
    <group position={[1.9, 0.92, -2.55]}>
      <Box s={[0.6, 0.02, 0.5]} c="#2A2A2C" r={0.01} />
      <mesh geometry={cyl(0.13, 0.12, 0.05, 16)} material={std("#3A3A3C", 0.4, 0.6)} position={[0, 0.04, 0.05]} />
      <Box s={[0.26, 0.02, 0.03]} p={[0.22, 0.06, 0.05]} c="#2A2A2C" />
      {[0, 1, 2].map((k) => {
        const u = (t * 0.5 + k / 3) % 1;
        return (
          <mesh key={k} material={std("#FFFFFF", 1, 0, "#FFFFFF", 0.0)} position={[Math.sin(t * 1.5 + k) * 0.04, 0.12 + u * 0.5, 0.05]} scale={0.05 + u * 0.06}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.18 * Math.sin(Math.PI * u)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
    <Plant position={[-2.6, 0, 1.6]} s={1.1} />
    {/* pendant lamp over the table */}
    <group position={[0, 2.34, 0]}>
      <mesh geometry={cyl(0.004, 0.004, 1.0, 4)} material={std("#2A2A2A")} position={[0, 0.5, 0]} />
      <mesh geometry={cyl(0.08, 0.3, 0.26, 18)} material={std("#C9A46A", 0.4, 0.3)} />
      <Box s={[0.4, 0.02, 0.4]} p={[0, -0.12, 0]} m={glowMat("#FFD9A0", 2.4)} shadow={false} />
    </group>
    {/* table + chairs */}
    <Box s={[1.4, 0.05, 0.9]} p={[TABLE[0], TOP - 0.025, TABLE[2]]} c="#A07A56" r={0.012} />
    {[[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]].map(([x, z], i) => <Box key={i} s={[0.06, TOP - 0.05, 0.06]} p={[x, (TOP - 0.05) / 2, z]} c="#7A5A3E" r={0.01} />)}
    <group position={[-0.7, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <Box s={[0.46, 0.05, 0.44]} p={[0, 0.46, 0]} c="#7A5A3E" r={0.01} />
      <Box s={[0.46, 0.5, 0.05]} p={[0, 0.74, 0.21]} c="#7A5A3E" r={0.01} />
      {[[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].map(([x, z], i) => <Box key={i} s={[0.04, 0.45, 0.04]} p={[x, 0.22, z]} c="#6A4A32" r={0.008} />)}
    </group>
    {/* the household paperwork, laid out like the desk at the department */}
    <Sheet tex={billTex("ELECTRICITY", "$86.40", 1)} tkey="bill-e" w={0.17} h={0.226} position={[0.06, TOP + 0.002, 0.08]} rotation={[0, Math.PI + 0.06, 0]} />
    <Sheet tex={billTex("RENT", "$950.00", 2)} tkey="bill-r" w={0.17} h={0.226} position={[-0.17, TOP + 0.004, 0.02]} rotation={[0, Math.PI - 0.18, 0]} />
    <Sheet tex={billTex("INSURANCE", "$112.00", 3)} tkey="bill-i" w={0.17} h={0.226} position={[0.3, TOP + 0.003, -0.05]} rotation={[0, Math.PI + 0.22, 0]} />
    <Stack n={9} position={[0.5, TOP, -0.25]} />
    <Laptop position={[-0.28, TOP, 0.0]} rotationY={-Math.PI / 2} open={laptop} screen="#DCE4FF" brightness={1.1} />
    <Mug t={t} position={[-0.42, TOP, 0.3]} steam={0.6} color="#E8D8C0" />
    <mesh geometry={cyl(0.005, 0.005, 0.14, 6)} material={std(PAL.blueGray, 0.4)} position={[0.22, TOP + 0.006, 0.2]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);

const laptopOpen = (t: number) => 1 - win(t, BEAT.laptopClose, BEAT.laptopClose + 0.4);
const alexHomePose = (t: number) => {
  const typing = { ...sit(t), pitch: 0.16, headPitch: 0.15, shL: -0.6 + 0.03 * Math.sin(t * 13), shR: -0.6 + 0.03 * Math.sin(t * 11 + 1), elL: -0.95, elR: -0.95, inL: 0.2, inR: 0.2 };
  const close = { ...sit(t), pitch: 0.2, shL: -1.0, shR: -1.0, elL: -0.55, elR: -0.55, inL: 0.25, inR: 0.25, headPitch: 0.2 };
  const after = { ...sit(t), pitch: -0.02, shL: -0.4, shR: -0.4, elL: -1.0, elR: -1.0, inL: 0.3, inR: 0.3, headPitch: -0.12, headYaw: 0.75 };
  if (t < BEAT.laptopClose - 0.25) return typing;
  if (t < BEAT.laptopClose + 0.45) return lerpRig(typing, close, win(t, BEAT.laptopClose - 0.25, BEAT.laptopClose + 0.1));
  return lerpRig(close, after, win(t, BEAT.laptopClose + 0.45, BEAT.laptopClose + 1.3));
};
const Alex: React.FC<{ t: number }> = ({ t }) => {
  const f = t < BEAT.laptopClose + 0.6 ? mixFace(ALEX_FACE.flat, EXPR.tired, 0.4) : mixFace(ALEX_FACE.dawning, ALEX_FACE.soft, win(t, 52.6, 54.0));
  return <Figure spec={ALEX_DFA} pose={alexHomePose(t)} face={faceAt(f, t, 7, t > BEAT.laptopClose + 0.9 ? [0.6, 0.15] : [0, -0.6])} position={ALEX_AT} heading={Math.PI / 2} t={t + 2} />;
};
const Partner: React.FC<{ t: number }> = ({ t }) => {
  const stir = { ...stand(t), shR: -0.75 + 0.08 * Math.sin(t * 4), elR: -1.0, inR: 0.25 + 0.12 * Math.cos(t * 4), headPitch: 0.25, shL: -0.4, elL: -0.9 };
  const look = win(t, 53.0, 53.8);
  return <Figure spec={HOME_PARTNER} pose={{ ...stir, headYaw: -1.1 * look, twist: -0.25 * look, headPitch: 0.25 - 0.25 * look }} face={faceAt(mixFace(EXPR.neutral, EXPR.smile, look * 0.8), t, 11)} position={[1.35, 0, -2.0]} heading={Math.PI} t={t} />;
};

// =============================================================== 10b: match cut, the kitchen table from above
export const S10b: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const c = cam(
    p,
    [
      { t: 48.9, pos: [0.0, 2.15, 0.02], look: [0.0, TOP, 0.0], fov: 40 },
      { t: 49.7, pos: [0.0, 2.1, 0.06], look: [0.0, TOP, 0.0], fov: 40 },
      { t: 51.0, pos: [1.5, 1.5, 2.2], look: [-0.25, 0.95, -0.4], fov: 42 },
    ],
    [
      { t: 48.9, pos: [0.0, 2.15, 0.02], look: [0.0, TOP, 0.0], fov: 52 },
      { t: 49.7, pos: [0.0, 2.1, 0.06], look: [0.0, TOP, 0.0], fov: 52 },
      { t: 51.0, pos: [0.25, 1.5, 3.3], look: [0.25, 0.95, -1.0], fov: 60 },
    ],
    t,
    false,
  );
  return (
    <Shot cam={c} look={L_HOME} focus={[0, 0.9, 0.1]} quality={quality} extent={4} focusRange={2.5} bokeh={1.2}>
      <Kitchen t={t} laptop={laptopOpen(t)} />
      <Alex t={t} />
      <Partner t={t} />
    </Shot>
  );
};

// =============================================================== 11: home
export const S11: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const c = cam(
    p,
    push(51, 56.6, { pos: [1.5, 1.5, 2.2], look: [-0.25, 0.95, -0.4], fov: 42 }, { pos: [1.7, 1.45, 2.7], look: [0.3, 1.05, -1.1], fov: 46 }),
    push(51, 56.6, { pos: [0.25, 1.5, 3.3], look: [0.25, 0.95, -1.0], fov: 60 }, { pos: [0.3, 1.45, 3.05], look: [0.3, 0.95, -1.0], fov: 59 }),
    t,
  );
  return (
    <Shot cam={c} look={L_HOME} focus={[0.4, 1.0, -0.6]} quality={quality} extent={4} focusRange={3} bokeh={1.2}>
      <Kitchen t={t} laptop={laptopOpen(t)} />
      <Alex t={t} />
      <Partner t={t} />
    </Shot>
  );
};
