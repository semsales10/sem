import React, { useMemo } from "react";
import * as THREE from "three";
import { cyl, facet, rbox } from "../engine/geometry";
import { Instanced } from "../engine/Instanced";
import { composeMatrix, type V3 } from "../engine/math";
import { mulberry32, range } from "../engine/rng";
import { Box, glassMat, glowMat, Plant, std } from "../assets/props";

type GP = { position?: V3; rotationY?: number; scale?: number };
const G: React.FC<GP & { children: React.ReactNode }> = ({ position = [0, 0, 0], rotationY = 0, scale = 1, children }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    {children}
  </group>
);

// ---------------------------------------------------------------- small props
export const Keys: React.FC<GP & { held?: boolean }> = (g) => (
  <G {...g}>
    <mesh geometry={cyl(0.025, 0.025, 0.006, 12)} material={std("#C9B27A", 0.3, 0.8)} rotation={[Math.PI / 2, 0, 0]} />
    <Box s={[0.012, 0.06, 0.004]} p={[0.012, -0.04, 0]} c="#B9B4AC" r={0.002} />
    <Box s={[0.012, 0.05, 0.004]} p={[-0.01, -0.035, 0]} c="#C9A15E" r={0.002} />
  </G>
);
export const PhoneMesh: React.FC<GP & { lit?: number; color?: string }> = ({ lit = 1, color = "#DCE4FF", ...g }) => (
  <G {...g}>
    <Box s={[0.075, 0.15, 0.012]} c="#1E1F24" r={0.008} />
    <mesh geometry={rbox(0.066, 0.135, 0.002, 0.004)} material={glowMat(color, 0.6 + 1.2 * lit)} position={[0, 0, 0.0065]} />
  </G>
);
export const Cup: React.FC<GP & { c?: string }> = ({ c = "#F4F1EA", ...g }) => (
  <G {...g}>
    <mesh geometry={cyl(0.04, 0.032, 0.11, 10)} material={std(c, 0.6)} position={[0, 0.055, 0]} castShadow />
    <mesh geometry={cyl(0.042, 0.042, 0.015, 10)} material={std("#6B4226", 0.6)} position={[0, 0.115, 0]} />
    <mesh geometry={cyl(0.043, 0.043, 0.03, 10)} material={std("#C9A374", 0.9)} position={[0, 0.05, 0]} />
  </G>
);
export const Frame: React.FC<GP & { w?: number; h?: number; art?: string }> = ({ w = 0.5, h = 0.4, art = "#9DB4C8", ...g }) => (
  <G {...g}>
    <Box s={[w, h, 0.03]} c="#3B3733" r={0.008} />
    <Box s={[w - 0.08, h - 0.08, 0.01]} p={[0, 0, 0.016]} c="#F4F1EA" r={0.004} shadow={false} />
    <Box s={[w - 0.16, h - 0.16, 0.01]} p={[0, 0, 0.022]} c={art} r={0.004} shadow={false} />
  </G>
);
export const Curtain: React.FC<GP & { w?: number; h?: number; c?: string }> = ({ w = 0.6, h = 1.9, c = "#E3D3B8", ...g }) => (
  <G {...g}>
    {Array.from({ length: 4 }, (_, i) => (
      <Box key={i} s={[w / 4 + 0.02, h, 0.05]} p={[-w / 2 + (i + 0.5) * (w / 4), -h / 2, (i % 2) * 0.04]} c={c} r={0.02} />
    ))}
  </G>
);
export const Bench: React.FC<GP> = (g) => (
  <G {...g}>
    {[-0.12, 0.0, 0.12].map((z, i) => <Box key={i} s={[1.7, 0.05, 0.11]} p={[0, 0.45, z]} c="#A87A52" r={0.015} />)}
    {[0.0, 0.13].map((y, i) => <Box key={i} s={[1.7, 0.1, 0.05]} p={[0, 0.66 + y, -0.21 - y * 0.15]} rot={[-0.15, 0, 0]} c="#A87A52" r={0.015} />)}
    {[-0.75, 0.75].map((x) => (
      <group key={x}>
        <Box s={[0.06, 0.45, 0.4]} p={[x, 0.22, 0]} c="#3B3733" r={0.015} />
        <Box s={[0.06, 0.5, 0.06]} p={[x, 0.72, -0.22]} c="#3B3733" r={0.015} />
      </group>
    ))}
  </G>
);
/** Layered geometric tree (stacked bevelled tiers on a trunk). `sway` from wind time. */
export const LayerTree: React.FC<GP & { s?: number; c?: string; t?: number; seed?: number }> = ({ s = 1, c = "#6E9A6A", t = 0, seed = 0, ...g }) => {
  const w = 0.03 * Math.sin(t * 0.9 + seed) + 0.015 * Math.sin(t * 2.1 + seed * 2);
  const c2 = "#" + new THREE.Color(c).multiplyScalar(1.12).getHexString();
  return (
    <G {...g}>
      <mesh geometry={cyl(0.08 * s, 0.13 * s, 1.5 * s, 6)} material={std("#6A5044", 0.9)} position={[0, 0.75 * s, 0]} castShadow />
      <group rotation={[w, 0, w * 0.7]} position={[0, 1.3 * s, 0]}>
        {[
          [1.5, 0.55, 0.3],
          [1.15, 0.5, 0.82],
          [0.75, 0.45, 1.28],
        ].map(([r, h, y], i) => (
          <mesh key={i} geometry={rbox(r * s, h * s, r * s, 0.12 * s, 2)} material={std(i % 2 ? c2 : c, 0.85)} position={[0, y * s, 0]} rotation={[0, i * 0.5 + seed, 0]} castShadow receiveShadow />
        ))}
      </group>
    </G>
  );
};
/** Bicycle facing +X with a rider pose supplied by caller. dist = metres travelled (wheel spin). */
export const Bike: React.FC<GP & { dist: number; color?: string; children?: React.ReactNode }> = ({ dist, color = "#C9765C", children, ...g }) => {
  const rot = -dist / 0.34;
  return (
    <G {...g}>
      {[0.55, -0.55].map((x) => (
        <group key={x} position={[x, 0.34, 0]} rotation={[0, 0, rot]}>
          <mesh material={std("#1E1F24", 0.6)}>
            <torusGeometry args={[0.32, 0.03, 6, 20]} />
          </mesh>
          <Box s={[0.6, 0.015, 0.015]} c="#B9B4AC" shadow={false} />
          <Box s={[0.015, 0.6, 0.015]} c="#B9B4AC" shadow={false} />
        </group>
      ))}
      <Box s={[0.95, 0.05, 0.05]} p={[0, 0.62, 0]} rot={[0, 0, 0.05]} c={color} />
      <Box s={[0.05, 0.6, 0.05]} p={[-0.18, 0.55, 0]} rot={[0, 0, 0.25]} c={color} />
      <Box s={[0.05, 0.55, 0.05]} p={[0.5, 0.62, 0]} rot={[0, 0, -0.3]} c={color} />
      <Box s={[0.22, 0.05, 0.12]} p={[-0.22, 0.88, 0]} c="#2B2522" />
      <Box s={[0.05, 0.05, 0.5]} p={[0.58, 0.95, 0]} c="#2B2522" />
      {children}
    </G>
  );
};

