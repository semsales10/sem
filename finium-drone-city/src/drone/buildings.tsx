/**
 * ResidentialBuilding, CommercialBuilding, OfficeBuilding, Storefront, InteriorEnvironment.
 * Built on the Finium living-world architecture kit (bevelled volumes, instanced windows, real shop interiors)
 * with extra constructed detail: rooftop gardens and plant, terraces, entrance steps, exterior lights.
 * SITES exposes the doors, counters and terminals the choreography and the financial layer use.
 */
import React from "react";
import * as THREE from "three";
import { Apartments, Office, Pavilion, Playground, Shop, SHOP_TERMINAL, Townhouse, FlowerBox, Hedge } from "../three/living/arch";
import { Box, glassMat, glowMat, std } from "../three/assets/props";
import { cyl, facet, rbox } from "../three/engine/geometry";
import { Instanced } from "../three/engine/Instanced";
import { composeMatrix } from "../three/engine/math";
import { block, C, type Block, type V3 } from "./core";

type BP = { b: Block; t?: number; seed?: number };
const UNIT = new THREE.BoxGeometry(1, 1, 1);

// ----------------------------------------------------------------------------- layout facts used elsewhere
const B41 = block(4, 1), B31 = block(3, 1), B51 = block(5, 1), B42 = block(4, 2), B52 = block(5, 2);
/** Shop placement: centre x, front z (the façade line), width, depth. */
export const SHOPS = {
  cafe: { x: B41.x1 - 5.5, z: B41.z1, w: 10, d: 12 },
  retail: { x: B41.x1 - 15, z: B41.z1, w: 8, d: 11 },
  grocery: { x: B31.x1 - 7.5, z: B31.z1, w: 14, d: 14 },
  restaurant: { x: B31.x1 - 20, z: B31.z1, w: 10, d: 12 },
  bistro: { x: B52.x0 + 6, z: B52.z1, w: 11, d: 12 },
};
/** World point from a shop-local point (shop local origin = footprint centre, +Z = street). */
export const shopPt = (k: keyof typeof SHOPS, p: V3): V3 => { const s = SHOPS[k]; return [s.x + p[0], p[1], s.z - s.d / 2 + p[2]]; };
export const SITES = {
  cafeDoor: shopPt("cafe", [SHOPS.cafe.w / 2 - 1.5, 0, SHOPS.cafe.d / 2 + 0.3]),
  cafeTerminal: shopPt("cafe", SHOP_TERMINAL.coffee),
  cafeCounterFront: shopPt("cafe", [SHOP_TERMINAL.coffee[0], 0, SHOP_TERMINAL.coffee[2] + 0.75]),
  retailDoor: shopPt("retail", [SHOPS.retail.w / 2 - 1.5, 0, SHOPS.retail.d / 2 + 0.3]),
  retailTerminal: shopPt("retail", SHOP_TERMINAL.retail),
  retailCounterFront: shopPt("retail", [0, 0, SHOP_TERMINAL.retail[2] + 0.8]),
  groceryDoor: shopPt("grocery", [SHOPS.grocery.w / 2 - 1.5, 0, SHOPS.grocery.d / 2 + 0.3]),
  groceryTerminal: shopPt("grocery", SHOP_TERMINAL.grocery),
  groceryCounterFront: shopPt("grocery", [SHOP_TERMINAL.grocery[0] + 0.1, 0, SHOP_TERMINAL.grocery[2] + 0.75]),
  restaurantDoor: shopPt("restaurant", [SHOPS.restaurant.w / 2 - 1.5, 0, SHOPS.restaurant.d / 2 + 0.3]),
  bistroDoor: shopPt("bistro", [SHOPS.bistro.w / 2 - 1.5, 0, SHOPS.bistro.d / 2 + 0.3]),
  aptDoor: [B41.x0 + 7, 0, B41.z1 + 0.3] as V3,
  officeDoor: [B42.cx + 4.8, 0, B42.z1 + 0.4] as V3,
  officeReception: [B42.cx + 4.8, 0, B42.z1 - 3.0] as V3,
  townDoors: [0, 1, 2, 3, 4].map((k) => [block(2, 1).x0 + 3.4 + k * 6.8 - 3.2 + (6.4 / 3) * (((50 + k) % 3) + 0.5), 0, block(2, 1).z1 - 2.7] as V3),
  busStop: [B51.cx + 3, 0, B51.z0 - 1.6] as V3,
  fountain: [B51.cx - 2, 0, B51.cz + 1] as V3,
  park: B51,
};

