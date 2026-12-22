import React, { useMemo } from "react";
import * as THREE from "three";
import { cyl, facet, rbox } from "../engine/geometry";
import { Instanced } from "../engine/Instanced";
import { composeMatrix, type V3 } from "../engine/math";
import { mulberry32, range } from "../engine/rng";
import { Box, glassMat, glowMat, std } from "../assets/props";
import { Car } from "../assets/Vehicles";
import { Bench, LayerTree } from "../things/env";
import { Apartments, BusStop, Fence, FlowerBox, Hedge, Office, Pavilion, Planter, Playground, Shop, SHOP_TERMINAL, Signal, StreetLamp, Townhouse, Windows, facadeWindows, type ShopKind } from "./arch";
import { PAL } from "./palette";

/**
 * One interconnected miniature neighbourhood (metres; people ≈ 1.95 m).
 * Avenue runs along X (road |z| < 4, sidewalks to |z| 7.5). North of it: shops (x < 0) and offices (x > 0),
 * split by a service street at |x| < 4. South: homes (x < 0), a pedestrian lane (|x| < 2.4) and the park (x > 3).
 */
export const L = {
  roadHalf: 4,
  walkOut: 7.5,
  shops: [
    { kind: "coffee" as ShopKind, x: -9.5, w: 9, d: 10, upper: 2, body: "#C9B6E0", awning: "#7E8FD0", seed: 3 },
    { kind: "grocery" as ShopKind, x: -21, w: 12, d: 11, upper: 1, body: PAL.mint, awning: "#6E9A7A", seed: 5 },
    { kind: "retail" as ShopKind, x: -31, w: 7, d: 10, upper: 2, body: PAL.brick, awning: PAL.ivory, seed: 7 },
    { kind: "restaurant" as ShopKind, x: -39.5, w: 9, d: 10, upper: 3, body: PAL.sand, awning: PAL.terracotta, seed: 9 },
  ],
  shopFront: -8,
  home: { x0: -18, x1: -4, z0: 8, z1: 18 },
  homeWindow: { z0: 9.6, z1: 14.6, y0: 0.75, y1: 2.95 },
  homeDoor: [-3.6, 0, 16.0] as V3,
  desk: [-4.85, 0, 12.1] as V3,
  chair: [-5.6, 0, 12.1] as V3,
  playground: [10, 0, 13.5] as V3,
  pavilion: [13, 0, 22] as V3,
  pond: [31, 0, 19] as V3,
  busStop: [26, 0.15, 6.0] as V3,
};
/** World-space payment terminals. */
const shopWorld = (i: number, p: V3): V3 => [L.shops[i].x + p[0], 0.15 + p[1], L.shopFront - L.shops[i].d / 2 + p[2]];
export const TERMINAL = { coffee: shopWorld(0, SHOP_TERMINAL.coffee), grocery: shopWorld(1, SHOP_TERMINAL.grocery) };
/** Shop-local → world for shop index i (0 coffee, 1 grocery, 2 retail, 3 restaurant). */
export const shopPt = (i: number, x: number, z: number, y = 0): V3 => shopWorld(i, [x, y, z]);
export const POND_R = 6.6;
export const LOCKER: V3 = [11.2, 0.15, -9.6];
export const PARK_PATHS: V3[][] = [
  [[2.4, 0, 16.5], [8, 0, 17.6], [13, 0, 22]],
  [[13, 0, 22], [20, 0, 26.5], [27, 0, 31], [33, 0, 31.5], [39, 0, 26], [40, 0, 20], [34, 0, 12], [24, 0, 10.5], [13, 0, 10], [4, 0, 9.6]],
  [[27, 0, 31], [26, 0, 38], [20, 0, 43]],
];

