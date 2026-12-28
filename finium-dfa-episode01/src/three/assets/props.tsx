import React from "react";
import * as THREE from "three";
import { cyl, facet, rbox } from "../engine/geometry";
import type { V3 } from "../engine/math";

// ---------------------------------------------------------------------------
// Cached materials: same args → same material instance (fewer shader programs, stable renders)
// ---------------------------------------------------------------------------
const mcache = new Map<string, THREE.Material>();
export const std = (color: string, rough = 0.75, metal = 0, emissive?: string, ei = 0) => {
  const k = `s:${color}:${rough}:${metal}:${emissive}:${ei}`;
  let m = mcache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: emissive ?? "#000000", emissiveIntensity: ei });
    mcache.set(k, m);
  }
  return m as THREE.MeshStandardMaterial;
};
/** Unlit glow (bloom picks it up when k > ~1). */
export const glowMat = (color: string, k = 2) => {
  const key = `g:${color}:${k}`;
  let m = mcache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
    mcache.set(key, m);
  }
  return m;
};
export const glassMat = (color = "#CFE3F2", opacity = 0.35) => {
  const key = `glass:${color}:${opacity}`;
  let m = mcache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.05, metalness: 0.1, transparent: true, opacity, depthWrite: false });
    mcache.set(key, m);
  }
  return m;
};

type GP = { position?: V3; rotationY?: number; scale?: number };
export const Box: React.FC<{ s: V3; p?: V3; c?: string; r?: number; m?: THREE.Material; rot?: V3; shadow?: boolean }> = ({ s, p = [0, 0, 0], c = "#cccccc", r = 0.03, m, rot, shadow = true }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], r)} material={m ?? std(c)} position={p} rotation={rot} castShadow={shadow} receiveShadow />
);
const G: React.FC<GP & { children: React.ReactNode }> = ({ position = [0, 0, 0], rotationY = 0, scale = 1, children }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    {children}
  </group>
);