// ----------------------------------------------------------------------------- shared constructed details
/** Rooftop plant: AC units, water tank, vents, optional garden with planters and a pergola. */
const Rooftop: React.FC<{ w: number; d: number; y: number; seed: number; garden?: boolean }> = ({ w, d, y, seed, garden }) => {
  const r = (k: number) => ((seed * 9301 + k * 49297) % 233280) / 233280;
  return (
    <group position={[0, y, 0]}>
      {[0, 1, 2].map((k) => <Box key={k} s={[1.4, 0.9, 1.0]} p={[(r(k) - 0.5) * w * 0.6, 0.45, (r(k + 7) - 0.5) * d * 0.5 - d * 0.1]} c="#C9C6C2" />)}
      {[0, 1, 2].map((k) => <mesh key={`f${k}`} geometry={cyl(0.32, 0.32, 0.08, 12)} material={std("#7E7C80", 0.5, 0.4)} position={[(r(k) - 0.5) * w * 0.6, 0.93, (r(k + 7) - 0.5) * d * 0.5 - d * 0.1]} />)}
      {seed % 3 === 0 ? (
        <group position={[w * 0.28, 0, -d * 0.25]}>
          <mesh geometry={cyl(1.0, 1.0, 1.8, 12)} material={std(C.woodDark, 0.8)} position={[0, 2.3, 0]} castShadow />
          <mesh geometry={cyl(0.1, 1.1, 0.6, 12)} material={std("#6A5E52", 0.8)} position={[0, 3.5, 0]} castShadow />
          {[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([x, z], k) => <Box key={k} s={[0.1, 1.4, 0.1]} p={[x, 0.7, z]} c="#5A5866" />)}
        </group>
      ) : null}
      {garden ? (
        <group position={[-w * 0.12, 0, d * 0.12]}>
          <mesh geometry={rbox(w * 0.5, 0.08, d * 0.45, 0.02)} material={std(C.wood, 0.85)} position={[0, 0.04, 0]} receiveShadow />
          {[-1, 1].map((s) => <Box key={s} s={[w * 0.5, 0.45, 0.6]} p={[0, 0.22, s * d * 0.2]} c={C.concrete} />)}
          <Instanced geometry={facet(0, 4)} material={std(C.sageDeep, 0.9)} count={10} write={(k, s) => s.matrix(composeMatrix([-w * 0.22 + (k % 5) * w * 0.11, 0.7, (k < 5 ? -1 : 1) * d * 0.2], k, [0.45, 0.4, 0.45]))} />
          {/* pergola */}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], k) => <Box key={k} s={[0.12, 2.4, 0.12]} p={[sx * w * 0.12, 1.2, sz * d * 0.1]} c={C.woodDark} />)}
          {Array.from({ length: 6 }, (_, k) => <Box key={`b${k}`} s={[w * 0.27, 0.08, 0.12]} p={[0, 2.42, -d * 0.1 + (k * d * 0.2) / 5]} c={C.woodDark} />)}
          <Box s={[1.6, 0.1, 0.7]} p={[0, 0.5, 0]} c={C.wood} />
        </group>
      ) : null}
    </group>
  );
};
/** Wall-mounted lantern (exterior lighting). */
const Lantern: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box s={[0.14, 0.32, 0.14]} p={[0, 0, 0.12]} c={C.charcoal} />
    <mesh geometry={rbox(0.1, 0.2, 0.1, 0.02)} material={glowMat("#FFE7C2", 1.2)} position={[0, -0.02, 0.12]} />
  </group>
);
const Steps: React.FC<{ p: V3; w: number; n?: number }> = ({ p, w, n = 2 }) => (
  <group position={p}>{Array.from({ length: n }, (_, k) => <Box key={k} s={[w, 0.16, 0.38]} p={[0, 0.08 + k * 0.16, 0.38 * (n - k) - 0.19]} c={C.stone} />)}</group>
);

