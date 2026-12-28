/**
 * DFADocumentProcessingRoom + shot 07: "How big is the team?" / "You are the team."
 * The staff put down their work and leave through the exits; lights go off bank by bank;
 * the conveyors keep running.
 */
import React from "react";
import type { V3 } from "../three/engine/math";
import { Box, glowMat, std } from "../three/assets/props";
import { cyl } from "../three/engine/geometry";
import { Figure } from "../three/figure/Figure";
import { EXPR } from "../three/figure/face";
import { stand } from "../three/figure/moves";
import { activity, ALEX_DFA, ALEX_FACE, EMPLOYEES, faceAt, hunch, MARTIN, MARTIN_FACE, walkPath, withLips, type Activity } from "./cast";
import { DFAInstitutionalSeal, PAL, Panel, signTex } from "./identity";
import { Conveyor, FilingCart, StampPress, Stack } from "./machinery";
import { cam, fixed, push, Shot, usePortrait } from "./camera";
import { L_CHAMBER } from "./looks";
import { BEAT, CUE, win } from "./timeline";
import type { SP } from "./shots_office";

const HX = 13;
const BACK = -12;
const FRONT = 4.5;
const H = 7.5;
const ROWS = [-3.2, -6.4, -9.6];
const EXITS: V3[] = [[-HX, 0, -1.6], [HX, 0, -1.6], [-HX, 0, -8.0], [HX, 0, -8.0], [-4.5, 0, BACK], [4.5, 0, BACK]];

/** Which light banks are lit (front, middle, back). After the last click only the bank over Alex stays. */
const banks = (t: number) => BEAT.lightsOff.map((a) => (t < a ? 1 : 0));