// ----------------------------------------------------------------------------- streets
const Streets: React.FC = () => {
  const dash = useMemo(() => {
    const out: V3[] = [];
    for (let x = -70; x < 70; x += 4) if (Math.abs(x) > 6) out.push([x, 0.025, 0]);
    return out;
  }, []);
  const joints = useMemo(() => {
    const out: { p: V3; ry: number; len: number }[] = [];
    for (let x = -70; x < 70; x += 1.6) {
      if (Math.abs(x) < 4.2) continue;
      out.push({ p: [x, 0.165, 5.75], ry: 0, len: 3.4 });
      out.push({ p: [x, 0.165, -5.75], ry: 0, len: 3.4 });
    }
    return out;
  }, []);
  const zebra = useMemo(() => {
    const out: { p: V3; s: V3 }[] = [];
    for (let k = 0; k < 7; k++) out.push({ p: [7.5, 0.03, -3.3 + k * 1.1], s: [2.6, 0.02, 0.55] });
    for (let k = 0; k < 7; k++) out.push({ p: [-3.3 + k * 1.1, 0.03, -9.2], s: [0.55, 0.02, 2.6] });
    for (let k = 0; k < 7; k++) out.push({ p: [-7.5, 0.03, -3.3 + k * 1.1], s: [2.6, 0.02, 0.55] });
    return out;
  }, []);
  const unit = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return (
    <group>
      {/* ground beyond the neighbourhood */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#C7CCB6" roughness={1} />
      </mesh>
      {/* avenue + service street */}
      <mesh geometry={rbox(160, 0.1, 8, 0.02)} material={std(PAL.asphalt, 0.92)} position={[0, 0.0, 0]} receiveShadow />
      <mesh geometry={rbox(8, 0.1, 80, 0.02)} material={std(PAL.asphalt, 0.92)} position={[0, 0.0, -47.5]} receiveShadow />
      {/* bike lanes */}
      {[3.35, -3.35].map((z) => <mesh key={z} geometry={rbox(160, 0.02, 1.1, 0.005)} material={std("#A9C4B4", 0.9)} position={[0, 0.055, z]} receiveShadow />)}
      <Instanced geometry={unit} material={std("#F2EEE6", 0.7)} count={dash.length} castShadow={false} write={(i, s) => s.matrix(composeMatrix(dash[i], 0, [2.0, 0.02, 0.14]))} />
      {[2.75, -2.75].map((z) => <mesh key={z} geometry={rbox(160, 0.02, 0.1, 0.005)} material={std("#F2EEE6", 0.7)} position={[0, 0.055, z]} />)}
      <Instanced geometry={unit} material={std("#F4F1EA", 0.6)} count={zebra.length} castShadow={false} write={(i, s) => s.matrix(composeMatrix(zebra[i].p, 0, zebra[i].s))} />
      {/* sidewalks + curbs */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={rbox(160, 0.3, 3.5, 0.03)} material={std(PAL.paver, 0.9)} position={[0, 0.0, s * 5.75]} receiveShadow />
          <mesh geometry={rbox(160, 0.32, 0.22, 0.04)} material={std(PAL.curb, 0.8)} position={[0, 0.0, s * 4.08]} receiveShadow />
        </group>
      ))}
      <Instanced geometry={unit} material={std("#BDB4A6", 0.9)} count={joints.length} castShadow={false} write={(i, s) => s.matrix(composeMatrix(joints[i].p, joints[i].ry, [0.04, 0.01, joints[i].len]))} />
      {/* service-street sidewalks */}
      {[1, -1].map((s) => <mesh key={s} geometry={rbox(2.6, 0.3, 80, 0.03)} material={std(PAL.paver, 0.9)} position={[s * 5.3, 0, -47.5]} receiveShadow />)}
      {/* pedestrian lane south */}
      <mesh geometry={rbox(5.4, 0.14, 40, 0.02)} material={std("#DCCFB8", 0.9)} position={[0.3, 0.02, 27.5]} receiveShadow />
      {Array.from({ length: 24 }, (_, i) => <Box key={i} s={[5.3, 0.01, 0.05]} p={[0.3, 0.095, 8.2 + i * 1.6]} c="#C9BBA2" shadow={false} />)}
      {/* furniture */}
      {[-46, -34, -22, -10, 10, 22, 34, 46].map((x) => (
        <group key={x}>
          <StreetLamp position={[x, 0.15, 4.6]} rotationY={Math.PI / 2} />
          <StreetLamp position={[x + 6, 0.15, -4.6]} rotationY={-Math.PI / 2} />
        </group>
      ))}
      <Signal position={[4.7, 0.15, 4.7]} rotationY={-Math.PI / 2} />
      <Signal position={[-4.7, 0.15, -4.7]} rotationY={Math.PI / 2} />
      <Signal position={[4.7, 0.15, -4.7]} rotationY={Math.PI} state="go" />
      <Signal position={[-4.7, 0.15, 4.7]} rotationY={0} state="go" />
      <BusStop position={L.busStop} rotationY={Math.PI} />
      {[-40, -28, -16, 16, 40].map((x, i) => <Planter key={x} p={[x, 0.15, -7.0]} s={0.9 + (i % 2) * 0.15} c={i % 2 ? PAL.green : PAL.mintDeep} />)}
      {/* parked cars on the service street */}
      <Car position={[2.4, 0, -16]} heading={-Math.PI / 2} color="#9FB3C8" lights={0} />
      <Car position={[2.4, 0, -23]} heading={-Math.PI / 2} color="#E9E4DA" lights={0} />
      <Car position={[-2.4, 0, -19]} heading={Math.PI / 2} color="#7A8C7E" lights={0} />
      <Car position={[-2.4, 0, -30]} heading={Math.PI / 2} color="#C9B6E0" lights={0} />
    </group>
  );
};