// ----------------------------------------------------------------------------- InteriorEnvironment: café tables, menu boards, pendant lamps
export const InteriorEnvironment = {
  CafeSeating: ({ x, z, n }: { x: number; z: number; n: number }) => (
    <group position={[x, 0, z]}>
      {Array.from({ length: n }, (_, k) => (
        <group key={k} position={[-1.8 + k * 1.8, 0, 0]}>
          <mesh geometry={cyl(0.38, 0.38, 0.05, 14)} material={std(C.cream, 0.6)} position={[0, 0.74, 0]} castShadow />
          <mesh geometry={cyl(0.04, 0.04, 0.72, 8)} material={std(C.charcoal, 0.5, 0.5)} position={[0, 0.37, 0]} />
          {[-0.55, 0.55].map((dz) => <Box key={dz} s={[0.38, 0.06, 0.38]} p={[0, 0.46, dz]} c={C.woodDark} />)}
          <mesh geometry={cyl(0.05, 0.04, 0.1, 10)} material={std("#FFFFFF", 0.4)} position={[0.12, 0.82, 0.05]} />
        </group>
      ))}
    </group>
  ),
  Pendants: ({ w, y }: { w: number; y: number }) => (
    <group>
      {Array.from({ length: Math.floor(w / 2) }, (_, k) => (
        <group key={k} position={[-w / 2 + 1 + k * 2, y, 0.5]}>
          <Box s={[0.02, 0.6, 0.02]} p={[0, 0.3, 0]} c={C.charcoal} shadow={false} />
          <mesh geometry={cyl(0.08, 0.24, 0.22, 12)} material={std("#E3B04A", 0.5)} />
          <mesh geometry={cyl(0.07, 0.07, 0.02, 10)} material={glowMat("#FFE7C2", 2)} position={[0, -0.12, 0]} />
        </group>
      ))}
    </group>
  ),
};

/** Outdoor terrace: tables with umbrellas (umbrellas animate in EnvironmentalAnimation via `t`). */
export const Terrace: React.FC<{ p: V3; n: number; color: string; t: number; seed: number }> = ({ p, n, color, t, seed }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, k) => {
      const sway = 0.025 * Math.sin((t / 90) * 2 * Math.PI * (9 + k) + seed + k * 1.7);
      return (
        <group key={k} position={[k * 2.6, 0, 0]}>
          <mesh geometry={cyl(0.42, 0.42, 0.05, 14)} material={std(C.frameLight, 0.6)} position={[0, 0.74, 0]} castShadow />
          <mesh geometry={cyl(0.04, 0.04, 2.4, 8)} material={std(C.charcoal, 0.4, 0.5)} position={[0, 1.2, 0]} />
          <group position={[0, 2.35, 0]} rotation={[sway, 0, sway * 0.6]}>
            <mesh geometry={cyl(0.08, 1.25, 0.42, 8)} material={std(color, 0.85)} castShadow />
            <mesh geometry={cyl(1.26, 1.26, 0.12, 8)} material={std(color, 0.85)} position={[0, -0.25, 0]} />
          </group>
          {[-0.62, 0.62].map((dx) => (
            <group key={dx} position={[dx, 0, 0]}>
              <Box s={[0.42, 0.05, 0.42]} p={[0, 0.46, 0]} c={C.wood} />
              <Box s={[0.05, 0.46, 0.05]} p={[0, 0.23, 0]} c={C.charcoal} />
            </group>
          ))}
        </group>
      );
    })}
  </group>
);

