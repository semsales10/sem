/**
 * DFAAdministrationHall: a long corridor of glass-fronted departments. Shot 06 = the tour, four beats:
 * DFAAllocationCommittee, DFASubscriptionOffice, DFASavingsOffice, DFAEmergencyOffice.
 */
import React from "react";
import type { V3 } from "../three/engine/math";
import { Box, glassMat, glowMat } from "../three/assets/props";
import { Figure } from "../three/figure/Figure";
import { lerpRig, stand } from "../three/figure/moves";
import { activity, ALEX_DFA, ALEX_FACE, EMPLOYEES, faceAt, hunch, MARTIN, MARTIN_FACE, walkPath, withLips } from "./cast";
import { EXPR } from "../three/figure/face";
import { PAL, Panel, Sheet, paycheckTex, signTex, slipTex } from "./identity";
import { Beacon, FilingCabinet, RubberStamp, Slip, StampMark, Stack } from "./machinery";
import { cam, push, Shot, usePortrait } from "./camera";
import { L_HALL } from "./looks";
import { BEAT, clamp01, lerp, outBack, win } from "./timeline";
import type { SP } from "./shots_office";

const ROOM_W = 7;
const GLASS_Z = -0.4;
const BACK_Z = -5.2;
const H = 3.0;
export const roomX = (i: number) => i * ROOM_W;

const Hall: React.FC<{ signs: string[] }> = ({ signs }) => (
  <group>
    <Box s={[34, 0.04, 9]} p={[10.5, -0.02, -1.1]} c="#8E8A7E" r={0.004} />
    {Array.from({ length: 34 }, (_, i) => <Box key={i} s={[0.02, 0.003, 9]} p={[-6 + i, 0.002, -1.1]} c="#7E7A70" shadow={false} />)}
    {/* corridor runner */}
    <Box s={[34, 0.006, 1.4]} p={[10.5, 0.003, 1.6]} c={PAL.burgundy} r={0.002} />
    {/* corridor's far wall (behind camera side) and ceiling */}
    <Box s={[34, H, 0.12]} p={[10.5, H / 2, 3.4]} c="#D8D1C0" r={0.004} />
    <Box s={[34, 0.08, 9]} p={[10.5, H + 0.04, -1.1]} c="#CDC8BA" r={0.004} />
    {Array.from({ length: 11 }, (_, i) => (
      <group key={i} position={[-4 + i * 3.2, H - 0.03, 1.4]}>
        <Box s={[1.3, 0.05, 0.3]} c="#BDB8AA" shadow={false} />
        <Box s={[1.2, 0.02, 0.18]} p={[0, -0.03, 0]} m={glowMat("#EAF1E6", 1.35)} shadow={false} />
      </group>
    ))}
    {/* back wall of the rooms */}
    <Box s={[34, H, 0.12]} p={[10.5, H / 2, BACK_Z]} c="#D2CBB9" r={0.004} />
    {/* dividing walls + glass fronts */}
    {Array.from({ length: 5 }, (_, i) => {
      const xd = roomX(i) - ROOM_W / 2;
      return <Box key={i} s={[0.14, H, BACK_Z * -1 + GLASS_Z]} p={[xd, H / 2, (BACK_Z + GLASS_Z) / 2]} c="#CFC8B6" r={0.004} />;
    })}
    {signs.map((sgn, i) => {
      const x = roomX(i);
      return (
        <group key={sgn} position={[x, 0, GLASS_Z]}>
          <Box s={[ROOM_W - 0.14, 1.0, 0.1]} p={[0, 0.5, 0]} c={PAL.green} r={0.006} />
          <Box s={[ROOM_W - 0.14, 0.06, 0.14]} p={[0, 1.02, 0]} c={PAL.woodDark} r={0.01} />
          {/* glass with mullions; a door gap on the right */}
          <mesh material={glassMat("#D8E4E0", 0.07)} position={[-0.6, 1.8, 0]}>
            <boxGeometry args={[ROOM_W - 1.6, 1.55, 0.02]} />
          </mesh>
          {[-3.3, -1.8, -0.3, 1.2, 2.2, 3.3].map((mx) => <Box key={mx} s={[0.06, 2.0, 0.08]} p={[mx, 2.0, 0]} c={PAL.woodDark} r={0.008} />)}
          <Box s={[ROOM_W - 0.14, 0.4, 0.1]} p={[0, H - 0.2, 0]} c="#CFC8B6" r={0.004} />
          <Box s={[1.0, 2.05, 0.06]} p={[2.7, 1.03, 0.0]} c="#5A4634" r={0.006} />
          <Panel tex={signTex(sgn, { bg: PAL.charcoal, fg: "#E8E3D8", w: 1536, h: 220, size: 92, font: "serif" })} tkey={`dept|${sgn}`} w={3.6} h={0.5} position={[-0.6, H - 0.2, 0.06]} />
        </group>
      );
    })}
    {/* corridor benches + a water cooler + a notice board */}
    {[3.0, 17.0].map((x) => (
      <group key={x} position={[x, 0, 3.0]}>
        <Box s={[1.6, 0.06, 0.4]} p={[0, 0.45, 0]} c={PAL.wood} r={0.01} />
        {[-0.7, 0.7].map((dx) => <Box key={dx} s={[0.06, 0.45, 0.36]} p={[dx, 0.22, 0]} c="#3A3A36" r={0.01} />)}
      </group>
    ))}
  </group>
);