// ---------------------------------------------------------------------------
// Furniture
// ---------------------------------------------------------------------------
export const Bed: React.FC<GP & { sheet?: string }> = ({ sheet = "#E9E1D3", ...g }) => (
  <G {...g}>
    <Box s={[2.1, 0.32, 2.9]} p={[0, 0.2, 0]} c="#8A6A52" r={0.05} />
    <Box s={[2.0, 0.24, 2.7]} p={[0, 0.48, 0.05]} c="#F4F1EA" r={0.1} />
    <Box s={[2.02, 0.1, 1.9]} p={[0, 0.62, 0.45]} c={sheet} r={0.05} />
    <Box s={[0.75, 0.16, 0.45]} p={[-0.45, 0.68, -1.05]} c="#FFFFFF" r={0.07} />
    <Box s={[0.75, 0.16, 0.45]} p={[0.45, 0.68, -1.05]} c="#FFFFFF" r={0.07} />
    <Box s={[2.2, 1.0, 0.14]} p={[0, 0.7, -1.43]} c="#7A5C46" r={0.05} />
  </G>
);
export const Nightstand: React.FC<GP> = (g) => (
  <G {...g}>
    <Box s={[0.5, 0.5, 0.45]} p={[0, 0.25, 0]} c="#8A6A52" />
    <mesh geometry={cyl(0.06, 0.09, 0.32, 10)} material={std("#E9E1D3")} position={[0, 0.66, 0]} castShadow />
    <mesh geometry={cyl(0.14, 0.18, 0.18, 12)} material={std("#F4E6CF", 0.6, 0, "#FFD9A6", 0.5)} position={[0, 0.9, 0]} />
  </G>
);
export const KitchenCounter: React.FC<GP & { w?: number }> = ({ w = 3.2, ...g }) => (
  <G {...g}>
    <Box s={[w, 0.86, 0.66]} p={[0, 0.43, 0]} c="#E9E1D3" />
    <Box s={[w + 0.04, 0.06, 0.7]} p={[0, 0.89, 0]} c="#6E6A64" r={0.015} />
    {Array.from({ length: Math.floor(w / 0.8) }, (_, i) => (
      <Box key={i} s={[0.02, 0.6, 0.01]} p={[-w / 2 + 0.8 * (i + 1), 0.45, 0.335]} c="#CFC6B6" shadow={false} />
    ))}
    <Box s={[w, 0.7, 0.36]} p={[0, 2.0, -0.15]} c="#E9E1D3" />
  </G>
);
export const Fridge: React.FC<GP & { open?: number; stock?: number }> = ({ open = 0, stock = 1, ...g }) => (
  <G {...g}>
    <Box s={[0.8, 1.9, 0.7]} p={[0, 0.95, 0]} c="#DCDAD4" r={0.05} />
    <group position={[0.4, 0, 0.36]} rotation={[0, -open * 1.6, 0]}>
      <Box s={[0.8, 1.15, 0.05]} p={[-0.4, 1.33, 0]} c="#E9E7E1" />
      <Box s={[0.04, 0.4, 0.05]} p={[-0.74, 1.2, 0.05]} c="#8A8680" />
    </group>
    {open > 0.1
      ? Array.from({ length: Math.round(6 * stock) }, (_, i) => <Box key={i} s={[0.14, 0.2, 0.14]} p={[-0.25 + (i % 3) * 0.25, 1.0 + Math.floor(i / 3) * 0.38, 0.1]} c={["#E8C25A", "#C9765C", "#6E9A6A"][i % 3]} />)
      : null}
  </G>
);
/** Coffee machine + mug. `steam` 0–1 controls visible steam (cold coffee → 0). */
export const Coffee: React.FC<GP & { brewing?: number }> = ({ brewing = 0, ...g }) => (
  <G {...g}>
    <Box s={[0.36, 0.5, 0.36]} p={[0, 0.25, 0]} c="#2E2B29" r={0.05} />
    <Box s={[0.3, 0.06, 0.2]} p={[0, 0.07, 0.12]} c="#4A4642" r={0.02} />
    <mesh geometry={cyl(0.012, 0.012, 0.16, 6)} material={glowMat("#6B3E22", 0.5)} position={[0, 0.22, 0.14]} visible={brewing > 0.05} />
  </G>
);
export const Mug: React.FC<GP & { t: number; steam?: number; color?: string }> = ({ t, steam = 1, color = "#F4F1EA", ...g }) => (
  <G {...g}>
    <mesh geometry={cyl(0.055, 0.05, 0.11, 12)} material={std(color, 0.4)} position={[0, 0.055, 0]} castShadow />
    <mesh geometry={cyl(0.047, 0.047, 0.01, 12)} material={std("#4A2E1E", 0.3)} position={[0, 0.1, 0]} />
    {steam > 0.02
      ? [0, 1, 2].map((k) => {
          const u = (t * 0.45 + k / 3) % 1;
          return (
            <mesh key={k} geometry={facet(0, 7)} material={glassMat("#FFFFFF", 0.22 * steam * Math.sin(Math.PI * u))} position={[Math.sin(t * 2 + k) * 0.02, 0.16 + u * 0.28, 0]} scale={0.03 + u * 0.03} />
          );
        })
      : null}
  </G>
);
export const Desk: React.FC<GP> = (g) => (
  <G {...g}>
    <Box s={[1.5, 0.05, 0.75]} p={[0, 0.75, 0]} c="#B08A66" r={0.015} />
    {[[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]].map(([x, z], i) => (
      <Box key={i} s={[0.05, 0.73, 0.05]} p={[x, 0.365, z]} c="#3B3733" r={0.015} />
    ))}
  </G>
);
export const Chair: React.FC<GP & { c?: string }> = ({ c = "#4A5458", ...g }) => (
  <G {...g}>
    <Box s={[0.48, 0.07, 0.48]} p={[0, 0.47, 0]} c={c} />
    <Box s={[0.48, 0.55, 0.07]} p={[0, 0.78, -0.22]} c={c} />
    <mesh geometry={cyl(0.03, 0.03, 0.44, 6)} material={std("#2E2B29", 0.4, 0.6)} position={[0, 0.22, 0]} />
    <Box s={[0.5, 0.03, 0.06]} p={[0, 0.02, 0]} c="#2E2B29" />
    <Box s={[0.06, 0.03, 0.5]} p={[0, 0.02, 0]} c="#2E2B29" />
  </G>
);
/** Laptop with hinged lid. open 0 (closed) – 1 (open). screen: emissive colour + brightness. */
export const Laptop: React.FC<GP & { open?: number; screen?: string; brightness?: number }> = ({ open = 1, screen = "#CFE0FF", brightness = 1.2, ...g }) => (
  <G {...g}>
    <Box s={[0.38, 0.018, 0.26]} p={[0, 0.009, 0]} c="#B9BCC2" r={0.008} />
    <group position={[0, 0.018, -0.13]} rotation={[-(Math.PI / 2 + 0.25) * open, 0, 0]}>
      <Box s={[0.38, 0.012, 0.26]} p={[0, 0.006, 0.13]} c="#B9BCC2" r={0.008} />
      <mesh geometry={rbox(0.34, 0.004, 0.22, 0.003)} material={std("#101218", 0.2, 0, screen, brightness * open)} position={[0, -0.003, 0.13]} />
    </group>
  </G>
);
/** Wall clock showing a time in hours (e.g. 18.5 = 6:30). */
export const WallClock: React.FC<GP & { hours: number; size?: number }> = ({ hours, size = 0.42, ...g }) => {
  const h = ((hours % 12) / 12) * Math.PI * 2;
  const m = (hours % 1) * Math.PI * 2;
  return (
    <G {...g}>
      <mesh geometry={cyl(size / 2, size / 2, 0.05, 28)} material={std("#F4F1EA", 0.5)} rotation={[Math.PI / 2, 0, 0]} castShadow />
      <mesh geometry={cyl(size / 2 + 0.02, size / 2 + 0.02, 0.04, 28)} material={std("#3B3733", 0.4)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.01]} />
      {Array.from({ length: 12 }, (_, i) => (
        <Box key={i} s={[0.012, 0.035, 0.01]} p={[Math.sin((i / 12) * Math.PI * 2) * size * 0.4, Math.cos((i / 12) * Math.PI * 2) * size * 0.4, 0.03]} rot={[0, 0, -(i / 12) * Math.PI * 2]} c="#3B3733" shadow={false} />
      ))}
      <group rotation={[0, 0, -h]} position={[0, 0, 0.035]}>
        <Box s={[0.022, size * 0.26, 0.01]} p={[0, size * 0.11, 0]} c="#2A2622" shadow={false} />
      </group>
      <group rotation={[0, 0, -m]} position={[0, 0, 0.042]}>
        <Box s={[0.014, size * 0.38, 0.01]} p={[0, size * 0.17, 0]} c="#2A2622" shadow={false} />
      </group>
    </G>
  );
};
export const Sofa: React.FC<GP & { c?: string }> = ({ c = "#7C8C7A", ...g }) => (
  <G {...g}>
    <Box s={[2.4, 0.42, 0.95]} p={[0, 0.25, 0]} c={c} r={0.08} />
    <Box s={[2.4, 0.6, 0.25]} p={[0, 0.66, -0.37]} c={c} r={0.1} />
    <Box s={[0.25, 0.55, 0.95]} p={[-1.2, 0.45, 0]} c={c} r={0.1} />
    <Box s={[0.25, 0.55, 0.95]} p={[1.2, 0.45, 0]} c={c} r={0.1} />
    <Box s={[0.55, 0.4, 0.15]} p={[-0.7, 0.62, -0.18]} c="#E9C9A8" r={0.07} rot={[0.2, 0.15, 0]} />
  </G>
);
export const CoffeeTable: React.FC<GP> = (g) => (
  <G {...g}>
    <Box s={[1.1, 0.06, 0.6]} p={[0, 0.4, 0]} c="#B08A66" r={0.02} />
    <Box s={[1.0, 0.36, 0.5]} p={[0, 0.2, 0]} c="#8A6A52" r={0.03} />
    <Box s={[0.3, 0.04, 0.22]} p={[0.25, 0.45, 0]} c="#C9765C" />
  </G>
);
export const Rug: React.FC<GP & { w?: number; d?: number; c?: string }> = ({ w = 3, d = 2, c = "#C9B79C", ...g }) => (
  <G {...g}>
    <Box s={[w, 0.02, d]} p={[0, 0.011, 0]} c={c} r={0.008} shadow={false} />
  </G>
);
export const FloorLamp: React.FC<GP & { on?: number }> = ({ on = 1, ...g }) => (
  <G {...g}>
    <mesh geometry={cyl(0.18, 0.2, 0.04, 14)} material={std("#2E2B29")} position={[0, 0.02, 0]} />
    <mesh geometry={cyl(0.02, 0.02, 1.5, 6)} material={std("#2E2B29", 0.4, 0.5)} position={[0, 0.77, 0]} />
    <mesh geometry={cyl(0.18, 0.28, 0.3, 14)} material={std("#F4E6CF", 0.7, 0, "#FFD39A", 1.4 * on)} position={[0, 1.6, 0]} />
    {on > 0.01 ? <pointLight position={[0, 1.45, 0]} intensity={4 * on} distance={6} decay={1.6} color="#FFC890" /> : null}
  </G>
);
export const Plant: React.FC<GP & { s?: number }> = ({ s = 1, ...g }) => (
  <G {...g}>
    <mesh geometry={cyl(0.18 * s, 0.14 * s, 0.34 * s, 10)} material={std("#C9765C", 0.8)} position={[0, 0.17 * s, 0]} castShadow />
    <mesh geometry={facet(1, 4)} material={std("#6E9A6A", 0.85)} position={[0, 0.62 * s, 0]} scale={[0.34 * s, 0.42 * s, 0.34 * s]} castShadow />
  </G>
);
export const Bookshelf: React.FC<GP> = (g) => (
  <G {...g}>
    <Box s={[1.2, 1.9, 0.35]} p={[0, 0.95, 0]} c="#8A6A52" />
    {[0.35, 0.8, 1.25, 1.65].map((y, r) =>
      Array.from({ length: 6 }, (_, i) => (
        <Box key={`${r}${i}`} s={[0.1, 0.28, 0.24]} p={[-0.45 + i * 0.17 + ((r * 3 + i) % 2) * 0.02, y + 0.14, 0.04]} c={["#C9765C", "#E9E1D3", "#3F5E73", "#E8C25A", "#7C8C7A", "#B9A48A"][(i + r) % 6]} shadow={false} />
      )),
    )}
  </G>
);
export const TV: React.FC<GP & { on?: number }> = ({ on = 0.6, ...g }) => (
  <G {...g}>
    <Box s={[1.6, 0.5, 0.42]} p={[0, 0.25, 0]} c="#3B3733" />
    <Box s={[1.5, 0.86, 0.05]} p={[0, 1.0, 0]} c="#111214" r={0.015} />
    <mesh geometry={rbox(1.42, 0.78, 0.01, 0.004)} material={std("#0D0E12", 0.2, 0, "#9FB8D8", 0.9 * on)} position={[0, 1.0, 0.03]} />
  </G>
);
/** Paper stack; `n` sheets visible, slight mess when `messy`. */
export const Papers: React.FC<GP & { n?: number; messy?: number }> = ({ n = 6, messy = 0.5, ...g }) => (
  <G {...g}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} s={[0.21, 0.006, 0.29]} p={[Math.sin(i * 2.3) * 0.03 * messy, 0.004 + i * 0.008, Math.cos(i * 1.7) * 0.03 * messy]} rot={[0, Math.sin(i * 3.1) * 0.25 * messy, 0]} c="#F7F5EF" r={0.002} shadow={false} />
    ))}
  </G>
);
export const Phone: React.FC<GP & { screen?: number }> = ({ screen = 1, ...g }) => (
  <G {...g}>
    <Box s={[0.075, 0.15, 0.01]} c="#1C1D22" r={0.008} />
    <mesh geometry={rbox(0.066, 0.135, 0.002, 0.006)} material={std("#0D0E12", 0.2, 0, "#E6ECFF", 1.4 * screen)} position={[0, 0, 0.006]} />
  </G>
);
export const Door: React.FC<GP & { open?: number }> = ({ open = 0, ...g }) => (
  <G {...g}>
    <Box s={[1.1, 0.12, 0.2]} p={[0, 2.2, 0]} c="#E9E1D3" />
    <group position={[-0.5, 0, 0]} rotation={[0, open * 1.4, 0]}>
      <Box s={[1.0, 2.1, 0.06]} p={[0.5, 1.05, 0]} c="#8A6A52" />
      <Box s={[0.04, 0.04, 0.1]} p={[0.88, 1.0, 0.05]} c="#C9B79C" />
    </group>
  </G>
);
export const Wardrobe: React.FC<GP> = (g) => (
  <G {...g}>
    <Box s={[1.2, 2.1, 0.6]} p={[0, 1.05, 0]} c="#B9A48A" />
    <Box s={[0.01, 1.9, 0.01]} p={[0, 1.05, 0.305]} c="#8A7A66" shadow={false} />
  </G>
);