// ----------------------------------------------------------------------------- ResidentialBuilding
const ApartmentBlock: React.FC<{ p: V3; ry?: number; w: number; d: number; floors: number; body: string; accent: string; seed: number; garden?: boolean; lobby?: boolean }> = ({ p, ry = 0, w, d, floors, body, accent, seed, garden, lobby = true }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Apartments w={w} d={d} floors={floors} body={body} accent={accent} seed={seed} />
    {/* ground floor: stone plinth, lobby glazing, entrance with canopy, lanterns */}
    <Box s={[w, 3.2, d]} p={[0, 1.6, 0]} c={C.stone} r={0.05} />
    {lobby ? (
      <group position={[0, 0, d / 2]}>
        <mesh geometry={rbox(w * 0.5, 2.4, 0.05, 0.01)} material={glassMat("#DCE6EE", 0.4)} position={[-w * 0.18, 1.5, 0.02]} />
        <Box s={[2.0, 2.6, 0.1]} p={[w * 0.22, 1.3, 0.04]} c="#2E3448" r={0.02} />
        <Box s={[3.0, 0.16, 1.6]} p={[w * 0.22, 3.0, 0.8]} c={C.frameLight} />
        <Lantern p={[w * 0.22 - 1.4, 2.3, 0]} />
        <Lantern p={[w * 0.22 + 1.4, 2.3, 0]} />
        <Steps p={[w * 0.22, 0, 0.2]} w={2.6} />
        <FlowerBox p={[-w * 0.2, 0, 0.6]} w={Math.min(4, w * 0.3)} colors={[C.sageDeep, C.sage, "#E3B04A"]} />
      </group>
    ) : null}
    <Rooftop w={w} d={d} y={floors * 3.2 + 0.35} seed={seed} garden={garden} />
  </group>
);
export const ResidentialBuilding = {
  ApartmentBlock,
  Towers: ({ b }: BP) => (
    <group>
      <ApartmentBlock p={[b.x0 + 8, 0, b.z1 - 8]} w={15} d={14} floors={11} body={C.cream} accent={C.terracotta} seed={21} garden />
      <ApartmentBlock p={[b.x1 - 8, 0, b.z0 + 9]} w={15} d={14} floors={8} body={C.paleBlue} accent={C.navy} seed={22} />
      <Townhouse position={[b.x1 - 6, 0, b.z1 - 5]} w={9} d={9} floors={3} body={C.sandstone} seed={23} />
    </group>
  ),
  Courtyard: ({ b, seed = 4 }: BP) => (
    <group>
      <ApartmentBlock p={[b.cx, 0, b.z1 - 7]} w={b.x1 - b.x0 - 2} d={12} floors={6 + (seed % 3)} body={seed % 2 ? C.sandstone : C.concreteWarm} accent={C.sageDeep} seed={seed + 30} garden />
      <ApartmentBlock p={[b.cx, 0, b.z0 + 6]} ry={Math.PI} w={b.x1 - b.x0 - 2} d={10} floors={5} body={C.cream} accent={C.terracotta} seed={seed + 31} />
      <mesh geometry={rbox(b.x1 - b.x0 - 4, 0.06, 6, 0.02)} material={std(C.grass, 0.95)} position={[b.cx, 0.03, b.cz]} receiveShadow />
    </group>
  ),
  Complex: ({ b }: BP) => (
    <group>
      <ApartmentBlock p={[b.x0 + 9, 0, b.z1 - 7]} w={17} d={13} floors={8} body={C.concreteWarm} accent={C.lav} seed={41} garden />
      <ApartmentBlock p={[b.x1 - 8, 0, b.z1 - 7]} w={14} d={13} floors={5} body={C.terracotta} accent={C.cream} seed={42} />
      <ApartmentBlock p={[b.cx, 0, b.z0 + 6]} ry={Math.PI} w={b.x1 - b.x0 - 2} d={10} floors={7} body={C.cream} accent={C.navy} seed={43} />
    </group>
  ),
};

// ----------------------------------------------------------------------------- Storefront + CommercialBuilding
export const Storefront: React.FC<{ k: keyof typeof SHOPS; kind: "coffee" | "grocery" | "retail" | "restaurant"; upper: number; body: string; awning: string; seed: number }> = ({ k, kind, upper, body, awning, seed }) => {
  const s = SHOPS[k];
  return (
    <group position={[s.x, 0, s.z - s.d / 2]}>
      <Shop kind={kind} w={s.w} d={s.d} upper={upper} body={body} awning={awning} seed={seed} />
      {upper > 0 ? <Rooftop w={s.w} d={s.d} y={3.6 + upper * 3.0 + 0.3} seed={seed} garden={seed % 2 === 0} /> : null}
      <Lantern p={[-s.w / 2 + 0.4, 2.9, s.d / 2]} />
      {kind === "coffee" ? <group position={[0, 3.25, 0]}><InteriorEnvironment.Pendants w={s.w - 2} y={0} /></group> : null}
      {kind === "coffee" ? <InteriorEnvironment.CafeSeating x={-1.5} z={-0.6} n={2} /> : null}
      {kind === "grocery" ? (
        // baskets by the door
        <group position={[s.w / 2 - 2.6, 0, s.d / 2 - 0.8]}>{[0, 1, 2].map((q) => <Box key={q} s={[0.5, 0.25, 0.35]} p={[0, 0.13 + q * 0.18, 0]} c={C.lav} />)}</group>
      ) : null}
    </group>
  );
};