// ----------------------------------------------------------------------------- the home where the story starts (ground-floor room open to the lane)
export const HomeBuilding: React.FC<{ t: number; laptop?: number; lamp?: number; door?: number }> = ({ laptop = 1, lamp = 1, door = 0 }) => {
  const { x0, x1, z0, z1 } = L.home;
  const w = x1 - x0;
  const d = z1 - z0;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const W = L.homeWindow;
  const wall = "#E7DCCB";
  const GH = 3.2;
  const lobbyWins = useMemo(() => facadeWindows(w - 6, d, 2, [1.6], 3, 1.2, 1.8, 11, 0.5), [w, d]);
  return (
    <group>
      <Apartments position={[cx, 0, cz]} rotationY={Math.PI} w={w} d={d} floors={4} body="#D9C6B4" accent={PAL.lavender} seed={13} />
      {/* ground floor: solid west part */}
      <Box s={[w - 5.3, GH, d]} p={[x0 + (w - 5.3) / 2, GH / 2, cz]} c={wall} />
      <group position={[x0 + (w - 6) / 2 + 0.3, 0, cz]}>
        <Windows list={lobbyWins} />
      </group>
      {/* the room: north + south + back walls, floor, ceiling */}
      <Box s={[5.3, GH, 0.25]} p={[x1 - 2.65, GH / 2, z0 + 0.12]} c={wall} />
      <Box s={[5.3, GH, 0.25]} p={[x1 - 2.65, GH / 2, z1 - 0.12]} c={wall} />
      <mesh geometry={rbox(5.3, 0.06, d, 0.01)} material={std("#B48E6A", 0.7)} position={[x1 - 2.65, 0.03, cz]} receiveShadow />
      <Box s={[0.2, GH, d]} p={[x1 - 5.3, GH / 2, cz]} c="#EDE4D6" />
      {/* east wall around window and door */}
      <Box s={[0.3, GH, W.z0 - z0]} p={[x1, GH / 2, (z0 + W.z0) / 2]} c={wall} />
      <Box s={[0.3, W.y0, W.z1 - W.z0]} p={[x1, W.y0 / 2, (W.z0 + W.z1) / 2]} c={wall} />
      <Box s={[0.3, GH - W.y1, W.z1 - W.z0]} p={[x1, (W.y1 + GH) / 2, (W.z0 + W.z1) / 2]} c={wall} />
      <Box s={[0.3, GH, 15.4 - W.z1]} p={[x1, GH / 2, (W.z1 + 15.4) / 2]} c={wall} />
      <Box s={[0.3, GH - 2.45, 1.2]} p={[x1, (2.45 + GH) / 2, 16.0]} c={wall} />
      <Box s={[0.3, GH, z1 - 16.6]} p={[x1, GH / 2, (16.6 + z1) / 2]} c={wall} />
      {/* window frame (thin, clear glass) */}
      <Box s={[0.14, 0.1, W.z1 - W.z0]} p={[x1 + 0.05, W.y0, (W.z0 + W.z1) / 2]} c={PAL.frame} />
      <Box s={[0.14, 0.1, W.z1 - W.z0]} p={[x1 + 0.05, W.y1, (W.z0 + W.z1) / 2]} c={PAL.frame} />
      {[W.z0, W.z1].map((z) => <Box key={z} s={[0.14, W.y1 - W.y0, 0.1]} p={[x1 + 0.05, (W.y0 + W.y1) / 2, z]} c={PAL.frame} />)}
      <mesh position={[x1 + 0.05, (W.y0 + W.y1) / 2, (W.z0 + W.z1) / 2]} rotation={[0, Math.PI / 2, 0]} material={glassMat("#E6EEF4", 0.07)}>
        <planeGeometry args={[W.z1 - W.z0, W.y1 - W.y0]} />
      </mesh>
      <Box s={[0.5, 0.08, W.z1 - W.z0 + 0.3]} p={[x1 + 0.2, W.y0 - 0.05, (W.z0 + W.z1) / 2]} c={PAL.ivory} />
      {/* door + canopy + step */}
      <group position={[x1 + 0.02, 0, 15.45]} rotation={[0, 1.35 * door, 0]}>
        <Box s={[0.12, 2.35, 1.1]} p={[0, 1.2, 0.55]} c={PAL.periwinkle} />
      </group>
      <Box s={[1.4, 0.12, 2.0]} p={[x1 + 0.6, 2.75, 16.0]} c={PAL.ivory} />
      <Box s={[1.2, 0.15, 1.6]} p={[x1 + 0.6, 0.07, 16.0]} c={PAL.stone} />
      <FlowerBox p={[x1 + 0.45, 0, 17.3]} w={1.1} ry={Math.PI / 2} />
      {/* interior: desk, chair, laptop, lamp, shelves, clock, sofa, rug, frames, plant */}
      <group>
        <Box s={[0.75, 0.06, 1.7]} p={[L.desk[0], 0.76, L.desk[2]]} c={PAL.wood} />
        {[[-0.32, -0.78], [0.32, -0.78], [-0.32, 0.78], [0.32, 0.78]].map(([a, b], i) => <Box key={i} s={[0.05, 0.74, 0.05]} p={[L.desk[0] + a, 0.37, L.desk[2] + b]} c={PAL.frame} r={0.01} />)}
        <Box s={[0.5, 0.08, 0.5]} p={[L.chair[0] - 0.1, 0.5, L.chair[2]]} c={PAL.slate} />
        <Box s={[0.08, 0.6, 0.5]} p={[L.chair[0] - 0.38, 0.85, L.chair[2]]} c={PAL.slate} />
        <mesh geometry={cyl(0.03, 0.03, 0.46, 6)} material={std(PAL.frame)} position={[L.chair[0] - 0.1, 0.24, L.chair[2]]} />
        {/* laptop: base + hinged screen facing the sitter */}
        <Box s={[0.36, 0.02, 0.5]} p={[L.desk[0] - 0.05, 0.8, L.desk[2] + 0.25]} c="#B9BCC6" r={0.01} />
        <group position={[L.desk[0] + 0.13, 0.81, L.desk[2] + 0.25]} rotation={[0, 0, (1.3 * laptop)]}>
          <Box s={[0.02, 0.34, 0.5]} p={[0, 0.17, 0]} c="#B9BCC6" r={0.01} />
          <mesh geometry={rbox(0.005, 0.3, 0.45, 0.003)} material={glowMat("#DCE3F4", 0.2 + 1.0 * laptop)} position={[-0.012, 0.17, 0]} />
        </group>
        {/* paperwork, calculator, mug */}
        {[0, 1, 2].map((k) => <Box key={k} s={[0.3, 0.006, 0.22]} p={[L.desk[0] - 0.08 + k * 0.02, 0.795 + k * 0.006, L.desk[2] - 0.38 - k * 0.04]} rot={[0, k * 0.15, 0]} c="#F7F4EE" shadow={false} />)}
        <Box s={[0.16, 0.025, 0.11]} p={[L.desk[0] - 0.05, 0.8, L.desk[2] - 0.7]} c={PAL.frame} r={0.008} />
        <Box s={[0.13, 0.005, 0.03]} p={[L.desk[0] - 0.05, 0.815, L.desk[2] - 0.68]} c="#BFD2C4" shadow={false} />
        <mesh geometry={cyl(0.045, 0.04, 0.1, 10)} material={std(PAL.lavender, 0.5)} position={[L.desk[0] + 0.2, 0.84, L.desk[2] - 0.55]} />
        <group position={[L.desk[0] + 0.2, 0.79, L.desk[2] + 0.72]}>
          <mesh geometry={cyl(0.08, 0.09, 0.03, 10)} material={std(PAL.frame)} />
          <mesh geometry={cyl(0.012, 0.012, 0.45, 6)} material={std(PAL.frame)} position={[0, 0.23, 0]} />
          <mesh geometry={cyl(0.06, 0.13, 0.14, 10)} material={std(PAL.ivory, 0.5, 0, "#FFE2B4", 0.6 * lamp)} position={[-0.05, 0.47, 0]} />
        </group>
        {/* back wall: shelves, clock, frames */}
        <group position={[x1 - 5.15, 0, 12.5]}>
          {[0.9, 1.5, 2.1].map((y) => (
            <group key={y}>
              <Box s={[0.3, 0.05, 1.6]} p={[0, y, 1.2]} c={PAL.wood} />
              {Array.from({ length: 6 }, (_, k) => <Box key={k} s={[0.2, 0.28, 0.08]} p={[0, y + 0.17, 0.6 + k * 0.2]} c={["#8E9CD8", "#C48D72", "#7FA27A", "#E8C25A", "#F2EEE6", "#B7AEDA"][(k + y * 10) % 6 | 0]} />)}
            </group>
          ))}
          <group position={[0.12, 2.3, -1.4]} rotation={[0, Math.PI / 2, 0]}>
            <mesh geometry={cyl(0.26, 0.26, 0.05, 24)} material={std(PAL.ivory, 0.5)} rotation={[Math.PI / 2, 0, 0]} />
            <Box s={[0.03, 0.18, 0.01]} p={[0, 0.07, 0.03]} c={PAL.frame} shadow={false} />
            <Box s={[0.13, 0.025, 0.01]} p={[0.05, 0, 0.03]} c={PAL.frame} shadow={false} />
          </group>
          {[[-0.4, 1.6, 0.5, 0.4, "#9DB4C8"], [-2.4, 1.7, 0.6, 0.45, "#C9A3B8"]].map(([z, y, ww, hh, c], i) => (
            <group key={i} position={[0.12, y as number, z as number]} rotation={[0, Math.PI / 2, 0]}>
              <Box s={[ww as number, hh as number, 0.03]} c={PAL.frame} />
              <Box s={[(ww as number) - 0.08, (hh as number) - 0.08, 0.01]} p={[0, 0, 0.02]} c={c as string} shadow={false} />
            </group>
          ))}
        </group>
        <group position={[x1 - 3.6, 0, 9.3]}>
          <Box s={[2.2, 0.45, 0.85]} p={[0, 0.3, 0]} c="#9AA6C8" />
          <Box s={[2.2, 0.55, 0.2]} p={[0, 0.7, -0.35]} c="#9AA6C8" />
        </group>
        <mesh geometry={rbox(2.6, 0.02, 2.0, 0.01)} material={std("#D9CBB5", 0.95)} position={[x1 - 2.4, 0.07, 12.3]} receiveShadow />
        <group position={[x1 - 0.6, 0, 9.2]}>
          <Box s={[0.4, 0.45, 0.4]} p={[0, 0.22, 0]} c={PAL.terracotta} />
          <mesh geometry={facet(0, 5)} material={std(PAL.green, 0.85)} position={[0, 0.85, 0]} scale={0.38} castShadow />
        </group>
        <pointLight position={[x1 - 2.2, 2.7, 12.4]} color="#FFE0B8" intensity={5 * lamp} distance={7} decay={2} />
      </group>
      {/* garden strip along the lane */}
      <Hedge p={[x1 + 1.0, 0, 9.0]} s={[0.5, 0.6, 1.6]} />
      <Hedge p={[x1 + 1.0, 0, 17.6]} s={[0.5, 0.6, 0.8]} />
    </group>
  );
};