// ---------------------------------------------------------------- coffee shop (front open toward +Z)
export const CoffeeShop: React.FC<GP & { t: number }> = ({ t, ...g }) => (
  <G {...g}>
    <mesh geometry={rbox(10, 0.3, 7, 0.05)} material={std("#A88462", 0.75)} position={[0, -0.15, 0]} receiveShadow castShadow />
    {/* checker tiles near counter */}
    {Array.from({ length: 10 }, (_, i) => <Box key={i} s={[1.0, 0.01, 1.5]} p={[-4.5 + i, 0.006, -1.6]} c={i % 2 ? "#E9E1D3" : "#3B3733"} r={0.002} shadow={false} />)}
    <Box s={[10, 3.4, 0.2]} p={[0, 1.7, -3.5]} c="#3E5A4A" />
    <Box s={[0.2, 3.4, 7]} p={[-5, 1.7, 0]} c="#E9E1D3" />
    {/* menu boards */}
    {[-2.2, 0, 2.2].map((x, i) => (
      <group key={x} position={[x, 2.55, -3.38]}>
        <Box s={[1.8, 0.9, 0.05]} c="#1E2420" />
        {Array.from({ length: 4 }, (_, k) => <Box key={k} s={[1.2 - (k % 2) * 0.3, 0.05, 0.01]} p={[-0.1, 0.25 - k * 0.15, 0.03]} c="#E9E1D3" shadow={false} />)}
        <Box s={[0.3, 0.12, 0.01]} p={[0.6, 0.27, 0.03]} c={["#E8C25A", "#C9765C", "#9DB4C8"][i]} shadow={false} />
      </group>
    ))}
    {/* shelves with jars and cups */}
    {[1.55, 1.95].map((y) => (
      <group key={y}>
        <Box s={[3.2, 0.05, 0.3]} p={[-3.2, y, -3.25]} c="#A87A52" />
        {Array.from({ length: 7 }, (_, k) => <mesh key={k} geometry={cyl(0.07, 0.07, 0.2, 8)} material={std(["#C9765C", "#E9E1D3", "#6E9A6A", "#E8C25A"][(k + y * 10) % 4 | 0], 0.5)} position={[-4.5 + k * 0.42, y + 0.12, -3.25]} castShadow />)}
      </group>
    ))}
    {/* counter */}
    <Box s={[6.5, 1.05, 0.9]} p={[0.6, 0.525, -1.3]} c="#E9E1D3" r={0.04} />
    <Box s={[6.7, 0.06, 1.0]} p={[0.6, 1.08, -1.3]} c="#6B4F3A" r={0.02} />
    {Array.from({ length: 13 }, (_, i) => <Box key={i} s={[0.03, 0.9, 0.02]} p={[-2.5 + i * 0.5, 0.5, -0.84]} c="#C9B79C" shadow={false} />)}
    {/* espresso machine */}
    <group position={[-1.2, 1.11, -1.45]}>
      <Box s={[0.9, 0.5, 0.5]} p={[0, 0.25, 0]} c="#B9B4AC" r={0.05} />
      <Box s={[0.92, 0.08, 0.52]} p={[0, 0.52, 0]} c="#8E8A82" />
      {[-0.25, 0.25].map((x) => (
        <group key={x}>
          <mesh geometry={cyl(0.045, 0.045, 0.1, 10)} material={std("#3B3733", 0.4, 0.6)} position={[x, 0.08, 0.27]} />
          <Cup position={[x, -0.05, 0.3]} scale={0.7} />
        </group>
      ))}
      <mesh geometry={cyl(0.02, 0.02, 0.4, 6)} material={std("#D9D4CA", 0.2, 0.9)} position={[0.42, 0.65, 0.1]} />
      {/* steam */}
      {[0, 1, 2].map((k) => {
        const u = (t * 0.5 + k / 3) % 1;
        return <mesh key={k} geometry={facet(0, 3)} material={glassMat("#FFFFFF", 0.35 * (1 - u))} position={[0.42 + u * 0.05, 0.9 + u * 0.5, 0.1]} scale={0.05 + u * 0.12} />;
      })}
    </group>
    {/* pastry display */}
    <group position={[1.8, 1.11, -1.3]}>
      <mesh geometry={rbox(1.4, 0.5, 0.7, 0.03)} material={glassMat("#E6F0F4", 0.25)} position={[0, 0.25, 0]} />
      {Array.from({ length: 8 }, (_, i) => <Box key={i} s={[0.2, 0.09, 0.14]} p={[-0.5 + (i % 4) * 0.33, 0.07 + Math.floor(i / 4) * 0.2, 0]} c={["#D9A65E", "#C9765C", "#E8C25A", "#8A5A44"][i % 4]} r={0.04} />)}
    </group>
    <Box s={[0.4, 0.3, 0.35]} p={[3.2, 1.26, -1.35]} c="#3B3733" />
    <PhoneMesh position={[3.2, 1.45, -1.18]} rotationY={0} scale={1.6} lit={0.6} color="#EAD9B8" />
    {/* pendant lamps */}
    {[-2, 0.6, 3.0].map((x) => (
      <group key={x} position={[x, 2.6, -1.2]}>
        <mesh geometry={cyl(0.008, 0.008, 1.0, 4)} material={std("#2B2522")} position={[0, 0.5, 0]} />
        <mesh geometry={cyl(0.08, 0.22, 0.2, 10)} material={std("#2E3A30", 0.5)} />
        <mesh geometry={cyl(0.07, 0.07, 0.04, 10)} material={glowMat("#FFE2B4", 3)} position={[0, -0.1, 0]} />
        <pointLight position={[0, -0.25, 0]} color="#FFD9A6" intensity={3} distance={4} decay={2} />
      </group>
    ))}
    {/* tables + chairs */}
    {[[-3.2, 1.6], [-0.6, 2.2], [2.4, 1.7]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh geometry={cyl(0.4, 0.4, 0.04, 16)} material={std("#E9E1D3", 0.5)} position={[0, 0.74, 0]} castShadow receiveShadow />
        <mesh geometry={cyl(0.04, 0.05, 0.72, 6)} material={std("#2B2522")} position={[0, 0.37, 0]} castShadow />
        <Cup position={[0.12, 0.76, 0.05]} />
        {[-0.65, 0.65].map((dx) => (
          <group key={dx} position={[dx, 0, 0]}>
            <Box s={[0.42, 0.05, 0.42]} p={[0, 0.46, 0]} c="#6B4F3A" />
            <Box s={[0.05, 0.5, 0.42]} p={[dx > 0 ? 0.2 : -0.2, 0.72, 0]} c="#6B4F3A" />
            {[[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].map(([a, b], k) => <Box key={k} s={[0.03, 0.45, 0.03]} p={[a, 0.22, b]} c="#2B2522" r={0.01} />)}
          </group>
        ))}
      </group>
    ))}
    <Plant position={[-4.4, 0, 2.6]} s={1.4} />
    <Plant position={[4.4, 0, -2.9]} s={1.2} />
    {/* window front pillar + sign */}
    <Box s={[0.2, 3.4, 0.2]} p={[4.9, 1.7, 3.4]} c="#3E5A4A" />
  </G>
);