export const CommercialBuilding = {
  CafeRow: ({ b, t = 0 }: BP) => (
    <group>
      <Storefront k="cafe" kind="coffee" upper={2} body={C.cream} awning={C.terracotta} seed={3} />
      <Storefront k="retail" kind="retail" upper={3} body={C.sandstone} awning={C.navy} seed={6} />
      <ApartmentBlock p={[b.x0 + 7, 0, b.z1 - 6.5]} w={13} d={13} floors={6} body={C.concreteWarm} accent={C.sage} seed={7} garden />
      <Terrace p={[SHOPS.cafe.x - 3.8, 0, b.z1 + 0.6]} n={3} color={C.cream} t={t} seed={1} />
      {/* rear building facing the middle-ground street */}
      <ApartmentBlock p={[b.cx + 3, 0, b.z0 + 6.5]} ry={Math.PI} w={22} d={12} floors={7} body={C.cream} accent={C.terracotta} seed={8} garden />
      <mesh geometry={rbox(28, 0.06, 4, 0.02)} material={std(C.grass, 0.95)} position={[b.cx, 0.03, b.cz + 1]} receiveShadow />
    </group>
  ),
  GroceryRow: ({ b, t = 0 }: BP) => (
    <group>
      <Storefront k="grocery" kind="grocery" upper={1} body={C.terracotta} awning={C.sageDeep} seed={4} />
      <Storefront k="restaurant" kind="restaurant" upper={2} body={C.navy} awning={C.cream} seed={5} />
      <ApartmentBlock p={[b.x0 + 4.5, 0, b.z1 - 7]} w={8} d={14} floors={9} body={C.sandstone} accent={C.navy} seed={11} />
      <Terrace p={[SHOPS.restaurant.x - 3.2, 0, b.z1 + 0.6]} n={3} color={C.sage} t={t} seed={2} />
      <ApartmentBlock p={[b.cx, 0, b.z0 + 6.5]} ry={Math.PI} w={30} d={12} floors={6} body={C.concreteWarm} accent={C.sageDeep} seed={12} />
    </group>
  ),
};

// ----------------------------------------------------------------------------- OfficeBuilding
export const OfficeBuilding = {
  HQ: ({ b }: BP) => (
    <group>
      <group position={[b.cx + 3, 0, b.z1 - 10]}>
        <Office w={24} d={18} floors={10} seed={1} tint="#AEBBD0" crown={C.frameLight} />
        <Rooftop w={22} d={16} y={10 * 3.5 + 1.6} seed={12} garden />
      </group>
      {/* forecourt with flags and planters */}
      {[-1, 0, 1].map((k) => (
        <group key={k} position={[b.cx - 12 + k * 2.2, 0, b.z1 - 1]}>
          <mesh geometry={cyl(0.05, 0.06, 8, 8)} material={std("#D9D6DE", 0.3, 0.7)} position={[0, 4, 0]} />
        </group>
      ))}
      <Hedge p={[b.x0 + 4, 0, b.z1 - 2]} s={[5, 0.8, 1.2]} />
      <Hedge p={[b.x0 + 4, 0, b.z1 - 6]} s={[5, 0.8, 1.2]} />
    </group>
  ),
  Midrise: ({ b }: BP) => (
    <group>
      <group position={[b.cx, 0, b.z1 - 9]}><Office w={26} d={16} floors={7} seed={2} tint="#C6CFD9" crown={C.sandstone} /><Rooftop w={24} d={14} y={7 * 3.5 + 1.6} seed={13} /></group>
      <ApartmentBlock p={[b.cx, 0, b.z0 + 5]} ry={Math.PI} w={30} d={9} floors={5} body={C.cream} accent={C.navy} seed={14} lobby={false} />
    </group>
  ),
};
/** Flag positions (EnvironmentalAnimation draws the cloth). */
export const FLAGS: V3[] = [-1, 0, 1].map((k) => [B42.cx - 12 + k * 2.2, 8, B42.z1 - 1]);

