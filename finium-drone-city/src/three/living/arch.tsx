import React, { useMemo } from "react";
import * as THREE from "three";
import { cyl, facet, rbox } from "../engine/geometry";
import { Instanced } from "../engine/Instanced";
import { composeMatrix, type V3 } from "../engine/math";
import { Box, glassMat, glowMat, std } from "../assets/props";
import { PAL } from "./palette";

type GP = { position?: V3; rotationY?: number };
export const G: React.FC<GP & { children: React.ReactNode; scale?: number }> = ({ position = [0, 0, 0], rotationY = 0, scale = 1, children }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    {children}
  </group>
);
const UNIT = new THREE.BoxGeometry(1, 1, 1);

// ----------------------------------------------------------------------------- windows (instanced)
export type Win = { p: V3; ry: number; w: number; h: number; lit?: number; mull?: boolean; sill?: boolean };
/** All windows of one building in four draw calls: frame, glass (dark or lit), mullion, sill. */
export const Windows: React.FC<{ list: Win[]; frame?: string; glass?: string; litColor?: string }> = ({ list, frame = PAL.frame, glass = PAL.glass, litColor = PAL.warmLight }) => {
  const M = useMemo(
    () => ({
      frame: std(frame, 0.55),
      glass: new THREE.MeshStandardMaterial({ color: glass, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.2 }),
      lit: new THREE.MeshStandardMaterial({ color: "#3A3530", roughness: 0.2, metalness: 0.1, emissive: litColor, emissiveIntensity: 0.9 }),
      sill: std(PAL.frameLight, 0.6),
    }),
    [frame, glass, litColor],
  );
  const dark = list.filter((w) => !w.lit);
  const lit = list.filter((w) => w.lit);
  const off = (w: Win, d: number): V3 => [w.p[0] + Math.sin(w.ry) * d, w.p[1], w.p[2] + Math.cos(w.ry) * d];
  return (
    <>
      <Instanced geometry={UNIT} material={M.frame} count={list.length} castShadow={false} write={(i, s) => { const w = list[i]; s.matrix(composeMatrix(off(w, 0.03), w.ry, [w.w + 0.16, w.h + 0.16, 0.08])); }} />
      <Instanced geometry={UNIT} material={M.glass} count={dark.length} castShadow={false} write={(i, s) => { const w = dark[i]; s.matrix(composeMatrix(off(w, 0.06), w.ry, [w.w, w.h, 0.03])); }} />
      <Instanced geometry={UNIT} material={M.lit} count={lit.length} castShadow={false} write={(i, s) => { const w = lit[i]; s.matrix(composeMatrix(off(w, 0.06), w.ry, [w.w, w.h, 0.03])); }} />
      <Instanced geometry={UNIT} material={M.frame} count={list.filter((w) => w.mull !== false).length} castShadow={false} write={(i, s) => { const w = list.filter((x) => x.mull !== false)[i]; s.matrix(composeMatrix(off(w, 0.085), w.ry, [0.05, w.h, 0.02])); }} />
      <Instanced geometry={UNIT} material={M.sill} count={list.filter((w) => w.sill !== false).length} write={(i, s) => { const w = list.filter((x) => x.sill !== false)[i]; const o = off(w, 0.1); s.matrix(composeMatrix([o[0], w.p[1] - w.h / 2 - 0.1, o[2]], w.ry, [w.w + 0.32, 0.07, 0.2])); }} />
    </>
  );
};
/** Lay a grid of windows on a facade of a w×d box (face: 0 front +Z, 1 right +X, 2 back −Z, 3 left −X). */
export const facadeWindows = (w: number, d: number, face: 0 | 1 | 2 | 3, floors: number[], cols: number, ww: number, wh: number, seed: number, litRate = 0.25, skip?: (col: number, fl: number) => boolean): Win[] => {
  const out: Win[] = [];
  const span = face % 2 === 0 ? w : d;
  const ry = [0, Math.PI / 2, Math.PI, -Math.PI / 2][face];
  floors.forEach((y, fl) => {
    for (let c = 0; c < cols; c++) {
      if (skip?.(c, fl)) continue;
      const u = -span / 2 + (span / cols) * (c + 0.5);
      const h = ((seed * 31 + c * 17 + fl * 7) % 100) / 100;
      const p: V3 = face === 0 ? [u, y, d / 2] : face === 1 ? [w / 2, y, -u] : face === 2 ? [-u, y, -d / 2] : [-w / 2, y, u];
      out.push({ p, ry, w: ww, h: wh, lit: h < litRate ? 1 : 0 });
    }
  });
  return out;
};