// ---------------------------------------------------------------- train car interior, travelling +X (scenery moves −X)
export const TrainCar: React.FC<GP & { t: number; speed?: number }> = ({ t, speed = 14, ...g }) => {
  const scen = useMemo(() => {
    const r = mulberry32(9);
    return Array.from({ length: 36 }, (_, i) => ({ x: i * 4.2, h: range(r, 3, 14), w: range(r, 2.2, 3.8), z: range(r, 7, 16), c: ["#C8B8A2", "#B9A48A", "#A88F78", "#D6C7B0", "#8E9A94", "#A6A39A"][i % 6], tree: r() < 0.35 }));
  }, []);
  const span = 36 * 4.2;
  const box = useMemo(() => {
    const b = new THREE.BoxGeometry(1, 1, 1);
    b.translate(0, 0.5, 0);
    return b;
  }, []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.85 }), []);
  return (
    <G {...g}>
      {/* shell: floor, ceiling, walls with window band */}
      <Box s={[12, 0.15, 3.0]} p={[0, -0.075, 0]} c="#5A5650" />
      <Box s={[12, 0.02, 1.0]} p={[0, 0.005, 0]} c="#8E8A82" shadow={false} />
      <Box s={[12, 0.1, 3.0]} p={[0, 2.35, 0]} c="#E9E4D8" />
      {[1, -1].map((s) => (
        <group key={s}>
          <Box s={[12, 0.95, 0.1]} p={[0, 0.47, 1.5 * s]} c="#D9D4CA" />
          <Box s={[12, 0.45, 0.1]} p={[0, 2.1, 1.5 * s]} c="#D9D4CA" />
          {Array.from({ length: 7 }, (_, i) => <Box key={i} s={[0.12, 0.95, 0.12]} p={[-6 + i * 2, 1.4, 1.5 * s]} c="#B9B4AC" />)}
          <mesh material={glassMat("#CFE3F2", 0.12)} position={[0, 1.4, 1.5 * s]} rotation={[0, s > 0 ? Math.PI : 0, 0]}>
            <planeGeometry args={[12, 0.95]} />
          </mesh>
          {/* seats facing each other */}
          {[-4.2, -1.4, 1.4, 4.2].map((x) => (
            <group key={x} position={[x, 0, 1.05 * s]}>
              {[-0.5, 0.5].map((dx) => (
                <group key={dx} position={[dx, 0, 0]}>
                  <Box s={[0.5, 0.12, 0.9]} p={[0, 0.48, 0]} c="#3E5A7A" r={0.04} />
                  <Box s={[0.1, 0.6, 0.9]} p={[dx > 0 ? 0.26 : -0.26, 0.82, 0]} c="#3E5A7A" r={0.04} />
                  <Box s={[0.46, 0.42, 0.8]} p={[0, 0.21, 0]} c="#2E3A48" />
                </group>
              ))}
            </group>
          ))}
        </group>
      ))}
      {/* poles + overhead rails + straps */}
      {[-5, -2.8, 0, 2.8, 5].map((x) => <mesh key={x} geometry={cyl(0.025, 0.025, 2.3, 8)} material={std("#D9D4CA", 0.2, 0.9)} position={[x, 1.15, 0]} />)}
      {[0.55, -0.55].map((z) => <Box key={z} s={[12, 0.04, 0.04]} p={[0, 2.05, z]} c="#D9D4CA" />)}
      {Array.from({ length: 10 }, (_, i) => <Box key={i} s={[0.03, 0.2, 0.03]} p={[-5 + i * 1.1, 1.92, 0.55]} c="#E8C25A" shadow={false} />)}
      {/* doors */}
      {[-6, 6].map((x) => <Box key={x} s={[0.1, 2.3, 1.2]} p={[x, 1.15, 0]} c="#B9B4AC" />)}
      {/* ceiling light strips */}
      {[0.6, -0.6].map((z) => <mesh key={z} geometry={rbox(11, 0.03, 0.12, 0.01)} material={glowMat("#FFF4E0", 1.6)} position={[0, 2.29, z]} />)}
      <pointLight position={[0, 2.0, 0]} color="#FFF1DC" intensity={6} distance={10} decay={2} />
      {/* scenery outside both windows */}
      {[1, -1].map((s) => (
        <Instanced
          key={s}
          geometry={box}
          material={m}
          count={scen.length}
          colors
          deps={[t]}
          write={(i, st) => {
            const q = scen[i];
            const x = ((((q.x - speed * t) % span) + span) % span) - span / 2;
            st.matrix(composeMatrix([x, -2.5, s * q.z], 0, [q.w, q.tree ? 4 : q.h, q.tree ? q.w : 3]));
            st.color(q.tree ? "#6E9A6A" : q.c);
          }}
        />
      ))}
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, -2.6, s * 10]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[160, 14]} />
          <meshStandardMaterial color="#8E9A7E" roughness={1} />
        </mesh>
      ))}
    </G>
  );
};