const Hall: React.FC<{ t: number }> = ({ t }) => {
  const lit = banks(t);
  return (
    <group>
      <Box s={[2 * HX + 1, 0.06, FRONT - BACK + 1]} p={[0, -0.03, (FRONT + BACK) / 2]} c="#7E7C74" r={0.004} />
      {Array.from({ length: 14 }, (_, i) => <Box key={i} s={[0.03, 0.004, FRONT - BACK]} p={[-HX + i * 2, 0.002, (FRONT + BACK) / 2]} c="#6E6C64" shadow={false} />)}
      <Box s={[2 * HX, H, 0.3]} p={[0, H / 2, BACK - 0.15]} c="#B7B2A4" r={0.004} />
      {[-1, 1].map((s) => <Box key={s} s={[0.3, H, FRONT - BACK]} p={[s * (HX + 0.15), H / 2, (FRONT + BACK) / 2]} c="#B2AD9F" r={0.004} />)}
      <Box s={[2 * HX, H, 0.3]} p={[0, H / 2, FRONT + 0.15]} c="#B2AD9F" r={0.004} />
      {/* columns + skylights */}
      {[-10.4, -5.3, 5.3, 10.4].map((x) =>
        [-1.2, -8].map((z) => <Box key={`${x}${z}`} s={[0.5, H, 0.5]} p={[x, H / 2, z]} c="#A9A496" r={0.02} />),
      )}
      <Box s={[2 * HX, 0.3, FRONT - BACK]} p={[0, H + 0.15, (FRONT + BACK) / 2]} c="#9C978A" r={0.004} />
      {[-7, 0, 7].map((x) => <Box key={x} s={[3.2, 0.04, 12]} p={[x, H + 0.0, -5]} m={glowMat("#E4EAE6", 0.9)} shadow={false} />)}
      {/* pendant light banks */}
      {ROWS.map((z, bi) =>
        [-9, -4.5, 0, 4.5, 9].map((x) => (
          <group key={`${x}${z}`} position={[x, 3.6, z]}>
            <mesh geometry={cyl(0.006, 0.006, H - 3.6, 4)} material={std("#2A2A2A")} position={[0, (H - 3.6) / 2, 0]} />
            <mesh geometry={cyl(0.12, 0.45, 0.3, 14)} material={std("#4A5250", 0.5, 0.3)} castShadow={false} />
            <Box s={[0.5, 0.02, 0.5]} p={[0, -0.16, 0]} m={glowMat(lit[2 - bi] ? "#FFF0CC" : "#2A2A28", lit[2 - bi] ? 2.2 : 0.3)} shadow={false} />
          </group>
        )),
      )}
      {/* the light over the entrance, which stays on */}
      <group position={[0, 5.4, 1.7]}>
        <mesh geometry={cyl(0.006, 0.006, H - 5.4, 4)} material={std("#2A2A2A")} position={[0, (H - 5.4) / 2, 0]} />
        <mesh geometry={cyl(0.12, 0.45, 0.3, 14)} material={std("#4A5250", 0.5, 0.3)} />
        <Box s={[0.5, 0.02, 0.5]} p={[0, -0.16, 0]} m={glowMat("#FFF0CC", 2.2)} shadow={false} />
      </group>
      {/* exits */}
      {EXITS.map((e, i) => {
        const side = e[2] === BACK ? 0 : Math.sign(e[0]);
        const rot = side === 0 ? 0 : side > 0 ? -Math.PI / 2 : Math.PI / 2;
        const inset: V3 = side === 0 ? [e[0], 0, BACK + 0.02] : [e[0] - side * 0.02, 0, e[2]];
        return (
          <group key={i} position={inset} rotation={[0, rot, 0]}>
            <Box s={[1.4, 2.3, 0.06]} p={[0, 1.15, 0]} c="#3A3A36" r={0.004} />
            <Box s={[0.7, 0.24, 0.06]} p={[0, 2.6, 0.03]} m={glowMat("#4FD08A", 1.8)} shadow={false} />
            <Panel tex={signTex("EXIT", { bg: "#2FA86A", fg: "#F4FFF6", w: 512, h: 180, size: 120, font: "sans" })} tkey="exit" w={0.66} h={0.22} position={[0, 2.6, 0.065]} emissive={1.4} />
          </group>
        );
      })}
      {/* conveyors + presses: they keep running */}
      {ROWS.map((z, r) => (
        <group key={z}>
          <Conveyor position={[0, 0, z]} L={22} feed={t * 0.55 + r * 2.3} n={26} />
          {[-6, 0, 6].map((x, k) => <StampPress key={x} position={[x, 0, z]} rotationY={Math.PI / 2} phase={((t + k * 0.31 + r * 0.17) * 0.9) % 1} />)}
          {/* the pile at the end of each belt grows once nobody collects it */}
          <Stack n={10 + Math.max(0, Math.floor((t - BEAT.exodus) * 30))} position={[11.4, 0, z]} w={0.4} d={0.5} mess={1} />
        </group>
      ))}
      {/* the entrance wall behind the pair */}
      <group position={[0, 0, FRONT - 0.02]} rotation={[0, Math.PI, 0]}>
        <Box s={[2.6, 3.0, 0.08]} p={[0, 1.5, 0]} c="#5A4634" r={0.006} />
        <Box s={[0.04, 3.0, 0.1]} p={[0, 1.5, 0]} c="#3A2E24" />
        <DFAInstitutionalSeal position={[0, 4.2, 0.05]} r={0.6} metal />
        <Panel tex={signTex("AUTHORIZED PERSONNEL ONLY", { bg: "#E9E3D3", fg: PAL.ink, w: 1536, h: 220, size: 90, font: "sans" })} tkey="authorized" w={2.4} h={0.34} position={[0, 3.3, 0.05]} />
      </group>
      <FilingCart position={[-10.6, 0, 0.6]} rotationY={0.3} />
      <FilingCart position={[10.2, 0, -11.0]} rotationY={-0.2} n={10} />
      <Panel tex={signTex("DOCUMENT PROCESSING · DIVISION 4", { bg: PAL.charcoal, fg: "#E8E3D8", w: 2048, h: 220, size: 110, font: "serif" })} tkey="proc-sign" w={9} h={0.96} position={[0, 5.6, BACK + 0.02]} />
    </group>
  );
};