// ----------------------------------------------------------------------------- small street parts
export const Fence: React.FC<{ from: V3; to: V3; c?: string; h?: number }> = ({ from, to, c = PAL.frameLight, h = 0.75 }) => {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const len = Math.hypot(dx, dz);
  const ry = Math.atan2(-dz, dx);
  const n = Math.max(2, Math.round(len / 0.5));
  return (
    <group position={from} rotation={[0, ry, 0]}>
      <Instanced geometry={UNIT} material={std(c, 0.6)} count={n + 1} write={(i, s) => s.matrix(composeMatrix([(i / n) * len, h / 2, 0], 0, [0.06, h, 0.06]))} />
      <Box s={[len, 0.06, 0.05]} p={[len / 2, h - 0.08, 0]} c={c} r={0.015} />
      <Box s={[len, 0.05, 0.05]} p={[len / 2, h * 0.35, 0]} c={c} r={0.015} />
    </group>
  );
};
export const Hedge: React.FC<{ p: V3; s: V3; c?: string }> = ({ p, s, c = PAL.greenDeep }) => <mesh geometry={rbox(s[0], s[1], s[2], 0.15, 2)} material={std(c, 0.9)} position={[p[0], p[1] + s[1] / 2, p[2]]} castShadow receiveShadow />;
export const FlowerBox: React.FC<{ p: V3; w: number; ry?: number; colors?: string[] }> = ({ p, w, ry = 0, colors = ["#E3889A", "#F4F1EA", "#E8C25A", "#B9AEDA"] }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box s={[w, 0.22, 0.28]} p={[0, 0.11, 0]} c={PAL.terracotta} />
    {Array.from({ length: Math.max(2, Math.round(w / 0.18)) }, (_, i) => (
      <mesh key={i} geometry={facet(0, i + 3)} material={std(colors[i % colors.length], 0.8)} position={[-w / 2 + 0.1 + i * 0.18, 0.3, (i % 2) * 0.06 - 0.03]} scale={0.09} />
    ))}
  </group>
);
export const StreetLamp: React.FC<GP & { lit?: number }> = ({ lit = 0.2, ...g }) => (
  <G {...g}>
    <mesh geometry={cyl(0.06, 0.08, 4.2, 8)} material={std(PAL.frame, 0.45, 0.5)} position={[0, 2.1, 0]} castShadow />
    <Box s={[0.9, 0.07, 0.12]} p={[0.4, 4.15, 0]} c={PAL.frame} />
    <mesh geometry={rbox(0.5, 0.12, 0.3, 0.05)} material={std(PAL.frame, 0.4, 0.5)} position={[0.8, 4.08, 0]} castShadow />
    <mesh geometry={rbox(0.42, 0.03, 0.24, 0.01)} material={glowMat("#FFF1D8", 0.6 + lit)} position={[0.8, 4.01, 0]} />
  </G>
);
export const Signal: React.FC<GP & { state?: "go" | "stop" }> = ({ state = "go", ...g }) => (
  <G {...g}>
    <mesh geometry={cyl(0.07, 0.08, 3.4, 8)} material={std(PAL.frame, 0.5, 0.4)} position={[0, 1.7, 0]} castShadow />
    <Box s={[0.34, 0.95, 0.3]} p={[0, 3.25, 0]} c={PAL.frame} />
    <mesh geometry={rbox(0.2, 0.2, 0.04, 0.06)} material={state === "stop" ? glowMat("#FF6A5A", 1.6) : std("#3A2626")} position={[0, 3.55, 0.16]} />
    <mesh geometry={rbox(0.2, 0.2, 0.04, 0.06)} material={std("#3A3626")} position={[0, 3.27, 0.16]} />
    <mesh geometry={rbox(0.2, 0.2, 0.04, 0.06)} material={state === "go" ? glowMat("#6EE0A0", 1.6) : std("#263A2C")} position={[0, 2.99, 0.16]} />
    <Box s={[0.26, 0.4, 0.22]} p={[0.25, 2.2, 0]} c={PAL.frame} />
    <mesh geometry={rbox(0.16, 0.14, 0.03, 0.03)} material={glowMat(state === "go" ? "#F2EEE6" : "#FF9A6A", 1.0)} position={[0.25, 2.25, 0.12]} />
  </G>
);
export const BusStop: React.FC<GP> = (g) => (
  <G {...g}>
    <Box s={[3.6, 0.1, 1.5]} p={[0, 2.55, 0]} c={PAL.frameLight} />
    {[-1.7, 1.7].map((x) => <Box key={x} s={[0.08, 2.5, 0.08]} p={[x, 1.25, -0.6]} c={PAL.frame} />)}
    <mesh geometry={rbox(3.4, 2.1, 0.04, 0.02)} material={glassMat("#D6E4EE", 0.28)} position={[0, 1.35, -0.62]} />
    <mesh geometry={rbox(1.1, 1.7, 0.06, 0.02)} material={glowMat("#E9E4F4", 0.85)} position={[1.15, 1.35, -0.58]} />
    <Box s={[2.0, 0.08, 0.45]} p={[-0.6, 0.5, -0.35]} c={PAL.wood} />
    <Box s={[0.12, 2.9, 0.12]} p={[-2.1, 1.45, 0.4]} c={PAL.frame} />
    <mesh geometry={cyl(0.28, 0.28, 0.05, 20)} material={std(PAL.periwinkle, 0.4)} position={[-2.1, 2.95, 0.4]} rotation={[Math.PI / 2, 0, 0]} />
  </G>
);
export const Planter: React.FC<{ p: V3; s?: number; t?: number; c?: string }> = ({ p, s = 1, t = 0, c = PAL.green }) => (
  <group position={p}>
    <Box s={[1.1 * s, 0.45, 1.1 * s]} p={[0, 0.22, 0]} c={PAL.stoneDark} />
    <mesh geometry={cyl(0.07 * s, 0.09 * s, 1.6 * s, 6)} material={std(PAL.woodDark, 0.9)} position={[0, 1.2 * s, 0]} castShadow />
    <group rotation={[0.03 * Math.sin(t * ((8 * Math.PI * 2) / 60) + p[0]), 0, 0.03 * Math.sin(t * ((7 * Math.PI * 2) / 60) + p[2])]} position={[0, 2.1 * s, 0]}>
      <mesh geometry={facet(1, Math.round(p[0] * 7) & 15)} material={std(c, 0.85)} scale={[0.95 * s, 0.85 * s, 0.95 * s]} castShadow receiveShadow />
      <mesh geometry={facet(1, (Math.round(p[2] * 5) & 15) + 1)} material={std(c, 0.85)} position={[0.35 * s, 0.45 * s, 0.1]} scale={0.55 * s} castShadow />
    </group>
  </group>
);