// ----------------------------------------------------------------------------- park
export const ParkArea: React.FC<{ t: number }> = ({ t }) => {
  const r = useMemo(() => mulberry32(31), []);
  const flowers = useMemo(() => {
    const out: { p: V3; c: string }[] = [];
    const rr = mulberry32(17);
    const beds: [number, number, number][] = [[18, 15, 2.2], [17, 30.5, 2.0], [12, 31, 2.2], [43, 34, 2.4], [6, 24, 1.8], [42, 30, 2.0]];
    for (const [bx, bz, br] of beds) for (let i = 0; i < 70; i++) {
      const a = rr() * Math.PI * 2;
      const d = Math.sqrt(rr()) * br;
      out.push({ p: [bx + Math.cos(a) * d, 0.12, bz + Math.sin(a) * d], c: ["#E8C25A", "#F4F1EA", "#E3889A", "#B7AEDA", "#8E9CD8"][Math.floor(rr() * 5)] });
    }
    return out;
  }, []);
  const tufts = useMemo(() => {
    const rr = mulberry32(19);
    return Array.from({ length: 300 }, () => [range(rr, 4, 47), range(rr, 9, 46), rr() * 6] as V3);
  }, []);
  const trees = useMemo(() => {
    const out: { p: V3; s: number; c: string; seed: number }[] = [];
    const spots: [number, number][] = [[5, 30], [8, 38], [14, 44], [30, 44], [42, 42], [46, 30], [46, 14], [28, 13.5], [16, 34], [36, 37], [44, 22], [20, 19.5], [3.8, 27.5], [33, 27]];
    spots.forEach(([x, z], i) => out.push({ p: [x, 0, z], s: range(r, 1.0, 1.5), c: [PAL.green, PAL.greenDeep, "#93B57A", PAL.mintDeep][i % 4], seed: i * 1.7 }));
    return out;
  }, [r]);
  const geo = useMemo(() => rbox(0.1, 0.12, 0.1, 0.03), []);
  const tg = useMemo(() => rbox(0.16, 0.1, 0.16, 0.04), []);
  return (
    <group>
      <mesh geometry={rbox(45, 0.2, 39, 0.1)} material={std("#9DBB86", 0.95)} position={[25.5, 0.0, 27]} receiveShadow />
      {PARK_PATHS.map((path, k) =>
        path.slice(1).map((b, i) => {
          const a = path[i];
          const dx = b[0] - a[0];
          const dz = b[2] - a[2];
          return <mesh key={`${k}-${i}`} geometry={rbox(Math.hypot(dx, dz) + 1.9, 0.06, 2.1, 0.03)} material={std("#E2D4B8", 0.95)} position={[(a[0] + b[0]) / 2, 0.11, (a[2] + b[2]) / 2]} rotation={[0, -Math.atan2(dz, dx), 0]} receiveShadow />;
        }),
      )}
      <Instanced geometry={tg} material={std("#86AA74", 0.95)} count={tufts.length} castShadow={false} write={(i, s) => s.matrix(composeMatrix([tufts[i][0], 0.12, tufts[i][1]], tufts[i][2]))} />
      <Instanced geometry={geo} material={std("#ffffff", 0.7)} count={flowers.length} colors castShadow={false} write={(i, s) => { s.matrix(composeMatrix(flowers[i].p, i)); s.color(flowers[i].c); }} />
      {trees.map((tr, i) => <LayerTree key={i} position={tr.p} s={tr.s} c={tr.c} t={t * ((18 * Math.PI) / 54)} seed={tr.seed} />)}
      <Playground position={L.playground} t={t} />
      <Pavilion position={L.pavilion} />
      {/* pond with rim */}
      <mesh position={[L.pond[0], 0.13, L.pond[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.2, 10]} />
        <meshStandardMaterial color="#9CB7CC" roughness={0.08} metalness={0.25} />
      </mesh>
      <mesh geometry={cyl(4.6, 4.6, 0.18, 10)} material={std(PAL.stone, 0.8)} position={[L.pond[0], 0.05, L.pond[2]]} receiveShadow />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <mesh key={i} geometry={rbox(2.75, 0.06, 1.5, 0.03)} material={std("#E2D4B8", 0.95)} position={[L.pond[0] + Math.cos(a) * POND_R, 0.11, L.pond[2] + Math.sin(a) * POND_R]} rotation={[0, -a + Math.PI / 2, 0]} receiveShadow />;
      })}
      {/* benches */}
      <Bench position={[6.5, 0.1, 11.2]} />
      <Bench position={[8, 0.1, 29]} rotationY={0.6} />
      <Bench position={[30.5, 0.1, 34.2]} rotationY={0.3} />
      <Bench position={[37, 0.1, 11.4]} />
      {/* low hedges along the avenue edge of the park */}
      <Hedge p={[25, 0.1, 8.0]} s={[40, 0.55, 0.5]} />
      <Fence from={[3.3, 0.1, 7.75]} to={[47, 0.1, 7.75]} c={PAL.frame} h={0.6} />
    </group>
  );
};