// ----------------------------------------------------------------------------- other blocks
export const MixedUse: React.FC<BP> = ({ b, t = 0 }) => (
  <group>
    <Storefront k="bistro" kind="restaurant" upper={4} body={C.sandstone} awning={C.terracotta} seed={15} />
    <ApartmentBlock p={[b.x1 - 10, 0, b.z1 - 7]} w={18} d={13} floors={7} body={C.paleBlue} accent={C.cream} seed={16} garden />
    <ApartmentBlock p={[b.cx, 0, b.z0 + 5.5]} ry={Math.PI} w={30} d={10} floors={6} body={C.concreteWarm} accent={C.terracotta} seed={17} />
    <Terrace p={[SHOPS.bistro.x - 3, 0, b.z1 + 0.6]} n={2} color={C.terracotta} t={t} seed={3} />
  </group>
);

export const Townhouses: React.FC<BP> = ({ b }) => {
  const cols = [C.sage, C.terracotta, C.cream, C.paleBlue, C.sandstone];
  return (
    <group>
      {cols.map((c, k) => <Townhouse key={k} position={[b.x0 + 3.4 + k * 6.8, 0, b.z1 - 7.5]} w={6.4} d={9} floors={3 + (k % 2)} body={c} seed={50 + k} roof={k % 3 === 2 ? "mansard" : "gable"} garden />)}
      <ApartmentBlock p={[b.cx, 0, b.z0 + 6]} ry={Math.PI} w={30} d={11} floors={4} body={C.cream} accent={C.sageDeep} seed={55} lobby={false} />
    </group>
  );
};

/** Neighbourhood park: fountain, lawns, paths, playground, exercise area, transit shelter on its north edge. */
export const ParkBlock: React.FC<BP> = ({ b, t = 0 }) => {
  const f = SITES.fountain;
  return (
    <group>
      <mesh geometry={rbox(b.x1 - b.x0, 0.12, b.z1 - b.z0, 0.04)} material={std(C.grass, 0.96)} position={[b.cx, 0.06, b.cz]} receiveShadow />
      {/* paths */}
      <mesh geometry={rbox(b.x1 - b.x0, 0.14, 2.6, 0.02)} material={std(C.paver, 0.9)} position={[b.cx, 0.07, f[2]]} receiveShadow />
      <mesh geometry={rbox(2.6, 0.14, b.z1 - b.z0, 0.02)} material={std(C.paver, 0.9)} position={[f[0], 0.07, b.cz]} receiveShadow />
      <mesh geometry={rbox(2.2, 0.14, 26, 0.02)} material={std(C.paver, 0.9)} position={[b.cx + 7, 0.07, b.cz]} rotation={[0, 0.9, 0]} receiveShadow />
      {/* fountain: stone basins (water animates in EnvironmentalAnimation) */}
      <group position={f}>
        <mesh geometry={cyl(4.2, 4.4, 0.7, 24)} material={std(C.stone, 0.7)} position={[0, 0.35, 0]} castShadow receiveShadow />
        <mesh geometry={cyl(3.8, 3.8, 0.1, 24)} material={glassMat("#9FC3D6", 0.75)} position={[0, 0.62, 0]} />
        <mesh geometry={cyl(0.5, 0.7, 1.6, 12)} material={std(C.stone, 0.7)} position={[0, 1.2, 0]} castShadow />
        <mesh geometry={cyl(1.6, 1.4, 0.35, 16)} material={std(C.stone, 0.7)} position={[0, 2.0, 0]} castShadow />
        <mesh geometry={cyl(1.4, 1.4, 0.06, 16)} material={glassMat("#9FC3D6", 0.75)} position={[0, 2.16, 0]} />
      </group>
      <Playground position={[b.x1 - 7, 0.12, b.z1 - 6]} t={t} />
      {/* exercise area: bars */}
      <group position={[b.x0 + 6, 0.12, b.z1 - 5]}>
        <mesh geometry={rbox(7, 0.05, 5, 0.02)} material={std("#C8B79F", 0.95)} position={[0, 0.03, 0]} receiveShadow />
        {[-2, 0, 2].map((x, k) => (
          <group key={x} position={[x, 0, -1]}>
            {[-0.6, 0.6].map((dx) => <Box key={dx} s={[0.1, 1.6 + k * 0.4, 0.1]} p={[dx, 0.8 + k * 0.2, 0]} c={C.navy} />)}
            <Box s={[1.4, 0.06, 0.06]} p={[0, 1.6 + k * 0.4, 0]} c={C.slate} />
          </group>
        ))}
      </group>
      {/* benches around the fountain */}
      {[0, 1, 2, 3].map((k) => {
        const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <group key={k} position={[f[0] + Math.cos(a) * 7.2, 0.12, f[2] + Math.sin(a) * 7.2]} rotation={[0, -a - Math.PI / 2, 0]}>
            <Box s={[2.0, 0.08, 0.5]} p={[0, 0.46, 0]} c={C.wood} />
            <Box s={[2.0, 0.42, 0.07]} p={[0, 0.75, -0.24]} c={C.wood} />
            {[-0.85, 0.85].map((x) => <Box key={x} s={[0.08, 0.46, 0.45]} p={[x, 0.23, 0]} c={C.charcoal} />)}
          </group>
        );
      })}
      <Pavilion position={[b.x0 + 6, 0.12, b.z0 + 6]} />
      {/* transit shelter (no signage text) */}
      <group position={SITES.busStop} rotation={[0, Math.PI, 0]}>
        <Box s={[5.2, 0.12, 1.8]} p={[0, 2.6, 0]} c={C.frameLight} />
        {[-2.5, 2.5].map((x) => <Box key={x} s={[0.1, 2.6, 0.1]} p={[x, 1.3, -0.7]} c={C.charcoal} />)}
        <mesh geometry={rbox(5.0, 2.2, 0.04, 0.01)} material={glassMat("#DCE6EE", 0.35)} position={[0, 1.4, -0.8]} />
        <Box s={[3.2, 0.08, 0.45]} p={[0, 0.48, -0.5]} c={C.wood} />
        <Box s={[0.9, 1.6, 0.12]} p={[2.1, 1.3, -0.72]} c={C.lavSoft} />
        <Box s={[0.12, 1.3, 0.12]} p={[-3.1, 0.65, 0.4]} c={C.charcoal} />
        <Box s={[0.28, 0.32, 0.18]} p={[-3.1, 1.35, 0.4]} c={C.charcoal} />
      </group>
    </group>
  );
};