// ----------------------------------------------------------------------------- townhouse
const GABLES = new Map<string, THREE.BufferGeometry>();
const gableGeo = (w: number, d: number, a: number) => {
  const k = `${w}:${d}:${a}`;
  let g = GABLES.get(k);
  if (!g) {
    g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, Math.tan(a) * d / 2)]), { depth: w - 0.1, bevelEnabled: false });
    GABLES.set(k, g);
  }
  return g;
};
export type House = { w: number; d: number; floors: number; body: string; trim?: string; roof?: "gable" | "flat" | "mansard"; roofC?: string; door?: string; seed: number; garden?: boolean };
export const Townhouse: React.FC<GP & House> = ({ w, d, floors, body, trim = PAL.ivory, roof = "gable", roofC = PAL.slate, door = PAL.periwinkle, seed, garden = true, ...g }) => {
  const H = floors * 3.0;
  const fl = Array.from({ length: floors }, (_, i) => 0.5 + i * 3 + 1.55);
  const cols = Math.max(2, Math.round(w / 2.0));
  const doorCol = seed % cols;
  const wins = useMemo(
    () => [
      ...facadeWindows(w, d, 0, fl, cols, 1.0, 1.6, seed, 0.3, (c, f) => f === 0 && c === doorCol),
      ...facadeWindows(w, d, 2, fl, cols, 1.0, 1.5, seed + 3, 0.2),
      ...facadeWindows(w, d, 1, fl.slice(1), 2, 0.8, 1.3, seed + 5, 0.15),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w, d, floors, seed],
  );
  const dx = -w / 2 + (w / cols) * (doorCol + 0.5);
  const a = 0.6;
  return (
    <G {...g}>
      <Box s={[w + 0.12, 0.5, d + 0.12]} p={[0, 0.25, 0]} c={PAL.stoneDark} r={0.03} />
      <Box s={[w, H, d]} p={[0, 0.5 + H / 2, 0]} c={body} r={0.05} />
      {Array.from({ length: floors - 1 }, (_, i) => <Box key={i} s={[w + 0.1, 0.14, d + 0.1]} p={[0, 0.5 + (i + 1) * 3, 0]} c={trim} r={0.03} />)}
      {/* corner quoins */}
      {[-1, 1].map((sx) => <Box key={sx} s={[0.28, H, 0.28]} p={[sx * (w / 2 - 0.1), 0.5 + H / 2, d / 2 - 0.1]} c={trim} r={0.03} />)}
      <Box s={[w + 0.45, 0.32, d + 0.45]} p={[0, 0.5 + H + 0.16, 0]} c={trim} r={0.05} />
      {roof === "gable" ? (
        <group position={[0, 0.82 + H, 0]}>
          {[1, -1].map((s) => (
            <mesh key={s} geometry={rbox(w + 0.5, 0.16, d / 2 / Math.cos(a) + 0.35, 0.04)} material={std(roofC, 0.7)} position={[0, Math.tan(a) * d / 4, (s * d) / 4]} rotation={[s * a, 0, 0]} castShadow receiveShadow />
          ))}
          <mesh geometry={gableGeo(w, d, a)} material={std(body, 0.8)} position={[-(w - 0.1) / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow />
          <Box s={[0.6, 1.4, 0.6]} p={[w / 2 - 0.9, Math.tan(a) * d / 4 + 0.5, -d / 5]} c={PAL.brick} />
          <Box s={[0.75, 0.12, 0.75]} p={[w / 2 - 0.9, Math.tan(a) * d / 4 + 1.22, -d / 5]} c={trim} />
          {/* dormer */}
          <group position={[-w / 5, Math.tan(a) * d / 4 + 0.1, d / 4 - 0.1]}>
            <Box s={[1.3, 1.2, 1.2]} p={[0, 0.4, 0]} c={body} />
            <Box s={[1.5, 0.12, 1.4]} p={[0, 1.05, 0]} c={roofC} />
            <Box s={[0.8, 0.8, 0.05]} p={[0, 0.4, 0.61]} c={PAL.glass} r={0.01} />
          </group>
        </group>
      ) : roof === "mansard" ? (
        <group position={[0, 0.82 + H, 0]}>
          <mesh geometry={cyl(Math.min(w, d) * 0.42, Math.min(w, d) * 0.62, 1.8, 4)} material={std(roofC, 0.7)} position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w / Math.min(w, d), 1, d / Math.min(w, d)]} castShadow />
          {[-w / 4, w / 4].map((x) => (
            <group key={x} position={[x, 0.7, d * 0.36]}>
              <Box s={[0.9, 0.9, 0.5]} p={[0, 0.2, 0]} c={trim} />
              <Box s={[0.6, 0.6, 0.05]} p={[0, 0.2, 0.26]} c={PAL.glass} r={0.01} />
            </group>
          ))}
        </group>
      ) : (
        <group position={[0, 0.82 + H, 0]}>
          <Box s={[w - 0.2, 0.5, d - 0.2]} p={[0, -0.1, 0]} c={trim} />
          <Box s={[w * 0.35, 0.9, d * 0.3]} p={[w * 0.15, 0.45, -d * 0.15]} c={PAL.stone} />
          <Box s={[1.6, 0.06, 1.1]} p={[-w * 0.2, 0.35, 0]} rot={[-0.4, 0, 0]} c="#2E3448" />
        </group>
      )}
      <Windows list={wins} />
      {/* door, canopy, steps */}
      <group position={[dx, 0, d / 2]}>
        <Box s={[1.4, 2.5, 0.12]} p={[0, 1.75, 0.02]} c={trim} />
        <Box s={[1.05, 2.25, 0.1]} p={[0, 1.65, 0.06]} c={door} />
        <mesh geometry={cyl(0.03, 0.03, 0.05, 8)} material={std("#C9A15E", 0.3, 0.8)} position={[0.35, 1.6, 0.13]} rotation={[Math.PI / 2, 0, 0]} />
        <Box s={[1.8, 0.1, 0.8]} p={[0, 3.0, 0.4]} c={trim} />
        {[0, 1, 2].map((k) => <Box key={k} s={[1.6, 0.17, 0.35]} p={[0, 0.085 + k * 0.17, 0.62 - k * 0.3]} c={PAL.stone} />)}
      </group>
      {garden ? (
        <group position={[0, 0, d / 2]}>
          <Box s={[1.3, 0.04, 3.2]} p={[dx, 0.02, 1.6 + 0.4]} c={PAL.paver} r={0.01} />
          <mesh geometry={rbox(w, 0.06, 3.2, 0.02)} material={std("#A2BE8E", 0.95)} position={[0, 0.03, 2.0]} receiveShadow />
          <Hedge p={[dx > 0 ? -w / 4 - 0.4 : w / 4 + 0.4, 0, 3.45]} s={[w / 2 - 1.2, 0.7, 0.45]} />
          <Fence from={[dx > 0 ? -w / 2 : dx + 0.75, 0, 3.6]} to={[dx > 0 ? dx - 0.75 : w / 2, 0, 3.6]} />
          <FlowerBox p={[dx > 0 ? -w / 4 : w / 4, 0, 0.35]} w={Math.min(2.4, w / 2 - 0.6)} />
        </group>
      ) : null}
    </G>
  );
};

