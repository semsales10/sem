/**
 * UrbanDistrict + UrbanBlock + CityLevelOfDetail.
 * Ground planes (carriageways, curbs, sidewalks, markings, crossings), the eight detailed blocks around
 * Market Street, semi-detailed blocks behind them, and an instanced skyline (procedural facade shader)
 * that carries the city to the horizon so its edges are never seen.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Instanced } from "../three/engine/Instanced";
import { composeMatrix } from "../three/engine/math";
import { rbox, unitBoxBase } from "../three/engine/geometry";
import { mulberry32, range } from "../three/engine/rng";
import { facadeMaterial } from "../three/world/facade";
import { std } from "../three/assets/props";
import { block, C, ROAD_HALF, STREET_W, XN, ZE, type V3 } from "./core";
import { CommercialBuilding, OfficeBuilding, ResidentialBuilding, Townhouses, ParkBlock, PlazaBlock, MixedUse } from "./buildings";

const UNIT = new THREE.BoxGeometry(1, 1, 1);
const X0 = -420, X1 = 420, Z0 = -520, Z1 = 160;

// ----------------------------------------------------------------------------- ground
const Ground: React.FC = () => {
  const roads = useMemo(() => {
    const out: { p: V3; s: V3 }[] = [];
    for (const z of ZE) out.push({ p: [(X0 + X1) / 2, 0.02, z], s: [X1 - X0, 0.04, ROAD_HALF * 2] });
    for (const x of XN) out.push({ p: [x, 0.021, (Z0 + Z1) / 2], s: [ROAD_HALF * 2, 0.04, Z1 - Z0] });
    // extend the grid with the same pitch beyond the named streets
    for (let z = ZE[ZE.length - 1] - 44; z > Z0; z -= 44) out.push({ p: [(X0 + X1) / 2, 0.02, z], s: [X1 - X0, 0.04, ROAD_HALF * 2] });
    for (let x = XN[XN.length - 1] + 48; x < X1; x += 48) out.push({ p: [x, 0.021, (Z0 + Z1) / 2], s: [ROAD_HALF * 2, 0.04, Z1 - Z0] });
    for (let x = XN[0] - 48; x > X0; x -= 48) out.push({ p: [x, 0.021, (Z0 + Z1) / 2], s: [ROAD_HALF * 2, 0.04, Z1 - Z0] });
    return out;
  }, []);
  // curbs: a raised strip each side of every street, broken at intersections (detailed area only)
  const curbs = useMemo(() => {
    const out: { p: V3; s: V3 }[] = [];
    const zs = ZE, xs = XN;
    for (const z of zs) for (let i = 0; i < xs.length - 1; i++) for (const sd of [-1, 1]) {
      const a = xs[i] + ROAD_HALF + 0.1, b = xs[i + 1] - ROAD_HALF - 0.1;
      out.push({ p: [(a + b) / 2, 0.07, z + sd * (ROAD_HALF + 0.12)], s: [b - a, 0.14, 0.24] });
    }
    for (const x of xs) for (let j = 0; j < zs.length - 1; j++) for (const sd of [-1, 1]) {
      const a = zs[j + 1] + ROAD_HALF + 0.1, b = zs[j] - ROAD_HALF - 0.1;
      out.push({ p: [x + sd * (ROAD_HALF + 0.12), 0.07, (a + b) / 2], s: [0.24, 0.14, b - a] });
    }
    return out;
  }, []);
  // centre-line dashes and crossings
  const marks = useMemo(() => {
    const dash: { p: V3; s: V3 }[] = [];
    const zebra: { p: V3; s: V3 }[] = [];
    const stop: { p: V3; s: V3 }[] = [];
    for (const z of ZE.slice(0, 5)) for (let i = 0; i < XN.length - 1; i++) for (let x = XN[i] + 9; x < XN[i + 1] - 9; x += 4.5) dash.push({ p: [x, 0.045, z], s: [2.2, 0.01, 0.14] });
    for (const x of XN) for (let j = 0; j < 5; j++) for (let z = ZE[j + 1] + 9; z < ZE[j] - 9; z += 4.5) dash.push({ p: [x, 0.046, z], s: [0.14, 0.01, 2.2] });
    for (const z of ZE.slice(0, 4)) for (const x of XN.slice(2, 8)) {
      for (let k = -3; k <= 3; k++) {
        zebra.push({ p: [x + k * 1.05, 0.047, z + ROAD_HALF + 1.6], s: [0.55, 0.01, 2.6] });
        zebra.push({ p: [x + k * 1.05, 0.047, z - ROAD_HALF - 1.6], s: [0.55, 0.01, 2.6] });
        zebra.push({ p: [x + ROAD_HALF + 1.6, 0.047, z + k * 1.05], s: [2.6, 0.01, 0.55] });
        zebra.push({ p: [x - ROAD_HALF - 1.6, 0.047, z + k * 1.05], s: [2.6, 0.01, 0.55] });
      }
      stop.push({ p: [x - ROAD_HALF - 3.3, 0.047, z + 2], s: [0.3, 0.01, 3.6] }, { p: [x + ROAD_HALF + 3.3, 0.047, z - 2], s: [0.3, 0.01, 3.6] });
      stop.push({ p: [x - 2, 0.047, z - ROAD_HALF - 3.3], s: [3.6, 0.01, 0.3] }, { p: [x + 2, 0.047, z + ROAD_HALF + 3.3], s: [3.6, 0.01, 0.3] });
    }
    return { dash, zebra, stop };
  }, []);
  // sidewalk paving joints (near blocks only — far away they would alias)
  const joints = useMemo(() => {
    const out: { p: V3; s: V3 }[] = [];
    for (const z of ZE.slice(0, 3)) for (const sd of [-1, 1]) for (let x = XN[2]; x < XN[7]; x += 1.5) out.push({ p: [x, 0.012, z + sd * (ROAD_HALF + 1.6)], s: [0.04, 0.005, 2.9] });
    return out;
  }, []);
  const M = useMemo(() => ({
    base: std(C.paver, 0.92), road: std(C.asphalt, 0.95), curb: std(C.curb, 0.8), paint: std("#EEEBE4", 0.7), joint: std("#C4BCB0", 0.9),
  }), []);
  const box = (list: { p: V3; s: V3 }[], m: THREE.Material, shadow = false) => (
    <Instanced geometry={UNIT} material={m} count={list.length} castShadow={shadow} write={(i, s) => s.matrix(composeMatrix(list[i].p, 0, list[i].s))} />
  );
  return (
    <group>
      <mesh material={M.base} position={[0, -0.02, (Z0 + Z1) / 2]} receiveShadow>
        <boxGeometry args={[X1 - X0 + 400, 0.04, Z1 - Z0 + 400]} />
      </mesh>
      {box(roads, M.road)}
      {box(curbs, M.curb)}
      {box(marks.dash, M.paint)}
      {box(marks.zebra, M.paint)}
      {box(marks.stop, M.paint)}
      {box(joints, M.joint)}
    </group>
  );
};

// ----------------------------------------------------------------------------- skyline LOD (one draw call)
type Mass = { x: number; z: number; w: number; d: number; h: number; color: string; style: number; seed: number; win: number; floor: number; lit: number };
const DETAILED = new Set(["2,1", "3,1", "4,1", "5,1", "6,1", "1,1", "2,2", "3,2", "4,2", "5,2", "6,2", "3,0", "4,0", "5,0"]);
const MASS_COLORS = [C.cream, C.sandstone, C.concrete, C.concreteWarm, C.paleBlue, "#DAD5E2", C.stone, "#E4DCCD", "#C9CFD8", C.terracotta];
const generateMasses = (): Mass[] => {
  const r = mulberry32(2026);
  const out: Mass[] = [];
  const xs: number[] = []; for (let x = -420; x <= 420; x += 48) xs.push(x - 12 + 48 * Math.round(12 / 48));
  const zs: number[] = []; for (let z = 70; z > -520; z -= 44) zs.push(z);
  const gx = (k: number) => -12 + 48 * k, gz = (k: number) => 70 - 44 * k;
  for (let a = -9; a <= 8; a++) for (let b = 0; b <= 13; b++) {
    const i = a + 4, j = b;
    if (DETAILED.has(`${i},${j}`)) continue;
    const x0 = gx(a) + STREET_W / 2, x1 = gx(a + 1) - STREET_W / 2, z1 = gz(b) - STREET_W / 2, z0 = gz(b + 1) + STREET_W / 2;
    const dist = Math.hypot((x0 + x1) / 2 + 14, (z0 + z1) / 2 + 30);
    // a downtown cluster rises to the north-west, the rest stays mid-rise
    const downtown = Math.exp(-(((x0 + x1) / 2 + 60) ** 2 + ((z0 + z1) / 2 + 300) ** 2) / (2 * 140 ** 2));
    const n = range(r, 0, 1) < 0.5 ? 2 : range(r, 0, 1) < 0.5 ? 3 : 4;
    let cx = x0;
    for (let k = 0; k < n; k++) {
      const w = (x1 - x0) / n - 1.5;
      const d = range(r, 16, 28);
      const h = b === 0 ? range(r, 6, 10) : b <= 3 ? range(r, 9, 21) : b <= 6 ? range(r, 14, 38) + downtown * range(r, 10, 40) : range(r, 18, 52) + downtown * range(r, 40, 120);
      void dist;
      const style = h > 50 ? (range(r, 0, 1) < 0.6 ? 0 : 2) : 1;
      out.push({ x: cx + w / 2 + 0.75, z: (b % 2 ? z1 - d / 2 : z1 - d / 2), w, d, h, color: MASS_COLORS[Math.floor(range(r, 0, MASS_COLORS.length))], style, seed: range(r, 0, 100), win: style === 0 ? 1.6 : 1.3, floor: style === 0 ? 3.6 : 3.1, lit: 0.12 });
      if (range(r, 0, 1) < 0.6) out.push({ x: cx + w / 2 + 0.75, z: z0 + 6, w, d: 11, h: range(r, 7, 14), color: MASS_COLORS[Math.floor(range(r, 0, MASS_COLORS.length))], style: 1, seed: range(r, 0, 100), win: 1.2, floor: 3.0, lit: 0.1 });
      cx += w + 1.5;
    }
  }
  void xs; void zs;
  return out;
};

export const CityLevelOfDetail: React.FC = () => {
  const masses = useMemo(generateMasses, []);
  const facade = useMemo(() => facadeMaterial({ warm: "#FFE3BE", cool: "#B9C6D8", accent: C.lavSoft, emissive: 0.6 }), []);
  const roof = useMemo(() => std("#BDB6AE", 0.85), []);
  const box = unitBoxBase();
  const units = useMemo(() => {
    const r = mulberry32(31);
    return masses.flatMap((m) => Array.from({ length: m.h > 20 ? 2 : 1 }, () => ({ p: [m.x + range(r, -0.3, 0.3) * m.w, m.h, m.z + range(r, -0.3, 0.3) * m.d] as V3, s: [range(r, 2, 5), range(r, 1, 2.4), range(r, 2, 4)] as V3 })));
  }, [masses]);
  const parapets = masses;
  return (
    <group>
      <Instanced geometry={box} material={facade} count={masses.length} colors attributes={{ aFacade: 4, aFacade2: 4 }} write={(i, s) => {
        const q = masses[i];
        s.matrix(composeMatrix([q.x, 0, q.z], 0, [q.w, q.h, q.d]));
        s.color(q.color);
        s.attr("aFacade", q.seed, q.win, q.floor, q.lit);
        s.attr("aFacade2", 0, q.h, q.style, 0.6);
      }} />
      <Instanced geometry={box} material={roof} count={parapets.length} write={(i, s) => { const q = parapets[i]; s.matrix(composeMatrix([q.x, q.h, q.z], 0, [q.w + 0.4, 0.5, q.d + 0.4])); }} />
      <Instanced geometry={box} material={roof} count={units.length} write={(i, s) => s.matrix(composeMatrix(units[i].p, 0, units[i].s))} />
    </group>
  );
};

// ----------------------------------------------------------------------------- detailed blocks
/** UrbanBlock: places a block's buildings. Fronts face +Z (toward the camera) unless stated. */
export const UrbanBlock: React.FC<{ i: number; j: number; t: number }> = ({ i, j, t }) => {
  const b = block(i, j);
  const k = `${i},${j}`;
  switch (k) {
    case "4,1": return <CommercialBuilding.CafeRow b={b} t={t} />;
    case "3,1": return <CommercialBuilding.GroceryRow b={b} t={t} />;
    case "5,1": return <ParkBlock b={b} t={t} />;
    case "2,1": return <Townhouses b={b} />;
    case "6,1": return <ResidentialBuilding.Towers b={b} />;
    case "1,1": return <ResidentialBuilding.Courtyard b={b} />;
    case "4,2": return <OfficeBuilding.HQ b={b} t={t} />;
    case "3,2": return <ResidentialBuilding.Complex b={b} />;
    case "5,2": return <MixedUse b={b} t={t} />;
    case "2,2": return <OfficeBuilding.Midrise b={b} />;
    case "6,2": return <ResidentialBuilding.Courtyard b={b} seed={9} />;
    case "3,0": case "4,0": case "5,0": return <PlazaBlock b={b} t={t} />;
    default: return null;
  }
};

export const UrbanDistrict: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Ground />
    {[...DETAILED].map((k) => { const [i, j] = k.split(",").map(Number); return <UrbanBlock key={k} i={i} j={j} t={t} />; })}
    <CityLevelOfDetail />
  </group>
);

export { rbox };