// ----------------------------------------------------------------------------- plaza in front of the offices
const Plaza: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh geometry={rbox(26, 0.25, 16, 0.03)} material={std("#D9D2C4", 0.9)} position={[33, 0.0, -15.8]} receiveShadow />
    {Array.from({ length: 12 }, (_, i) => <Box key={i} s={[0.05, 0.01, 16]} p={[21 + i * 2.2, 0.13, -15.8]} c="#C5BCAD" shadow={false} />)}
    <group position={[30, 0, -15]}>
      <mesh geometry={cyl(2.6, 2.6, 0.5, 20)} material={std(PAL.stone, 0.7)} position={[0, 0.25, 0]} castShadow receiveShadow />
      <mesh geometry={cyl(2.35, 2.35, 0.05, 20)} material={std("#A9C6D8", 0.1, 0.2)} position={[0, 0.48, 0]} />
      <mesh geometry={cyl(0.3, 0.45, 1.2, 10)} material={std(PAL.ivory, 0.5)} position={[0, 0.9, 0]} />
      {[0, 1, 2].map((k) => {
        const u = (t * 0.5 + k / 3) % 1;
        return <mesh key={k} geometry={cyl(1, 1, 0.01, 20)} material={glassMat("#FFFFFF", Math.round(30 * (1 - u)) / 100)} position={[0, 0.52, 0]} scale={[0.3 + u * 1.6, 1, 0.3 + u * 1.6]} />;
      })}
    </group>
    {[[24, -11], [40, -11], [24, -20], [42, -20]].map(([x, z], i) => <Planter key={i} p={[x, 0.12, z]} s={1.05} t={t} c={i % 2 ? PAL.green : PAL.mintDeep} />)}
    <Bench position={[35.5, 0.12, -11.2]} />
    <Bench position={[26, 0.12, -19.5]} rotationY={Math.PI} />
  </group>
);