// ----------------------------------------------------------------------------- apartment block with balconies
export const Apartments: React.FC<GP & { w: number; d: number; floors: number; body: string; accent?: string; seed: number; groundSkip?: boolean }> = ({ w, d, floors, body, accent = PAL.lavender, seed, groundSkip, ...g }) => {
  const FH = 3.2;
  const H = floors * FH;
  const bays = Math.max(3, Math.round(w / 3.2));
  const bw = w / bays;
  const upper = Array.from({ length: floors - 1 }, (_, i) => FH * (i + 1) + 1.45);
  const wins = useMemo(
    () => [
      ...facadeWindows(w, d, 0, upper, bays, bw * 0.55, 2.2, seed, 0.3),
      ...facadeWindows(w, d, 2, upper, bays, bw * 0.45, 1.6, seed + 1, 0.2),
      ...facadeWindows(w, d, 3, upper, 3, 1.1, 1.6, seed + 2, 0.2),
      ...(groundSkip ? [] : facadeWindows(w, d, 1, upper, 3, 1.1, 1.6, seed + 4, 0.2)),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w, d, floors, seed],
  );
  return (
    <G {...g}>
      <Box s={[w, H - FH, d]} p={[0, FH + (H - FH) / 2, 0]} c={body} r={0.06} />
      {/* bay pilasters */}
      {Array.from({ length: bays + 1 }, (_, i) => <Box key={i} s={[0.3, H - FH, 0.3]} p={[-w / 2 + i * bw, FH + (H - FH) / 2, d / 2]} c={PAL.ivory} r={0.04} />)}
      {/* balconies */}
      {upper.map((y, f) =>
        Array.from({ length: bays }, (_, b) => {
          const x = -w / 2 + bw * (b + 0.5);
          const plant = (seed + b * 3 + f * 5) % 3 === 0;
          return (
            <group key={`${f}-${b}`} position={[x, y - 1.45, d / 2]}>
              <Box s={[bw - 0.5, 0.16, 1.3]} p={[0, 0, 0.65]} c={PAL.ivory} />
              <mesh geometry={rbox(bw - 0.55, 0.95, 0.04, 0.01)} material={glassMat("#DCE6EE", 0.32)} position={[0, 0.55, 1.28]} />
              <Box s={[bw - 0.5, 0.06, 0.08]} p={[0, 1.04, 1.28]} c={PAL.frame} r={0.02} />
              {[-1, 1].map((s) => <Box key={s} s={[0.05, 1.0, 1.25]} p={[s * (bw / 2 - 0.28), 0.55, 0.65]} c={PAL.frame} r={0.01} />)}
              {plant ? <FlowerBox p={[0.4, 0.08, 1.05]} w={0.9} colors={[PAL.green, PAL.greenDeep, "#E3889A"]} /> : null}
              {(seed + b + f) % 4 === 1 ? <Box s={[0.45, 0.5, 0.45]} p={[-0.6, 0.33, 0.55]} c={PAL.wood} /> : null}
            </group>
          );
        }),
      )}
      <Box s={[w + 0.3, 0.35, d + 0.3]} p={[0, H + 0.17, 0]} c={PAL.ivory} r={0.05} />
      <Box s={[w * 0.3, 1.1, d * 0.35]} p={[-w * 0.18, H + 0.9, -d * 0.1]} c={PAL.stone} />
      <Box s={[w * 0.18, 0.7, d * 0.2]} p={[w * 0.25, H + 0.7, d * 0.1]} c={PAL.stoneDark} />
      <Windows list={wins} />
      {/* band between ground floor and upper floors */}
      <Box s={[w + 0.2, 0.3, d + 0.2]} p={[0, FH, 0]} c={accent} r={0.05} />
    </G>
  );
};