/** The near side of Market Street: a low linear plaza (keeps the foreground open from the drone). */
export const PlazaBlock: React.FC<BP> = ({ b }) => (
  <group>
    <mesh geometry={rbox(b.x1 - b.x0, 0.1, 6, 0.03)} material={std(C.grass, 0.95)} position={[b.cx, 0.05, b.z0 + 6]} receiveShadow />
    {[-1, 1].map((s) => <Hedge key={s} p={[b.cx + s * 8, 0, b.z0 + 9.5]} s={[12, 0.7, 0.9]} />)}
    {[0, 1].map((k) => (
      <group key={k} position={[b.x0 + 8 + k * 17, 0, b.z0 + 2.2]}>
        <Box s={[2.0, 0.08, 0.5]} p={[0, 0.46, 0]} c={C.wood} />
        <Box s={[2.0, 0.42, 0.07]} p={[0, 0.75, 0.24]} c={C.wood} />
        {[-0.85, 0.85].map((x) => <Box key={x} s={[0.08, 0.46, 0.45]} p={[x, 0.23, 0]} c={C.charcoal} />)}
      </group>
    ))}
    {/* flower kiosk and a coffee cart (low, seen from above) */}
    <group position={[b.cx - 6, 0, b.z0 + 4.2]}>
      <Box s={[2.4, 2.3, 1.6]} p={[0, 1.15, 0]} c={b.i % 2 ? C.sage : C.cream} />
      <Box s={[2.8, 0.12, 2.2]} p={[0, 2.4, 0.2]} c={C.terracotta} />
      {[0, 1, 2, 3].map((q) => <Box key={q} s={[0.5, 0.35, 0.4]} p={[-0.9 + q * 0.6, 0.6, 1.0]} c={["#E3889A", "#E8C25A", C.lavSoft, "#F4F1EA"][q]} />)}
    </group>
    <mesh geometry={rbox(b.x1 - b.x0 - 2, 0.1, 10, 0.03)} material={std(C.grass, 0.95)} position={[b.cx, 0.05, b.z1 - 6]} receiveShadow />
    {/* bike racks */}
    {[0, 1, 2, 3].map((k) => <mesh key={k} geometry={cyl(0.03, 0.03, 0.8, 6)} material={std(C.slate, 0.4, 0.6)} position={[b.x1 - 6 + k * 0.7, 0.45, b.z0 + 1.2]} rotation={[Math.PI / 2, 0, 0]} />)}
  </group>
);

export { UNIT };