/** Distant low-contrast blocks so the horizon reads as more city, fading into the porcelain atmosphere. */
const Context: React.FC = () => {
  const blocks = useMemo(() => {
    const r = mulberry32(77);
    const out: { p: V3; s: V3; c: string }[] = [];
    for (let i = 0; i < 46; i++) {
      const side = i % 3;
      const x = side === 0 ? range(r, -90, 90) : side === 1 ? range(r, -95, -55) : range(r, 55, 95);
      const z = side === 0 ? range(r, -95, -48) : range(r, -60, 70);
      if (Math.abs(z) < 14 && Math.abs(x) > 50) continue;
      out.push({ p: [x, 0, z], s: [range(r, 7, 14), range(r, 6, 22), range(r, 7, 14)], c: [PAL.porcelain, PAL.stone, "#D8D2E4", "#DCE3DC", PAL.sand][i % 5] });
    }
    return out;
  }, []);
  const g = useMemo(() => {
    const b = new THREE.BoxGeometry(1, 1, 1);
    b.translate(0, 0.5, 0);
    return b;
  }, []);
  return <Instanced geometry={g} material={std("#ffffff", 0.85)} count={blocks.length} colors write={(i, s) => { s.matrix(composeMatrix(blocks[i].p, 0, blocks[i].s)); s.color(blocks[i].c); }} />;
};