// ----------------------------------------------------------------------------- office with curtain wall + visible interiors
export const Office: React.FC<GP & { w: number; d: number; floors: number; tint?: string; seed: number; crown?: string }> = ({ w, d, floors, tint = "#9AA8C8", seed, crown = PAL.ivory, ...g }) => {
  const FH = 3.5;
  const H = floors * FH;
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: tint, roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.38, envMapIntensity: 1.4 }), [tint]);
  const mullX = Math.round(w / 1.6);
  const mullZ = Math.round(d / 1.6);
  const desks = useMemo(() => {
    const out: V3[] = [];
    for (let f = 0; f < Math.min(2, floors); f++) for (let i = 0; i < Math.floor((w - 2) / 2.4); i++) for (const z of [d / 2 - 2.2, d / 2 - 4.6]) out.push([-w / 2 + 1.6 + i * 2.4, f * FH, z]);
    return out;
  }, [w, d, floors]);
  return (
    <G {...g}>
      {/* core (opaque) above the visible floors */}
      <Box s={[w - 1.6, H - 2 * FH, d - 1.6]} p={[0, 2 * FH + (H - 2 * FH) / 2, 0]} c="#D9DCE6" />
      {Array.from({ length: floors - 2 }, (_, i) => <mesh key={i} geometry={rbox(w - 1.7, 0.5, 0.02, 0.01)} material={glowMat("#EEF0FA", 0.55)} position={[0, 2 * FH + i * FH + 2.6, d / 2 - 0.79]} />)}
      {/* floor slabs */}
      {Array.from({ length: floors + 1 }, (_, i) => <Box key={i} s={[w + 0.15, 0.32, d + 0.15]} p={[0, i * FH, 0]} c={crown} r={0.04} />)}
      {/* curtain wall */}
      <mesh material={glass} position={[0, H / 2, 0]}>
        <boxGeometry args={[w - 0.05, H, d - 0.05]} />
      </mesh>
      <Instanced geometry={UNIT} material={std(PAL.frame, 0.4, 0.5)} count={(mullX + 1) * 2 + (mullZ + 1) * 2} castShadow={false} write={(i, s) => {
        const nx = mullX + 1;
        if (i < nx) s.matrix(composeMatrix([-w / 2 + (w / mullX) * i, H / 2, d / 2], 0, [0.07, H, 0.1]));
        else if (i < 2 * nx) s.matrix(composeMatrix([-w / 2 + (w / mullX) * (i - nx), H / 2, -d / 2], 0, [0.07, H, 0.1]));
        else {
          const k = i - 2 * nx;
          const side = k <= mullZ ? 1 : -1;
          const j = k <= mullZ ? k : k - mullZ - 1;
          s.matrix(composeMatrix([side * w / 2, H / 2, -d / 2 + (d / mullZ) * j], 0, [0.1, H, 0.07]));
        }
      }} />
      {/* interior on the first two floors: desks, screens, chairs */}
      <Instanced geometry={UNIT} material={std("#EDE8DE", 0.6)} count={desks.length} write={(i, s) => s.matrix(composeMatrix([desks[i][0], desks[i][1] + 0.9, desks[i][2]], 0, [1.6, 0.06, 0.8]))} />
      <Instanced geometry={UNIT} material={glowMat("#DDE6F6", 0.9)} count={desks.length} castShadow={false} write={(i, s) => s.matrix(composeMatrix([desks[i][0], desks[i][1] + 1.25, desks[i][2] - 0.25], 0, [0.6, 0.38, 0.03]))} />
      <Instanced geometry={UNIT} material={std(PAL.slate, 0.7)} count={desks.length} write={(i, s) => s.matrix(composeMatrix([desks[i][0], desks[i][1] + 0.6, desks[i][2] + 0.62], 0, [0.5, 0.08, 0.48]))} />
      <Instanced geometry={UNIT} material={std(PAL.slate, 0.7)} count={desks.length} write={(i, s) => s.matrix(composeMatrix([desks[i][0], desks[i][1] + 0.95, desks[i][2] + 0.88], 0, [0.5, 0.62, 0.07]))} />
      <Instanced geometry={UNIT} material={std(PAL.frame, 0.5)} count={desks.length} write={(i, s) => s.matrix(composeMatrix([desks[i][0], desks[i][1] + 0.45, desks[i][2]], 0, [0.06, 0.9, 0.6]))} />
      {/* plants inside */}
      {[-w / 2 + 0.9, w / 2 - 0.9].map((x) => (
        <group key={x} position={[x, 0.16, d / 2 - 0.8]}>
          <Box s={[0.5, 0.5, 0.5]} p={[0, 0.25, 0]} c={PAL.terracotta} />
          <mesh geometry={facet(0, 3)} material={std(PAL.green, 0.85)} position={[0, 1.0, 0]} scale={0.5} castShadow />
        </group>
      ))}
      {/* crown + roof plant */}
      <Box s={[w - 2, 1.4, d - 2]} p={[0, H + 0.85, 0]} c={crown} />
      <Box s={[w * 0.3, 0.8, d * 0.3]} p={[w * 0.15, H + 1.95, 0]} c={PAL.stone} />
      {/* entrance canopy */}
      <Box s={[4.2, 0.18, 1.8]} p={[(seed % 2 ? -1 : 1) * w * 0.2, 3.1, d / 2 + 0.9]} c={crown} />
      <Box s={[2.2, 2.6, 0.08]} p={[(seed % 2 ? -1 : 1) * w * 0.2, 1.4, d / 2 + 0.04]} c="#2E3448" r={0.02} />
    </G>
  );
};

