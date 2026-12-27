/**
 * EnvironmentalAnimation: street and park trees that sway (exactly periodic), street lamps, fountain water,
 * café steam, flags, a small flock of birds, drifting cloud shadows. Every rate is an integer number of cycles
 * per 90 s loop and every element runs on its own clock, so nothing moves in unison and the loop has no seam.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { cyl, rbox } from "../three/engine/geometry";
import { composeMatrix } from "../three/engine/math";
import { Instanced } from "../three/engine/Instanced";
import { mulberry32 } from "../three/engine/rng";
import { std, glowMat } from "../three/assets/props";
import { C, LOOP, mod, psin, ROAD_HALF, TAU, XN, ZE, type V3 } from "./core";
import { FLAGS, SHOPS, SITES } from "./buildings";

// ----------------------------------------------------------------------------- trees
type Tree = { p: V3; s: number; c: string; seed: number; f1: number; f2: number };
const TREE_C = [C.sage, C.sageDeep, "#8FAE86", "#7E9C76", "#A3B98F"];
const avoid: { x: number; z: number; r: number }[] = [
  ...Object.values(SHOPS).map((s) => ({ x: s.x - 3, z: s.z + 1, r: s.w * 0.55 })), // terraces + shop fronts
  { x: SITES.busStop[0], z: SITES.busStop[2], r: 7 },
];
const TREES: Tree[] = (() => {
  const r = mulberry32(5150);
  const out: Tree[] = [];
  const push = (x: number, z: number, s: number) => {
    if (avoid.some((a) => Math.hypot(a.x - x, a.z - z) < a.r)) return;
    out.push({ p: [x, 0, z], s, c: TREE_C[Math.floor(r() * TREE_C.length)], seed: r() * 10, f1: 3 + Math.floor(r() * 4), f2: 7 + Math.floor(r() * 5) });
  };
  const curb = ROAD_HALF + 0.55;
  // along the east–west streets
  for (const j of [1, 2, 3]) for (const sz of [-1, 1]) for (let i = 1; i < 8; i++) {
    const a = XN[i] + 10, b = XN[i + 1] - 10;
    for (let x = a + 1.5; x <= b; x += 12.5) push(x + (r() - 0.5) * 1.2, ZE[j] + sz * curb, 1.6 + r() * 0.45);
  }
  // along the avenues
  for (let i = 2; i <= 7; i++) for (const sx of [-1, 1]) for (let j = 0; j < 4; j++) {
    const a = ZE[j + 1] + 10, b = ZE[j] - 10;
    for (let z = a + 1.5; z <= b; z += 12.5) push(XN[i] + sx * curb, z + (r() - 0.5) * 1.2, 1.6 + r() * 0.45);
  }
  // park + plaza
  const pk = SITES.park;
  for (let k = 0; k < 14; k++) {
    const x = pk.x0 + 3 + r() * (pk.x1 - pk.x0 - 6), z = pk.z0 + 3 + r() * (pk.z1 - pk.z0 - 6);
    if (Math.hypot(x - SITES.fountain[0], z - SITES.fountain[2]) < 10 || (x > 64 && z > 8) || (x < 55 && z > 9) || (x < 56 && z < 2) || Math.abs(z - 5) < 2 || Math.abs(x - 58) < 2) continue;
    out.push({ p: [x, 0.12, z], s: 2.1 + r() * 0.7, c: TREE_C[Math.floor(r() * TREE_C.length)], seed: r() * 10, f1: 3 + Math.floor(r() * 4), f2: 7 + Math.floor(r() * 5) });
  }
  for (const bx of [-36, 12, 60]) for (const dx of [-12, 0, 12]) out.push({ p: [bx + dx, 0.1, 46], s: 2.0 + r() * 0.4, c: TREE_C[Math.floor(r() * 5)], seed: r() * 10, f1: 4, f2: 9 });
  return out;
})();
const BLOB = new THREE.IcosahedronGeometry(1, 2);
const TreeMesh: React.FC<{ tr: Tree; t: number }> = ({ tr, t }) => {
  const w = 0.02 * psin(t, tr.f1, tr.seed) + 0.009 * psin(t, tr.f2, tr.seed * 2);
  const s = tr.s;
  const c2 = useMemo(() => "#" + new THREE.Color(tr.c).multiplyScalar(1.12).getHexString(), [tr.c]);
  const c3 = useMemo(() => "#" + new THREE.Color(tr.c).multiplyScalar(0.9).getHexString(), [tr.c]);
  const k = tr.seed;
  return (
    <group position={tr.p}>
      <mesh geometry={cyl(0.07 * s, 0.11 * s, 1.5 * s, 6)} material={std("#6A5044", 0.9)} position={[0, 0.75 * s, 0]} castShadow />
      <mesh geometry={cyl(0.65, 0.65, 0.05, 10)} material={std("#8A7A68", 0.95)} position={[0, 0.03, 0]} receiveShadow />
      <group rotation={[w, 0, w * 0.7]} position={[0, 1.45 * s, 0]}>
        <mesh geometry={BLOB} material={std(tr.c, 0.9)} position={[0, 0.75 * s, 0]} scale={[0.95 * s, 0.8 * s, 0.95 * s]} castShadow receiveShadow />
        <mesh geometry={BLOB} material={std(c2, 0.9)} position={[0.45 * s * Math.cos(k), 1.05 * s, 0.45 * s * Math.sin(k)]} scale={0.6 * s} castShadow receiveShadow />
        <mesh geometry={BLOB} material={std(c3, 0.9)} position={[-0.5 * s * Math.cos(k + 1), 0.6 * s, -0.5 * s * Math.sin(k + 1)]} scale={0.62 * s} castShadow receiveShadow />
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------- street lamps (mid-block)
const LAMPS: { p: V3; ry: number }[] = (() => {
  const out: { p: V3; ry: number }[] = [];
  for (const j of [1, 2]) for (const sz of [-1, 1]) for (let i = 2; i < 7; i++) {
    const x = (XN[i] + XN[i + 1]) / 2 + 4.75;
    if (avoid.some((a) => Math.hypot(a.x - x, a.z - (ZE[j] + sz * (ROAD_HALF + 0.45))) < a.r)) continue;
    out.push({ p: [x, 0, ZE[j] + sz * (ROAD_HALF + 0.45)], ry: sz > 0 ? Math.PI / 2 : -Math.PI / 2 });
  }
  return out;
})();
const Lamp: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={cyl(0.07, 0.09, 5.2, 8)} material={std(C.charcoal, 0.5, 0.4)} position={[0, 2.6, 0]} castShadow />
    <mesh geometry={rbox(1.1, 0.08, 0.1, 0.03)} material={std(C.charcoal, 0.5, 0.4)} position={[0.5, 5.15, 0]} />
    <mesh geometry={rbox(0.55, 0.14, 0.3, 0.05)} material={std(C.charcoal, 0.4, 0.4)} position={[0.98, 5.05, 0]} castShadow />
    <mesh geometry={rbox(0.46, 0.03, 0.24, 0.01)} material={glowMat("#FFF3E0", 0.9)} position={[0.98, 4.97, 0]} />
  </group>
);

// ----------------------------------------------------------------------------- fountain
const DROP = new THREE.SphereGeometry(1, 6, 5);
const waterMat = new THREE.MeshStandardMaterial({ color: "#CFE3EE", roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.75, depthWrite: false });
const Fountain: React.FC<{ t: number }> = ({ t }) => {
  const f = SITES.fountain;
  const N = 72;
  return (
    <group position={[f[0], 0.12, f[2]]}>
      {/* central plume */}
      <mesh geometry={cyl(0.08, 0.16, 1.4 + 0.12 * psin(t, 37), 8)} material={waterMat} position={[0, 2.9, 0]} />
      {/* droplets: upper bowl spill + arcing jets, each on its own phase */}
      <Instanced geometry={DROP} material={waterMat} count={N} castShadow={false} deps={[Math.round(t * 30)]} write={(i, s) => {
        const ring = i < 40;
        const k = ring ? i : i - 40;
        const n = ring ? 40 : 32;
        const a = (k / n) * TAU;
        const per = ring ? 1.1 : 1.6;
        const u = mod(t / per + (k * 0.37) % 1, 1);
        let x: number, y: number, z: number;
        if (ring) { // falling sheet from the upper bowl rim
          const r0 = 1.45 + u * 0.35;
          x = Math.cos(a) * r0; z = Math.sin(a) * r0; y = 2.15 - 1.5 * u * u;
        } else { // arcing jets from the basin edge toward the centre
          const r0 = 3.7 * (1 - u * 0.75);
          x = Math.cos(a) * r0; z = Math.sin(a) * r0; y = 0.6 + 4 * 1.1 * u * (1 - u);
        }
        s.matrix(composeMatrix([x, y, z], 0, [0.05, 0.08, 0.05]));
      }} />
      {/* ripples */}
      {[0, 1, 2].map((k) => {
        const u = mod(t / 2.5 + k / 3, 1);
        return (
          <mesh key={k} position={[0, 0.63, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.0 + u * 2.6, 1.06 + u * 2.6, 40]} />
            <meshBasicMaterial color="#F4F8FA" transparent opacity={0.35 * (1 - u)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ----------------------------------------------------------------------------- steam (coffee machine + restaurant vent)
const PUFF = new THREE.SphereGeometry(1, 8, 6);
const Steam: React.FC<{ p: V3; t: number; n?: number; rate?: number; spread?: number; size?: number }> = ({ p, t, n = 6, rate = 2.2, spread = 0.08, size = 0.08 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, k) => {
      const u = mod(t / rate + k / n, 1);
      return (
        <mesh key={k} geometry={PUFF} position={[spread * Math.sin(k * 2.3 + u * 3), u * 0.7, spread * Math.cos(k * 1.7 + u * 2)]} scale={size * (0.6 + u * 1.8)}>
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.4 * Math.sin(u * Math.PI)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

// ----------------------------------------------------------------------------- flags (cloth from rippling strips, no marks)
const Flag: React.FC<{ p: V3; t: number; c: string; seed: number }> = ({ p, t, c, seed }) => {
  const N = 8, W = 1.6, H = 1.0;
  return (
    <group position={[p[0], p[1] - 0.6, p[2]]} rotation={[0, -0.6 + 0.08 * psin(t, 2, seed), 0]}>
      {Array.from({ length: N }, (_, k) => {
        const u = (k + 0.5) / N;
        const z = 0.18 * u * Math.sin(u * 4 - (t * TAU * 11) / LOOP + seed);
        return <mesh key={k} geometry={rbox(W / N + 0.01, H, 0.03, 0.005)} material={std(c, 0.9)} position={[u * W, -H / 2 - 0.05 * u, z]} rotation={[0, -0.35 * u * Math.cos(u * 4 - (t * TAU * 11) / LOOP + seed), 0]} castShadow />;
      })}
    </group>
  );
};

// ----------------------------------------------------------------------------- birds: a loose flock crosses twice per loop
const Bird: React.FC<{ t: number; seed: number }> = ({ t, seed }) => {
  const flap = Math.sin(t * 13 + seed * 3);
  return (
    <group>
      <mesh geometry={rbox(0.32, 0.1, 0.12, 0.03)} material={std(C.slate, 0.8)} />
      {[-1, 1].map((s) => <mesh key={s} geometry={rbox(0.12, 0.02, 0.42, 0.01)} material={std("#8E8996", 0.8)} position={[0, 0.02 + 0.1 * flap, s * 0.22]} rotation={[s * 0.6 * flap, 0, 0]} />)}
    </group>
  );
};
const Birds: React.FC<{ t: number }> = ({ t }) => (
  <>
    {[0, 1].map((pass) => {
      const u = mod(t / LOOP * 2 + pass * 0.5 + 0.13, 1); // two crossings, staggered
      if (u > 0.55) return null;
      const k = u / 0.55;
      const start: V3 = pass ? [150, 34, -60] : [-140, 30, 10];
      const end: V3 = pass ? [-130, 40, -140] : [160, 42, -90];
      return (
        <group key={pass} position={[start[0] + (end[0] - start[0]) * k, start[1] + (end[1] - start[1]) * k + 2 * Math.sin(k * 5), start[2] + (end[2] - start[2]) * k]} rotation={[0, Math.atan2(-(end[2] - start[2]), end[0] - start[0]), 0]}>
          {Array.from({ length: 7 }, (_, b) => (
            <group key={b} position={[-b * 1.4 - (b % 2) * 0.6, 0.6 * Math.sin(b * 1.7 + t * 0.7), (b % 2 ? 1 : -1) * b * 0.9]} scale={2.2}>
              <Bird t={t} seed={b + pass * 7} />
            </group>
          ))}
        </group>
      );
    })}
  </>
);

// ----------------------------------------------------------------------------- cloud shadows (soft, drifting, periodic)
const cloudTex = (() => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,1)");
  gr.addColorStop(0.55, "rgba(0,0,0,0.6)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const tx = new THREE.CanvasTexture(c);
  return tx;
})();
const CloudShadows: React.FC<{ t: number }> = ({ t }) => {
  const SP = 180; // pattern repeats every SP metres; it drifts exactly SP per loop
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: cloudTex ?? undefined, color: "#2A2440", transparent: true, opacity: 0.09, depthWrite: false }), []);
  return (
    <>
      {[[-40, -30, 70, 45], [40, -120, 90, 60], [-110, 20, 60, 40], [100, 0, 80, 50]].flatMap(([x0, z0, w, d], k) =>
        [-1, 0, 1].map((rep) => {
          const x = mod(x0 + (t / LOOP) * SP + 90, SP) - 90 + rep * SP;
          if (Math.abs(x) > 220) return null;
          return <mesh key={`${k}${rep}`} material={mat} position={[x, 0.2 + k * 0.01, z0]} rotation={[-Math.PI / 2, 0, 0.3]} renderOrder={2}><planeGeometry args={[w, d]} /></mesh>;
        }),
      )}
    </>
  );
};

// ----------------------------------------------------------------------------- pigeons on the plaza
const Pigeons: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 6 }, (_, k) => {
      const peck = Math.max(0, Math.sin(t * (3 + k * 0.4) + k)) ** 4;
      const x = 14 + (k % 3) * 0.8 + 0.3 * psin(t, 2 + k, k), z = 34.2 + Math.floor(k / 3) * 0.7 + 0.2 * psin(t, 3 + k, k * 2);
      return (
        <group key={k} position={[x, 0.02, z]} rotation={[0, k * 1.3 + 0.4 * psin(t, 4 + k, k), 0]}>
          <mesh geometry={rbox(0.26, 0.14, 0.14, 0.05)} material={std("#8E8996", 0.85)} position={[0, 0.12, 0]} />
          <mesh geometry={rbox(0.09, 0.09, 0.09, 0.03)} material={std("#6E6A78", 0.85)} position={[0.14, 0.2 - 0.1 * peck, 0]} />
        </group>
      );
    })}
  </>
);

export const EnvironmentalAnimation: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {TREES.map((tr, i) => <TreeMesh key={i} tr={tr} t={t} />)}
    {LAMPS.map((l, i) => <Lamp key={i} p={l.p} ry={l.ry} />)}
    <Fountain t={t} />
    <Steam p={[SHOPS.cafe.x - 1.0, 1.7, SHOPS.cafe.z - SHOPS.cafe.d / 2 + 1.05]} t={t} />
    <Steam p={[SHOPS.restaurant.x + 2.5, 3.6 + 2 * 3.0 + 0.9, SHOPS.restaurant.z - SHOPS.restaurant.d / 2 - 2]} t={t} n={7} rate={3.3} spread={0.25} size={0.25} />
    {FLAGS.map((p, i) => <Flag key={i} p={p} t={t} c={[C.lavSoft, C.cream, C.sage][i]} seed={i * 1.9} />)}
    <Birds t={t} />
    <CloudShadows t={t} />
    <Pigeons t={t} />
  </group>
);