const E = (i: number) => EMPLOYEES[i % EMPLOYEES.length];
const deadpan = (t: number, seed: number) => faceAt({ ...EXPR.neutral, lid: 0.3, smile: -0.05 }, t, seed);

// ------------------------------------------------------------------ room 0: Income Allocation Committee
const ALLOC = [
  ["RENT", "$950"],
  ["GROCERIES", "$320"],
  ["DEBT", "$210"],
  ["TRANSPORT", "$180"],
  ["UTILITIES", "$140"],
] as const;
const SEATS: V3[] = [[-1.3, 0, -1.7], [-0.4, 0, -1.55], [0.6, 0, -1.6], [1.4, 0, -2.6], [-1.6, 0, -3.5]];
export const DFAAllocationCommittee: React.FC<{ t: number }> = ({ t }) => {
  const x0 = roomX(0);
  const tc: V3 = [x0, 0.78, -2.6];
  const split = win(t, BEAT.allocation + 0.35, BEAT.allocation + 0.55);
  return (
    <group>
      <Box s={[2.6, 0.06, 1.2]} p={[tc[0], 0.75, tc[2]]} c={PAL.wood} r={0.01} />
      {[[-1.15, -0.5], [1.15, -0.5], [-1.15, 0.5], [1.15, 0.5]].map(([x, z], i) => <Box key={i} s={[0.06, 0.74, 0.06]} p={[tc[0] + x, 0.37, tc[2] + z]} c={PAL.woodDark} r={0.01} />)}
      {split < 1 ? <Sheet tex={paycheckTex()} tkey="paycheck" w={0.5} h={0.215} position={[tc[0], tc[1] + 0.002, tc[2]]} rotation={[0, 0, 0]} /> : null}
      {ALLOC.map(([lab, amt], i) => {
        const s = SEATS[i];
        const k = outBack((t - (BEAT.allocation + 0.5 + i * 0.12)) / 0.5);
        if (split <= 0) return null;
        const to: V3 = [x0 + s[0] * 0.62, tc[1] + 0.003, tc[2] + (s[2] - tc[2] + 0.0) * 0.55 + (s[2] > tc[2] ? -0.1 : 0.1) * 0];
        const p: V3 = [lerp(tc[0], to[0], k), tc[1] + 0.003 + Math.sin(clamp01(k) * Math.PI) * 0.05, lerp(tc[2], to[2], k)];
        return <Slip key={lab} title={lab} amount={amt} w={0.22} position={p} rotationY={Math.atan2(s[0], s[2] - tc[2] + 2.6) * 0.3} />;
      })}
      {SEATS.map((s, i) => {
        const facing = Math.atan2(tc[0] - (x0 + s[0]), tc[2] - s[2]);
        const nod = Math.max(0, Math.sin((t - BEAT.allocation - 1.0 - i * 0.15) * 7)) * win(t, BEAT.allocation + 1.0, BEAT.allocation + 1.2);
        const pose = { ...activity(i % 2 ? "read" : "confer", t, i), headPitch: 0.25 + 0.15 * nod };
        return <Figure key={i} spec={E(i)} pose={pose} face={deadpan(t, i)} position={[x0 + s[0], 0, s[2]]} heading={facing} t={t + i} />;
      })}
      <Panel tex={signTex("APPROVED IN COMMITTEE", { bg: "#E9E3D3", fg: PAL.ink, w: 1024, h: 300, size: 80, font: "serif", border: PAL.ink })} tkey="approved" w={1.2} h={0.35} position={[x0 + 1.8, 1.9, BACK_Z + 0.07]} />
    </group>
  );
};