// ----------------------------------------------------------------------------- shop with upper floors
export type ShopKind = "coffee" | "grocery" | "retail" | "restaurant";
export const SHOP_TERMINAL: Record<ShopKind, V3> = { coffee: [1.6, 1.2, 1.45], grocery: [-1.3, 1.08, 2.05], retail: [0, 1.1, -1.5], restaurant: [0, 1.1, -2] };
const product = ["#E8C25A", "#C9765C", "#6E9A6A", "#E9E1D3", "#8E9CD8", "#E3889A", "#D98A3D", "#B9D6C6"];
export const Shop: React.FC<GP & { kind: ShopKind; w: number; d: number; upper: number; body: string; awning: string; seed: number; open?: number }> = ({ kind, w, d, upper, body, awning, seed, open = 1, ...g }) => {
  const GH = 3.6;
  const UH = 3.0;
  const H = GH + upper * UH;
  const wins = useMemo(() => facadeWindows(w, d, 0, Array.from({ length: upper }, (_, i) => GH + i * UH + 1.6), Math.max(2, Math.round(w / 2.2)), 1.0, 1.55, seed, 0.25), [w, d, upper, seed]);
  const shelves = useMemo(() => {
    const out: { p: V3; c: string }[] = [];
    if (kind === "grocery") for (let r = 0; r < 3; r++) for (let k = 0; k < Math.floor((w - 3) / 0.3); k++) for (let lvl = 0; lvl < 4; lvl++) out.push({ p: [-w / 2 + 1.5 + k * 0.3, 0.35 + lvl * 0.45, -d / 2 + 2.0 + r * 2.0], c: product[(k * 3 + lvl * 5 + r) % product.length] });
    if (kind === "coffee" || kind === "retail") for (let k = 0; k < Math.floor((w - 2) / 0.35); k++) for (let lvl = 0; lvl < 3; lvl++) out.push({ p: [-w / 2 + 1 + k * 0.35, 1.5 + lvl * 0.45, -d / 2 + 1.25], c: product[(k + lvl * 3 + seed) % product.length] });
    return out;
  }, [kind, w, d, seed]);
  return (
    <G {...g}>
      {/* ground-floor shell: back + side walls, ceiling; front is glass */}
      <Box s={[w, GH, 0.25]} p={[0, GH / 2, -d / 2 + 0.12]} c={kind === "coffee" ? "#C9B39A" : PAL.porcelain} />
      {[-1, 1].map((s) => <Box key={s} s={[0.3, GH, d]} p={[s * (w / 2 - 0.15), GH / 2, 0]} c={body} />)}
      <mesh geometry={rbox(w, 0.08, d, 0.01)} material={std(kind === "coffee" ? "#B48A64" : "#D9D2C6", 0.7)} position={[0, 0.04, 0]} receiveShadow />
      <Box s={[w, 0.3, d]} p={[0, GH - 0.15, 0]} c={PAL.ivory} />
      <mesh geometry={rbox(w - 1.2, 0.04, 0.6, 0.01)} material={glowMat("#FFF3E0", 0.8)} position={[0, GH - 0.32, -0.5]} />
      {/* storefront */}
      {/* glass with a door opening at x = w/2 - 1.5 */}
      <mesh position={[(-w / 2 + 0.3 + (w / 2 - 2.1)) / 2, 1.65, d / 2 - 0.05]} material={glassMat("#E2ECF2", 0.16)}>
        <boxGeometry args={[w / 2 - 2.1 - (-w / 2 + 0.3), 2.9, 0.04]} />
      </mesh>
      <mesh position={[w / 2 - 0.6, 1.65, d / 2 - 0.05]} material={glassMat("#E2ECF2", 0.16)}>
        <boxGeometry args={[0.6, 2.9, 0.04]} />
      </mesh>
      <Box s={[w / 2 - 2.1 - (-w / 2 + 0.3), 0.35, 0.18]} p={[(-w / 2 + 0.3 + (w / 2 - 2.1)) / 2, 0.17, d / 2 - 0.05]} c={PAL.frame} />
      {[w / 2 - 2.1, w / 2 - 0.9].map((x) => <Box key={x} s={[0.1, 2.9, 0.14]} p={[x, 1.6, d / 2 - 0.04]} c={PAL.frame} />)}
      <mesh position={[w / 2 - 1.5 + 0.55, 1.6, d / 2 + 0.25]} rotation={[0, 1.2, 0]} material={glassMat("#E2ECF2", 0.2)}>
        <boxGeometry args={[1.1, 2.7, 0.04]} />
      </mesh>
      {[-0.5, -0.1].map((u) => <Box key={u} s={[0.08, 2.9, 0.12]} p={[u * (w - 0.6), 1.75, d / 2 - 0.04]} c={PAL.frame} />)}
      <Box s={[w - 0.6, 0.08, 0.12]} p={[0, 3.18, d / 2 - 0.04]} c={PAL.frame} />
      {/* sign band (no text) + awning */}
      <Box s={[w, 0.7, 0.2]} p={[0, GH + 0.05, d / 2 + 0.02]} c={body} />
      <Box s={[w * 0.45, 0.34, 0.06]} p={[0, GH + 0.05, d / 2 + 0.14]} c={awning} />
      <mesh geometry={rbox(w - 0.4, 0.07, 1.6, 0.02)} material={std(awning, 0.85)} position={[0, 3.05, d / 2 + 0.75]} rotation={[0.28, 0, 0]} castShadow />
      {Array.from({ length: Math.round(w / 0.9) }, (_, i) => <Box key={i} s={[0.42, 0.1, 0.04]} p={[-w / 2 + 0.45 + i * 0.9, 2.82, d / 2 + 1.53]} c={i % 2 ? PAL.ivory : awning} shadow={false} />)}
      {/* upper floors */}
      {upper > 0 ? (
        <>
          <Box s={[w, upper * UH, d]} p={[0, GH + (upper * UH) / 2, 0]} c={body} r={0.05} />
          <Box s={[w + 0.35, 0.3, d + 0.35]} p={[0, H + 0.15, 0]} c={PAL.ivory} r={0.05} />
          <Windows list={wins} />
        </>
      ) : (
        <Box s={[w + 0.35, 0.3, d + 0.35]} p={[0, GH + 0.15, 0]} c={PAL.ivory} r={0.05} />
      )}
      {/* back-of-house partition with a doorway near the left wall */}
      <Box s={[w - 2.6, GH - 0.3, 0.15]} p={[1.0, (GH - 0.3) / 2, -d / 2 + 1.0]} c={kind === "coffee" ? "#C9B39A" : PAL.porcelain} />
      <Box s={[2.0, GH - 2.5, 0.15]} p={[-w / 2 + 1.3, 2.5 + (GH - 2.8) / 2, -d / 2 + 1.0]} c={PAL.porcelain} />
      {/* interiors */}
      <Instanced geometry={UNIT} material={std("#ffffff", 0.6)} count={shelves.length} colors castShadow={false} write={(i, s) => { s.matrix(composeMatrix(shelves[i].p, 0, [0.22, 0.32, 0.22])); s.color(shelves[i].c); }} />
      {kind === "grocery" ? (
        <>
          {[0, 1, 2].map((r) => <Box key={r} s={[w - 2.6, 1.9, 0.4]} p={[0, 0.95, -d / 2 + 2.0 + r * 2.0 - 0.25]} c={PAL.frameLight} />)}
          <Box s={[2.4, 0.95, 0.8]} p={[-2.0, 0.48, 1.8]} c={PAL.mintDeep} />
          <Box s={[2.5, 0.06, 0.9]} p={[-2.0, 0.98, 1.8]} c={PAL.frame} />
          <Box s={[0.14, 0.2, 0.1]} p={[SHOP_TERMINAL.grocery[0], SHOP_TERMINAL.grocery[1] + 0.06, SHOP_TERMINAL.grocery[2] - 0.12]} c={PAL.frame} />
          {/* crates outside */}
          {[-w / 2 + 1, -w / 2 + 1.9, w / 2 - 1.9, w / 2 - 1].map((x, i) => (
            <group key={i} position={[x, 0, d / 2 + 0.7]}>
              <Box s={[0.8, 0.45, 0.6]} p={[0, 0.22, 0]} c={PAL.wood} />
              <Instanced geometry={facet(0, i)} material={std(["#C9765C", "#E8C25A", "#7FA27A", "#D98A3D"][i], 0.6)} count={8} write={(k, s) => s.matrix(composeMatrix([-0.28 + (k % 4) * 0.18, 0.5, -0.12 + Math.floor(k / 4) * 0.22], k, [0.09, 0.09, 0.09]))} />
            </group>
          ))}
        </>
      ) : null}
      {kind === "coffee" ? (
        <>
          <Box s={[w - 3, 1.05, 0.8]} p={[0.6, 0.52, 1.2]} c={PAL.ivory} />
          <Box s={[w - 2.8, 0.07, 0.95]} p={[0.6, 1.08, 1.2]} c={PAL.woodDark} />
          <Box s={[0.9, 0.55, 0.55]} p={[-1.0, 1.38, 1.05]} c="#B9B4AC" />
          <Box s={[w - 2, 0.9, 0.5]} p={[0, 0.45, -d / 2 + 1.3]} c="#C9B39A" />
          <Box s={[0.12, 0.2, 0.1]} p={[SHOP_TERMINAL.coffee[0], SHOP_TERMINAL.coffee[1], SHOP_TERMINAL.coffee[2] - 0.1]} c={PAL.frame} />
        </>
      ) : null}
      {kind === "retail" ? (
        <>
          {[-1.5, 1.5].map((x) => (
            <group key={x} position={[x, 0, -0.5]}>
              <Box s={[1.6, 0.05, 0.05]} p={[0, 1.6, 0]} c={PAL.frame} />
              {Array.from({ length: 6 }, (_, k) => <Box key={k} s={[0.1, 0.9, 0.45]} p={[-0.6 + k * 0.24, 1.1, 0]} c={product[(k + seed) % product.length]} />)}
            </group>
          ))}
          <Box s={[1.4, 0.95, 0.6]} p={[0, 0.48, -2.2]} c={PAL.lavender} />
        </>
      ) : null}
      {kind === "restaurant" ? (
        <>
          {[-w / 4, w / 4].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <Box s={[1.2, 0.06, 0.8]} p={[0, 0.75, 0]} c={PAL.ivory} />
              <Box s={[0.08, 0.72, 0.08]} p={[0, 0.37, 0]} c={PAL.frame} />
              {[-0.75, 0.75].map((z) => <Box key={z} s={[0.45, 0.5, 0.45]} p={[0, 0.25, z * 0.9]} c={PAL.terracotta} />)}
            </group>
          ))}
          <mesh geometry={rbox(w - 1, 0.04, 0.04, 0.01)} material={glowMat("#FFE2B4", 1.4)} position={[0, 3.0, 0]} />
        </>
      ) : null}
    </G>
  );
};