/** Arcade buildings bridging the avenue at both ends: traffic and pedestrians wrap inside them, unseen. */
const Gateway: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, 0]}>
    {[1, -1].map((s) => <Box key={s} s={[16, 14, 6]} p={[0, 7, s * 10.5]} c={PAL.stone} />)}
    <Box s={[16, 8.5, 15.2]} p={[0, 9.75, 0]} c={PAL.porcelain} />
    <Box s={[16.4, 0.4, 27.4]} p={[0, 14.2, 0]} c={PAL.ivory} />
    <mesh geometry={rbox(15.6, 5.4, 15.1, 0.02)} material={std("#1E1E24", 1)} position={[0, 2.7, 0]} />
  </group>
);

export const World: React.FC<{ t: number; laptop?: number; lamp?: number; door?: number }> = ({ t, laptop, lamp, door }) => (
  <group>
    <Streets />
    <Context />
    <Gateway x={-74} />
    <Gateway x={74} />
    {/* commercial row */}
    {L.shops.map((s) => <Shop key={s.kind} kind={s.kind} position={[s.x, 0.15, L.shopFront - s.d / 2]} w={s.w} d={s.d} upper={s.upper} body={s.body} awning={s.awning} seed={s.seed} />)}
    <Townhouse position={[-50, 0.15, -14]} w={7} d={10} floors={3} body={PAL.brick} roof="flat" seed={2} garden={false} />
    {/* café terrace */}
    {[-12.5, -9.5, -6.5].map((x) => (
      <group key={x} position={[x, 0.15, -6.95]}>
        <mesh geometry={cyl(0.38, 0.38, 0.04, 16)} material={std(PAL.ivory, 0.5)} position={[0, 0.74, 0]} castShadow />
        <mesh geometry={cyl(0.04, 0.05, 0.72, 6)} material={std(PAL.frame)} position={[0, 0.37, 0]} />
        <mesh geometry={cyl(0.03, 0.03, 2.3, 6)} material={std(PAL.frame)} position={[0, 1.15, 0]} />
        <mesh geometry={cyl(0.05, 1.25, 0.45, 8)} material={std(x === -9.5 ? PAL.lavender : PAL.ivory, 0.8)} position={[0, 2.35, 0]} castShadow />
        {[-0.6, 0.6].map((dx) => (
          <group key={dx} position={[dx, 0, 0]}>
            <Box s={[0.4, 0.05, 0.4]} p={[0, 0.46, 0]} c={PAL.woodDark} />
            <Box s={[0.05, 0.45, 0.4]} p={[dx > 0 ? 0.19 : -0.19, 0.7, 0]} c={PAL.woodDark} />
          </group>
        ))}
      </group>
    ))}
    {/* workplaces */}
    <Office position={[12, 0.15, -17]} w={14} d={14} floors={6} seed={1} tint="#A3B0D0" />
    <Office position={[34, 0.15, -30]} w={18} d={12} floors={8} seed={2} tint="#B3AFD6" crown={PAL.porcelain} />
    <Office position={[52, 0.15, -18]} w={10} d={12} floors={4} seed={3} tint="#A9C2C2" />
    <Plaza t={t} />
    {/* parcel locker by Office A's door */}
    <group position={LOCKER}>
      <Box s={[1.4, 2.0, 0.6]} p={[0, 1.0, 0]} c={PAL.periwinkle} />
      {Array.from({ length: 6 }, (_, i) => <Box key={i} s={[0.6, 0.55, 0.04]} p={[-0.33 + (i % 2) * 0.66, 0.45 + Math.floor(i / 2) * 0.62, 0.31]} c={PAL.ivory} shadow={false} />)}
    </group>
    {/* homes */}
    <HomeBuilding t={t} laptop={laptop} lamp={lamp} door={door} />
    <Townhouse position={[-22.5, 0.15, 15.5]} rotationY={Math.PI} w={6} d={8} floors={3} body="#D8C3D6" seed={4} />
    <Townhouse position={[-29, 0.15, 15.5]} rotationY={Math.PI} w={6.5} d={8} floors={3} body={PAL.brick} roof="mansard" seed={6} door={PAL.mintDeep} />
    <Townhouse position={[-35.5, 0.15, 15.5]} rotationY={Math.PI} w={6} d={8} floors={2} body="#E6D9BE" seed={8} roofC="#7A6E6A" />
    <Townhouse position={[-42, 0.15, 15.5]} rotationY={Math.PI} w={6.5} d={8} floors={3} body="#B9CBD8" roof="flat" seed={10} door={PAL.terracotta} />
    <Townhouse position={[-10, 0.15, 25.5]} rotationY={Math.PI / 2} w={6.5} d={8} floors={3} body="#E2CDB8" seed={12} />
    <Townhouse position={[-10, 0.15, 33]} rotationY={Math.PI / 2} w={6.5} d={8} floors={2} body="#C9D6C4" roof="mansard" seed={14} door={PAL.lavenderDeep} />
    <Townhouse position={[-10, 0.15, 40.5]} rotationY={Math.PI / 2} w={6.5} d={8} floors={3} body={PAL.brick} seed={16} />
    <ParkArea t={t} />
  </group>
);