// ---------------------------------------------------------------- park
export const PARK_PATH: V3[] = [
  [-16, 0, 4],
  [-8, 0, 2.5],
  [0, 0, 2.0],
  [8, 0, 2.6],
  [16, 0, 4.5],
];
export const Park: React.FC<GP & { t: number }> = ({ t, ...g }) => {
  const flowers = useMemo(() => {
    const r = mulberry32(5);
    const out: { p: V3; c: string }[] = [];
    for (let i = 0; i < 260; i++) {
      const x = range(r, -18, 18);
      const z = range(r, -10, 12);
      if (Math.abs(z - 2.6) < 1.6) continue;
      out.push({ p: [x, 0.06, z], c: ["#E8C25A", "#F4F1EA", "#E3889A", "#C9765C", "#B9C8E8"][Math.floor(r() * 5)] });
    }
    return out;
  }, []);
  const grassTufts = useMemo(() => {
    const r = mulberry32(8);
    return Array.from({ length: 400 }, () => [range(r, -20, 20), range(r, -12, 14), range(r, 0, 6)] as V3).filter((p) => Math.abs(p[1] - 2.6) > 1.4);
  }, []);
  const geo = useMemo(() => rbox(0.08, 0.1, 0.08, 0.02), []);
  const tuft = useMemo(() => rbox(0.12, 0.08, 0.12, 0.03), []);
  const fm = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.7 }), []);
  const tm = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7FA86F", roughness: 0.95 }), []);
  const trees: [number, number, number, string][] = [
    [-12, -6, 1.3, "#6E9A6A"], [-6, -8, 1.5, "#5D8A62"], [3, -7.5, 1.4, "#7FA86F"], [11, -6.5, 1.6, "#6E9A6A"], [17, -3, 1.2, "#93B57A"],
    [-17, 9, 1.3, "#5D8A62"], [-9, 9.5, 1.1, "#7FA86F"], [6, 9, 1.4, "#6E9A6A"], [14, 10, 1.2, "#5D8A62"], [-2, 11, 1.0, "#93B57A"],
  ];
  return (
    <G {...g}>
      <mesh geometry={rbox(44, 0.4, 30, 0.1)} material={std("#8DB07A", 0.95)} position={[0, -0.2, 1]} receiveShadow />
      <mesh geometry={rbox(44.4, 0.6, 30.4, 0.1)} material={std("#6A5E52", 0.9)} position={[0, -0.65, 1]} receiveShadow />
      {/* winding path from segments */}
      {PARK_PATH.slice(1).map((b, i) => {
        const a = PARK_PATH[i];
        const dx = b[0] - a[0];
        const dz = b[2] - a[2];
        return <mesh key={i} geometry={rbox(Math.hypot(dx, dz) + 1.4, 0.04, 2.4, 0.02)} material={std("#D9C9A8", 0.95)} position={[(a[0] + b[0]) / 2, 0.02, (a[2] + b[2]) / 2]} rotation={[0, -Math.atan2(dz, dx), 0]} receiveShadow />;
      })}
      <mesh geometry={rbox(4.5, 0.04, 2.2, 0.02)} material={std("#D9C9A8", 0.95)} position={[1.5, 0.021, 0.2]} rotation={[0, 1.2, 0]} receiveShadow />
      <Instanced geometry={tuft} material={tm} count={grassTufts.length} castShadow={false} write={(i, s) => s.matrix(composeMatrix([grassTufts[i][0], 0.03, grassTufts[i][1]], grassTufts[i][2], [1, 1, 1]))} />
      <Instanced geometry={geo} material={fm} count={flowers.length} colors castShadow={false} write={(i, s) => { s.matrix(composeMatrix(flowers[i].p, i, [1, 1, 1])); s.color(flowers[i].c); }} />
      {trees.map(([x, z, s, c], i) => <LayerTree key={i} position={[x, 0, z]} s={s} c={c} t={t} seed={i * 1.3} />)}
      {/* benches along the path */}
      <Bench position={[0.2, 0, -0.1]} />
      <Bench position={[-9, 0, 0.6]} rotationY={0.15} />
      <Bench position={[9.5, 0, 0.9]} rotationY={-0.1} />
      {/* lamps */}
      {[-12, -4, 4, 12].map((x) => (
        <group key={x} position={[x, 0, 0.9]}>
          <mesh geometry={cyl(0.05, 0.07, 3.2, 6)} material={std("#2E3A30", 0.5)} position={[0, 1.6, 0]} castShadow />
          <Box s={[0.28, 0.28, 0.28]} p={[0, 3.3, 0]} c="#2E3A30" />
          <mesh geometry={rbox(0.2, 0.18, 0.2, 0.04)} material={glowMat("#FFE2B4", 0.6)} position={[0, 3.22, 0]} />
        </group>
      ))}
      {/* playground: slide + swing frame + sandbox */}
      <group position={[-7, 0, -3.8]} rotation={[0, 0.3, 0]}>
        <Box s={[1.2, 1.6, 1.2]} p={[0, 0.8, 0]} c="#E8C25A" r={0.06} />
        <Box s={[0.8, 0.08, 2.6]} p={[0, 0.85, 1.6]} rot={[-0.55, 0, 0]} c="#C9765C" />
        <Box s={[1.4, 0.1, 1.4]} p={[0, 1.65, 0]} c="#6E9A6A" />
      </group>
      <group position={[6.5, 0, -4.5]}>
        {[-1.3, 1.3].map((x) => (
          <group key={x}>
            <Box s={[0.1, 2.3, 0.1]} p={[x, 1.1, 0.5]} rot={[0.2, 0, 0]} c="#4A6A8A" />
            <Box s={[0.1, 2.3, 0.1]} p={[x, 1.1, -0.5]} rot={[-0.2, 0, 0]} c="#4A6A8A" />
          </group>
        ))}
        <Box s={[2.8, 0.1, 0.1]} p={[0, 2.2, 0]} c="#4A6A8A" />
        {[-0.6, 0.6].map((x, i) => {
          const a = 0.35 * Math.sin(t * 1.9 + i * 1.6);
          return (
            <group key={x} position={[x, 2.2, 0]} rotation={[a, 0, 0]}>
              <Box s={[0.02, 1.6, 0.02]} p={[-0.2, -0.8, 0]} c="#B9B4AC" shadow={false} />
              <Box s={[0.02, 1.6, 0.02]} p={[0.2, -0.8, 0]} c="#B9B4AC" shadow={false} />
              <Box s={[0.5, 0.05, 0.22]} p={[0, -1.6, 0]} c="#C9765C" />
            </group>
          );
        })}
      </group>
      <group position={[-2.5, 0, -6]}>
        <Box s={[3, 0.25, 2.2]} p={[0, 0.12, 0]} c="#A87A52" />
        <Box s={[2.7, 0.06, 1.9]} p={[0, 0.24, 0]} c="#E9D9B0" />
      </group>
      {/* pond */}
      <mesh position={[13, 0.03, -1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.6, 8]} />
        <meshStandardMaterial color="#7FA6C2" roughness={0.15} metalness={0.2} />
      </mesh>
    </G>
  );
};