// ----------------------------------------------------------------------------- park pavilion (roof hides people from above)
export const Pavilion: React.FC<GP> = (g) => (
  <G {...g}>
    <mesh geometry={cyl(4.0, 4.0, 0.25, 8)} material={std(PAL.paver, 0.9)} position={[0, 0.12, 0]} receiveShadow />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      return <mesh key={i} geometry={cyl(0.12, 0.14, 2.9, 8)} material={std(PAL.ivory, 0.6)} position={[Math.cos(a) * 3.4, 1.7, Math.sin(a) * 3.4]} castShadow />;
    })}
    <mesh geometry={cyl(0.6, 4.9, 1.6, 8)} material={std(PAL.lavender, 0.7)} position={[0, 4.0, 0]} castShadow receiveShadow />
    <mesh geometry={cyl(4.95, 4.95, 0.25, 8)} material={std(PAL.ivory, 0.6)} position={[0, 3.2, 0]} castShadow />
    <mesh geometry={cyl(0.25, 0.4, 0.6, 8)} material={std(PAL.ivory, 0.6)} position={[0, 5.0, 0]} />
  </G>
);
export const Playground: React.FC<GP & { t: number }> = ({ t, ...g }) => (
  <G {...g}>
    <mesh geometry={rbox(8, 0.06, 6, 0.03)} material={std("#E3C9A8", 0.95)} position={[0, 0.03, 0]} receiveShadow />
    <group position={[-2, 0, -1]}>
      <Box s={[1.4, 1.6, 1.4]} p={[0, 0.8, 0]} c={PAL.mint} r={0.08} />
      <Box s={[1.6, 0.12, 1.6]} p={[0, 1.66, 0]} c={PAL.periwinkle} />
      <mesh geometry={rbox(0.85, 0.08, 2.8, 0.03)} material={std("#E8C25A", 0.5)} position={[0, 0.85, 1.75]} rotation={[-0.55, 0, 0]} castShadow />
      <Box s={[0.2, 1.4, 0.12]} p={[-0.6, 0.9, -0.85]} c={PAL.periwinkle} />
    </group>
    <group position={[2.2, 0, -0.5]}>
      {[-1.4, 1.4].map((x) => (
        <group key={x}>
          <Box s={[0.12, 2.4, 0.12]} p={[x, 1.15, 0.55]} rot={[0.22, 0, 0]} c={PAL.lavenderDeep} />
          <Box s={[0.12, 2.4, 0.12]} p={[x, 1.15, -0.55]} rot={[-0.22, 0, 0]} c={PAL.lavenderDeep} />
        </group>
      ))}
      <Box s={[3.0, 0.12, 0.12]} p={[0, 2.3, 0]} c={PAL.lavenderDeep} />
      {[-0.65, 0.65].map((x, i) => (
        <group key={x} position={[x, 2.3, 0]} rotation={[0.3 * Math.sin(t * (Math.PI * 2 / 3) + i * 1.7), 0, 0]}>
          <Box s={[0.02, 1.7, 0.02]} p={[-0.2, -0.85, 0]} c="#B9B4AC" shadow={false} />
          <Box s={[0.02, 1.7, 0.02]} p={[0.2, -0.85, 0]} c="#B9B4AC" shadow={false} />
          <Box s={[0.5, 0.05, 0.22]} p={[0, -1.7, 0]} c={PAL.terracotta} />
        </group>
      ))}
    </group>
    <group position={[0.5, 0, 2.0]}>
      <Box s={[2.4, 0.25, 1.6]} p={[0, 0.12, 0]} c={PAL.wood} />
      <Box s={[2.1, 0.06, 1.3]} p={[0, 0.25, 0]} c="#EEDFB8" />
    </group>
  </G>
);