/** Staff: station, activity, nearest exit. */
const STAFF: { p: V3; a: Activity; h: number; exit: number }[] = [
  { p: [-6, 0, -2.4], a: "stamp", h: Math.PI, exit: 0 },
  { p: [-0.8, 0, -2.4], a: "file", h: Math.PI, exit: 0 },
  { p: [5.2, 0, -2.4], a: "read", h: Math.PI, exit: 1 },
  { p: [9.6, 0, -4.0], a: "stamp", h: 0, exit: 1 },
  { p: [-9.4, 0, -5.6], a: "file", h: Math.PI, exit: 2 },
  { p: [-3.0, 0, -5.6], a: "write", h: Math.PI, exit: 4 },
  { p: [3.2, 0, -7.2], a: "stamp", h: 0, exit: 5 },
  { p: [8.0, 0, -7.2], a: "read", h: 0, exit: 3 },
  { p: [-6.8, 0, -8.8], a: "carry", h: Math.PI, exit: 2 },
  { p: [0.4, 0, -10.4], a: "file", h: 0, exit: 4 },
  { p: [6.4, 0, -10.4], a: "stamp", h: 0, exit: 5 },
  { p: [-10.6, 0, -2.4], a: "read", h: Math.PI / 2, exit: 0 },
];
const Staff: React.FC<{ t: number }> = ({ t }) => (
  <>
    {STAFF.map((s, i) => {
      const t0 = BEAT.exodus + (i % 5) * 0.09 + Math.floor(i / 5) * 0.05;
      const ex = EXITS[s.exit];
      const out: V3 = ex[2] === BACK ? [ex[0], 0, BACK - 1.5] : [ex[0] + Math.sign(ex[0]) * 1.5, 0, ex[2]];
      const via: V3 = ex[2] === BACK ? [ex[0], 0, s.p[2] + (s.p[2] > -11 ? 0 : 0)] : [s.p[0] + Math.sign(ex[0]) * 0.1, 0, ex[2]];
      if (t > BEAT.emptyCut) return null; // jump cut: they are gone
      const w = walkPath(EMPLOYEES[i % EMPLOYEES.length], [s.p, [s.p[0], 0, s.p[2] + 0.55], via, ex, out], 1.6, t, t0);
      const pose = t < t0 ? activity(s.a, t, i) : t < t0 + 0.25 ? stand(t) : w.pose;
      return <Figure key={i} spec={EMPLOYEES[i % EMPLOYEES.length]} pose={pose} face={faceAt({ ...EXPR.neutral, lid: 0.3 }, t, i)} position={t < t0 + 0.25 ? s.p : w.pos} heading={t < t0 + 0.25 ? s.h : w.heading} t={t + i} />;
    })}
  </>
);

const PAIR = { martin: [-0.55, 0, 1.6] as V3, alex: [0.55, 0, 1.75] as V3 };
const Pair: React.FC<{ t: number }> = ({ t }) => {
  const turn = win(t, CUE.m4 - 0.3, CUE.m4);
  return (
    <>
      <Figure spec={MARTIN} pose={hunch(stand(t))} face={withLips(faceAt(MARTIN_FACE.deadpan, t, 3, [0.4 * turn, -0.2], 0.6), "martin", t, 0.8)} position={PAIR.martin} heading={Math.PI + 0.55 * turn} t={t} />
      <Figure spec={ALEX_DFA} pose={{ ...stand(t), headYaw: -0.35 * turn }} face={withLips(faceAt(t > CUE.m4 + 0.6 ? ALEX_FACE.flat : ALEX_FACE.curious, t, 7), "alex", t)} position={PAIR.alex} heading={Math.PI - 0.15} t={t + 2} />
    </>
  );
};

// =============================================================== 07
export const S07: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  let c;
  if (t < 29.85) c = cam(p, push(28, 29.85, { pos: [3.0, 3.9, 4.2], look: [-0.6, 0.9, -5.5], fov: 54 }, { pos: [2.6, 3.75, 4.0], look: [-0.5, 0.9, -5.5], fov: 52 }), push(28, 29.85, { pos: [1.9, 3.6, 4.25], look: [-0.3, 0.9, -5.0], fov: 70 }, { pos: [1.7, 3.5, 4.1], look: [-0.3, 0.9, -5.0], fov: 68 }), t);
  else if (t < 31.1) c = cam(p, push(29.85, 31.1, { pos: [0.1, 1.55, -1.4], look: [0.0, 1.55, 1.7], fov: 36 }, { pos: [0.08, 1.55, -1.15], look: [0.0, 1.55, 1.7], fov: 35 }), push(29.85, 31.1, { pos: [0.05, 1.5, -1.6], look: [0.0, 1.45, 1.7], fov: 50 }, { pos: [0.05, 1.5, -1.35], look: [0.0, 1.45, 1.7], fov: 49 }), t);
  else c = cam(p, fixed([1.6, 4.9, 4.25], [0.0, 0.5, -4.6], 62), fixed([1.0, 4.6, 4.25], [0.0, 0.5, -4.2], 76), t);
  return (
    <Shot cam={c} look={L_CHAMBER} focus={t < 31.1 && t >= 29.85 ? [0, 1.6, 1.7] : [0, 1.2, -4]} quality={quality} extent={16} focusRange={t < 31.1 && t >= 29.85 ? 1.5 : 12} bokeh={1.2} sunScale={t > BEAT.lightsOff[2] ? 0.45 : t > BEAT.lightsOff[1] ? 0.6 : t > BEAT.lightsOff[0] ? 0.8 : 1}>
      <Hall t={t} />
      <Staff t={t} />
      <Pair t={t} />
    </Shot>
  );
};

/** The chamber set on its own (conveyors, presses, light banks, exits): reusable. */
export const DFADocumentProcessingRoom = Hall;