// ------------------------------------------------------------------ room 1: Subscription Oversight
export const DFASubscriptionOffice: React.FC<{ t: number }> = ({ t }) => {
  const x0 = roomX(1);
  const T0 = BEAT.subscription;
  const n = Math.min(64, Math.floor(Math.pow(2, Math.max(0, t - T0 + 0.6) * 2.6)));
  return (
    <group>
      <Box s={[1.6, 0.05, 0.8]} p={[x0 - 0.6, 0.75, -2.4]} c={PAL.wood} r={0.01} />
      <Box s={[1.5, 0.72, 0.72]} p={[x0 - 0.6, 0.36, -2.4]} c={PAL.woodDark} r={0.01} />
      {/* the red folder */}
      <group position={[x0 - 0.75, 0.778, -2.3]} rotation={[0, 0.1, 0]}>
        <Box s={[0.26, 0.012, 0.34]} c="#9A3A36" r={0.004} />
        <Panel tex={signTex("$9.99 / MONTH", { bg: "#9A3A36", fg: "#F4E9E2", w: 1024, h: 360, size: 140, font: "serif" })} tkey="sub-folder" w={0.24} h={0.084} position={[0, 0.0065, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      </group>
      {/* the stamped copies, multiplying */}
      {Array.from({ length: n }, (_, i) => {
        const pile = i % 4;
        const lvl = Math.floor(i / 4);
        const px = [x0 - 0.2, x0 + 0.05, x0 - 1.25, x0 + 0.35][pile];
        const pz = [-2.55, -2.25, -2.6, -2.6][pile];
        const onFloor = pile === 3;
        return (
          <group key={i} position={[px + Math.sin(i * 2.1) * 0.01, (onFloor ? 0.0 : 0.778) + lvl * 0.012, pz + Math.cos(i * 1.7) * 0.01]} rotation={[0, Math.sin(i * 1.3) * 0.15, 0]}>
            <Box s={[0.21, 0.01, 0.29]} c={i % 2 ? "#B04A44" : "#A3403C"} r={0.003} />
            {lvl === Math.floor((n - 1) / 4) ? <StampMark k={1} text="APPROVED" w={0.13} position={[0, 0.006, 0]} /> : null}
          </group>
        );
      })}
      {/* clerk stamping */}
      <Figure spec={E(5)} pose={activity("stamp", t, 5, true)} face={deadpan(t, 5)} position={[x0 - 0.6, 0, -3.1]} heading={0} t={t} holdR={<RubberStamp position={[0, -0.06, 0.04]} rotationY={0} tilt={Math.PI} />} />
      <Box s={[0.5, 0.45, 0.5]} p={[x0 - 0.6, 0.23, -3.15]} c="#4A4E50" r={0.02} />
      {/* a colleague bringing more red folders */}
      {(() => {
        const w = walkPath(E(6), [[x0 + 2.6, 0, -1.2], [x0 + 0.6, 0, -1.7]], 1.1, t, T0 - 0.2);
        return <Figure spec={E(6)} pose={lerpRig(w.pose, { ...w.pose, ...activity("carry", t, 6) }, 0.7)} face={deadpan(t, 6)} position={w.pos} heading={w.heading} t={t} chest={<Stack n={14} c="#A3403C" position={[0, -0.05, 0.2]} />} />;
      })()}
      <Panel tex={signTex("EVERY MONTH. FOREVER.", { bg: "#E9E3D3", fg: "#7A2E2A", w: 1024, h: 260, size: 90, font: "serif" })} tkey="every-month" w={1.4} h={0.36} position={[x0 + 1.6, 1.9, BACK_Z + 0.07]} />
    </group>
  );
};

// ------------------------------------------------------------------ room 2: Savings Office
export const DFASavingsOffice: React.FC<{ t: number }> = ({ t }) => {
  const x0 = roomX(2);
  const T0 = BEAT.savings;
  const openAmt = Math.min(win(t, T0 + 0.3, T0 + 0.7), 1 - win(t, T0 + 1.35, T0 + 1.7));
  const file = win(t, T0 + 0.75, T0 + 1.2); // folder goes into the drawer
  const cab: V3 = [x0 + 0.2, 0, -4.7];
  const clerkPose = lerpRig(stand(t), { ...stand(t), shR: -1.0 + 0.3 * file, elR: -0.6, inR: 0.25, shL: -0.6, elL: -0.9, pitch: 0.1 + 0.1 * file, headPitch: 0.25 }, 1);
  return (
    <group>
      <FilingCabinet position={cab} labels={["THIS MONTH", "NEXT MONTH", "SOMEDAY", "EVENTUALLY"]} open={1} openAmt={openAmt} />
      <FilingCabinet position={[x0 - 0.45, 0, -4.7]} labels={["NEXT MONTH", "NEXT MONTH", "NEXT MONTH", "NEXT MONTH"]} color="#737C73" />
      <FilingCabinet position={[x0 + 0.85, 0, -4.7]} labels={["SOMEDAY", "SOMEDAY", "SOMEDAY", "SOMEDAY"]} color="#6E776F" />
      <Figure
        spec={E(7)}
        pose={clerkPose}
        face={deadpan(t, 7)}
        position={[x0 + 0.62, 0, -3.85]}
        heading={Math.PI - 0.55}
        t={t}
        holdR={
          file < 0.95 ? (
            <group rotation={[Math.PI / 2, 0, 0]}>
              <Box s={[0.24, 0.32, 0.012]} c="#C9B98E" r={0.004} />
              <Panel tex={signTex("EMERGENCY FUND", { bg: "#C9B98E", fg: PAL.ink, w: 1024, h: 300, size: 110, font: "serif" })} tkey="ef-folder" w={0.22} h={0.065} position={[0, 0.09, 0.008]} />
            </group>
          ) : undefined
        }
      />
      <Panel tex={signTex("SAVINGS: SCHEDULED FOR NEXT MONTH", { bg: "#E9E3D3", fg: PAL.ink, w: 1536, h: 220, size: 76, font: "serif" })} tkey="sav-sign" w={2.2} h={0.32} position={[x0 - 1.6, 2.2, BACK_Z + 0.07]} />
      <Box s={[1.4, 0.05, 0.7]} p={[x0 - 2.0, 0.75, -2.2]} c={PAL.wood} r={0.01} />
      <Box s={[1.3, 0.72, 0.62]} p={[x0 - 2.0, 0.36, -2.2]} c={PAL.woodDark} r={0.01} />
      <Stack n={30} position={[x0 - 2.2, 0.778, -2.2]} />
    </group>
  );
};

// ------------------------------------------------------------------ room 3: Office of Financial Emergencies
export const DFAEmergencyOffice: React.FC<{ t: number }> = ({ t }) => {
  const x0 = roomX(3);
  return (
    <group>
      <Beacon t={t} position={[x0 - 0.4, H - 0.02, -2.6]} />
      {/* cork board with the invoice */}
      <Box s={[2.2, 1.2, 0.05]} p={[x0 - 0.8, 1.7, BACK_Z + 0.09]} c="#B08A5A" r={0.01} />
      <Panel tex={slipTex("AUTO REPAIR · INVOICE", "$1,240.00", { bg: "#F1EEE6", fg: "#7A2E2A", sub: "DUE: IMMEDIATELY · ILLUSTRATIVE" })} tkey="invoice" w={0.9} h={0.45} position={[x0 - 0.8, 1.75, BACK_Z + 0.12]} rotation={[0, 0, -0.04]} />
      {[[-1.6, 2.05], [0.0, 1.35], [-1.55, 1.35]].map(([dx, y], i) => <Box key={i} s={[0.3, 0.22, 0.01]} p={[x0 - 0.8 + dx, y, BACK_Z + 0.12]} rot={[0, 0, (i - 1) * 0.1]} c={["#E8E3D8", "#EAD9B8", "#E3D2D0"][i]} shadow={false} />)}
      {/* red phone desk + clerk on the phone */}
      <Box s={[1.5, 0.05, 0.75]} p={[x0 + 1.4, 0.75, -2.6]} c={PAL.wood} r={0.01} />
      <Box s={[1.4, 0.72, 0.67]} p={[x0 + 1.4, 0.36, -2.6]} c={PAL.woodDark} r={0.01} />
      <Box s={[0.22, 0.09, 0.16]} p={[x0 + 1.75, 0.82, -2.5]} c="#A3302C" r={0.03} />
      <Figure spec={E(8)} pose={activity("phone", t, 8)} face={faceAt({ ...EXPR.strained, open: 0.2 + 0.2 * Math.max(0, Math.sin(t * 9)) }, t, 8)} position={[x0 + 1.4, 0, -3.25]} heading={0} t={t} />
      {(() => {
        const w = walkPath(E(9), [[x0 - 2.4, 0, -1.6], [x0 + 0.8, 0, -1.6], [x0 + 0.8, 0, -3.0]], 2.1, t, BEAT.emergency - 0.3);
        return <Figure spec={E(9)} pose={w.moving ? w.pose : activity("read", t, 9)} face={faceAt(EXPR.surprised, t, 9)} position={w.pos} heading={w.heading} t={t} chest={<Stack n={10} position={[0, -0.05, 0.2]} />} />;
      })()}
    </group>
  );
};

// =============================================================== 06: the tour
const SIGNS = ["INCOME ALLOCATION COMMITTEE", "SUBSCRIPTION OVERSIGHT", "SAVINGS OFFICE", "OFFICE OF FINANCIAL EMERGENCIES"];
/** Martin and Alex: walk a path from t0, then stand facing `face` (heading). */
const MartinWalk: React.FC<{ t: number; path: V3[]; t0: number; speed?: number; face?: number; lookYaw?: number }> = ({ t, path, t0, speed = 1.15, face = Math.PI, lookYaw = 0 }) => {
  const w = walkPath(MARTIN, path, speed, t, t0);
  const pose = hunch(w.moving ? w.pose : stand(t), 1);
  return <Figure spec={MARTIN} pose={{ ...pose, headYaw: pose.headYaw + (w.moving ? lookYaw : 0) }} face={withLips(faceAt(MARTIN_FACE.deadpan, t, 3, undefined, 0.6), "martin", t, 0.8)} position={w.pos} heading={w.moving ? w.heading : face} t={t} />;
};
const AlexWalk: React.FC<{ t: number; path: V3[]; t0: number; speed?: number; face?: number; lookYaw?: number }> = ({ t, path, t0, speed = 1.15, face = Math.PI, lookYaw = 0 }) => {
  const w = walkPath(ALEX_DFA, path, speed, t, t0);
  const pose = w.moving ? w.pose : stand(t);
  return <Figure spec={ALEX_DFA} pose={{ ...pose, headYaw: pose.headYaw + (w.moving ? lookYaw : 0) }} face={withLips(faceAt(ALEX_FACE.curious, t, 7), "alex", t)} position={w.pos} heading={w.moving ? w.heading : face} t={t + 2} />;
};

export const S06: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const beat = t < BEAT.subscription ? 0 : t < BEAT.savings ? 1 : t < BEAT.emergency ? 2 : 3;
  const x0 = roomX(beat);
  const t0 = [BEAT.allocation, BEAT.subscription, BEAT.savings, BEAT.emergency][beat];
  const subCU = beat === 1 && t < t0 + 0.85;
  const land = [
    push(t0, t0 + 2, { pos: [x0 + 1.9, 1.7, 3.1], look: [x0 - 0.3, 0.95, -2.5], fov: 46 }, { pos: [x0 + 1.5, 1.65, 2.9], look: [x0 - 0.3, 0.92, -2.5], fov: 44 }),
    subCU
      ? push(t0, t0 + 0.85, { pos: [x0 - 0.55, 1.28, -1.75], look: [x0 - 0.75, 0.78, -2.3], fov: 36 }, { pos: [x0 - 0.58, 1.24, -1.8], look: [x0 - 0.75, 0.78, -2.3], fov: 34 })
      : push(t0 + 0.85, t0 + 2, { pos: [x0 + 0.7, 1.9, 0.6], look: [x0 - 0.6, 0.8, -2.5], fov: 46 }, { pos: [x0 + 0.6, 1.85, 0.45], look: [x0 - 0.6, 0.8, -2.5], fov: 45 }),
    push(t0, t0 + 2, { pos: [x0 - 1.05, 1.5, -2.35], look: [x0 + 0.3, 0.9, -4.5], fov: 44 }, { pos: [x0 - 0.95, 1.46, -2.5], look: [x0 + 0.3, 0.9, -4.5], fov: 42 }),
    push(t0, t0 + 2, { pos: [x0 + 1.9, 1.65, 3.1], look: [x0 - 0.5, 1.35, -3.0], fov: 48 }, { pos: [x0 + 1.6, 1.6, 2.9], look: [x0 - 0.5, 1.35, -3.0], fov: 46 }),
  ][beat];
  const port = [
    push(t0, t0 + 2, { pos: [x0 + 0.9, 1.8, 3.2], look: [x0 - 0.5, 0.95, -2.5], fov: 62 }, { pos: [x0 + 0.7, 1.75, 3.0], look: [x0 - 0.5, 0.92, -2.5], fov: 60 }),
    subCU
      ? push(t0, t0 + 0.85, { pos: [x0 - 0.68, 1.32, -1.8], look: [x0 - 0.75, 0.78, -2.3], fov: 44 }, { pos: [x0 - 0.7, 1.28, -1.84], look: [x0 - 0.75, 0.78, -2.3], fov: 42 })
      : push(t0 + 0.85, t0 + 2, { pos: [x0 + 0.3, 2.0, 0.6], look: [x0 - 0.6, 0.75, -2.5], fov: 60 }, { pos: [x0 + 0.25, 1.95, 0.45], look: [x0 - 0.6, 0.75, -2.5], fov: 59 }),
    push(t0, t0 + 2, { pos: [x0 - 0.7, 1.55, -2.35], look: [x0 + 0.3, 0.9, -4.5], fov: 58 }, { pos: [x0 - 0.62, 1.5, -2.5], look: [x0 + 0.3, 0.9, -4.5], fov: 56 }),
    push(t0, t0 + 2, { pos: [x0 + 0.9, 1.7, 3.2], look: [x0 - 0.7, 1.35, -3.0], fov: 62 }, { pos: [x0 + 0.75, 1.65, 3.0], look: [x0 - 0.7, 1.35, -3.0], fov: 60 }),
  ][beat];
  const c = cam(p, land, port, t);
  return (
    <Shot cam={c} look={L_HALL} focus={subCU ? [x0 - 0.75, 0.8, -2.3] : [x0, 1.0, -2.6]} quality={quality} extent={7} focusRange={subCU ? 0.6 : 5} bokeh={subCU ? 2 : 1.0}>
      <Hall signs={SIGNS} />
      {beat === 0 ? <DFAAllocationCommittee t={t} /> : null}
      {beat === 1 ? <DFASubscriptionOffice t={t} /> : null}
      {beat === 2 ? <DFASavingsOffice t={t} /> : null}
      {beat === 3 ? <DFAEmergencyOffice t={t} /> : null}
      {beat === 0 ? (
        <>
          <MartinWalk t={t} path={[[x0 - 4.6, 0, 0.45], [x0 - 2.5, 0, 0.45]]} t0={BEAT.allocation - 0.8} face={Math.PI - 0.2} />
          <AlexWalk t={t} path={[[x0 - 5.2, 0, 0.95], [x0 - 1.85, 0, 0.95]]} t0={BEAT.allocation - 0.8} face={Math.PI - 0.1} />
        </>
      ) : null}
      {beat === 3 ? (
        <>
          <MartinWalk t={t} path={[[x0 - 2.9, 0, 0.5], [x0 - 2.9, 0, 0.5]]} t0={99} face={Math.PI - 0.3} />
          <AlexWalk t={t} path={[[x0 - 2.2, 0, 0.85], [x0 - 2.2, 0, 0.85]]} t0={99} face={Math.PI - 0.2} />
        </>
      ) : null}
    </Shot>
  );
};

/** The corridor of departments on its own: reusable with any list of department signs. */
export const DFAAdministrationHall = Hall;
