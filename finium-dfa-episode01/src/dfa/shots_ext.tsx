/** DFAHeadquarters + shot 04 (exterior lateral dolly). Original neoclassical design; fictional. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { cyl } from "../three/engine/geometry";
import { composeMatrix } from "../three/engine/math";
import { Box, glowMat, std } from "../three/assets/props";
import { Instanced } from "../three/engine/Instanced";
import { canvasTex, DFAInstitutionalSeal, friezeTex, Panel, signTex } from "./identity";
import { Pigeon } from "./machinery";
import { cam, push, Shot, usePortrait } from "./camera";
import { L_EXT } from "./looks";
import type { SP } from "./shots_office";

const STONE = "#CFCABB";
const STONE_D = "#B9B3A3";
const POD = 1.19; // podium top
const COL_H = 8.5;
const COLS = [-10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5];

/** Transparent grime streak texture (mold running down from ledges). */
const moldTex = () =>
  canvasTex("mold", 512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    let s = 11;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 70; i++) {
      const x = r() * w;
      const len = h * (0.2 + r() * 0.8);
      const gr = g.createLinearGradient(0, 0, 0, len);
      const a = 0.18 + r() * 0.35;
      gr.addColorStop(0, `rgba(58,66,50,${a})`);
      gr.addColorStop(0.6, `rgba(70,78,60,${a * 0.5})`);
      gr.addColorStop(1, "rgba(70,78,60,0)");
      g.fillStyle = gr;
      g.fillRect(x, 0, 3 + r() * 16, len);
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(60,80,52,${0.1 + r() * 0.25})`;
      g.beginPath();
      g.arc(r() * w, r() * h * 0.25, 2 + r() * 9, 0, Math.PI * 2);
      g.fill();
    }
  });

const pedimentGeo = (w: number, h: number, d: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};

const Steps: React.FC = () => (
  <group>
    {Array.from({ length: 7 }, (_, i) => {
      const top = POD - i * 0.17;
      return <Box key={i} s={[26 - i * 0.0, top, 0.42]} p={[0, top / 2, 0.2 + i * 0.4]} c={i % 2 ? STONE : "#C8C2B2"} r={0.02} />;
    })}
    {/* cheek walls */}
    {[-13.6, 13.6].map((x) => <Box key={x} s={[1.2, POD + 0.4, 3.3]} p={[x, (POD + 0.4) / 2, 1.2]} c={STONE_D} r={0.03} />)}
  </group>
);

const MOSS_G = new THREE.BoxGeometry(1, 1, 1);
const MOSS_M = new THREE.MeshStandardMaterial({ color: "#5E6E48", roughness: 1 });
const WEED_G = new THREE.ConeGeometry(0.06, 0.32, 5);
const WEED_M = new THREE.MeshStandardMaterial({ color: "#6E7E4A", roughness: 1 });
const Moss: React.FC = () => (
  <>
    <Instanced
      geometry={MOSS_G}
      material={MOSS_M}
      count={46}
      colors
      castShadow={false}
      write={(i, set) => {
        const step = i % 7;
        const x = -12 + ((i * 7.31) % 24);
        const top = POD - step * 0.17;
        set.matrix(composeMatrix([x, top + 0.004, 0.02 + step * 0.4 + 0.02], (i * 0.7) % 3, [0.25 + ((i * 3.7) % 0.6), 0.02, 0.06 + ((i * 1.3) % 0.1)]));
        set.color(new THREE.Color(i % 3 ? "#5E6E48" : "#6F7A4E"));
      }}
    />
    <Instanced
      geometry={WEED_G}
      material={WEED_M}
      count={34}
      castShadow={false}
      write={(i, set) => {
        const step = i % 7;
        const x = -12.5 + ((i * 11.7) % 25);
        const top = POD - step * 0.17;
        set.matrix(composeMatrix([x, top + 0.12, 0.05 + step * 0.4], i, [1, 0.6 + (i % 4) * 0.25, 1], Math.sin(i) * 0.3, Math.cos(i * 1.3) * 0.3));
      }}
    />
  </>
);

const Column: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, POD, z]}>
    <Box s={[1.45, 0.35, 1.45]} p={[0, 0.175, 0]} c={STONE_D} r={0.03} />
    <mesh geometry={cyl(0.6, 0.62, 0.22, 24)} material={std(STONE, 0.9)} position={[0, 0.46, 0]} castShadow receiveShadow />
    <mesh geometry={cyl(0.5, 0.56, COL_H - 1.05, 20)} material={std(STONE, 0.88)} position={[0, 0.57 + (COL_H - 1.05) / 2, 0]} castShadow receiveShadow />
    {/* fluting suggestion: thin dark strips */}
    {Array.from({ length: 10 }, (_, k) => {
      const a = (k / 10) * Math.PI * 2;
      return <Box key={k} s={[0.04, COL_H - 1.4, 0.04]} p={[Math.sin(a) * 0.52, 0.75 + (COL_H - 1.4) / 2, Math.cos(a) * 0.52]} c="#B4AE9E" r={0.01} shadow={false} />;
    })}
    <mesh geometry={cyl(0.68, 0.5, 0.3, 20)} material={std(STONE, 0.9)} position={[0, COL_H - 0.33, 0]} castShadow />
    <Box s={[1.5, 0.2, 1.5]} p={[0, COL_H - 0.1, 0]} c={STONE_D} r={0.02} />
    {/* mold at the base and under the capital */}
    <Panel tex={moldTex()} tkey="mold-col" w={1.1} h={1.6} position={[0, 1.3, 0.58]} transparent rough={1} />
    <Panel tex={moldTex()} tkey="mold-col2" w={1.0} h={2.2} position={[0, COL_H - 1.6, 0.55]} transparent rough={1} />
  </group>
);

export const DFAHeadquarters: React.FC<{ t: number }> = ({ t }) => {
  const ped = useMemo(() => pedimentGeo(25.4, 3.3, 2.6), []);
  const entY = POD + COL_H;
  return (
    <group>
      {/* plaza, curb, road */}
      <Box s={[80, 0.1, 30]} p={[0, -0.05, 15]} c="#A9A598" r={0.01} />
      {Array.from({ length: 24 }, (_, i) => <Box key={i} s={[0.03, 0.005, 12]} p={[-30 + i * 2.6, 0.002, 9]} c="#97938A" shadow={false} />)}
      <Box s={[80, 0.18, 0.4]} p={[0, 0.09, 16]} c="#8E8B82" r={0.02} />
      <Box s={[80, 0.05, 14]} p={[0, -0.02, 23.4]} c="#55585A" r={0.01} />
      <Steps />
      <Moss />
      {/* podium */}
      <Box s={[27, POD, 8]} p={[0, POD / 2, -4]} c={STONE_D} r={0.02} />
      {/* cella wall with windows and the door */}
      <Box s={[24, 11.8, 1]} p={[0, POD + 5.9, -5.0]} c="#C4BEAE" r={0.02} />
      {[-9, -6, -3, 3, 6, 9].map((x) =>
        [3.4, 7.6].map((y) => (
          <group key={`${x}${y}`} position={[x, POD + y, -4.48]}>
            <Box s={[1.3, 2.4, 0.08]} c="#3A4048" r={0.01} />
            <Box s={[1.18, 2.28, 0.02]} p={[0, 0, 0.05]} m={std("#5E6E7A", 0.15, 0.4)} />
            <Box s={[0.06, 2.3, 0.04]} p={[0, 0, 0.07]} c="#3A4048" />
            <Box s={[1.2, 0.06, 0.04]} p={[0, 0.3, 0.07]} c="#3A4048" />
            <Box s={[1.6, 0.18, 0.3]} p={[0, -1.3, 0.12]} c={STONE_D} r={0.02} />
            {(x + y * 3) % 5 === 0 ? <Box s={[1.1, 1.0, 0.01]} p={[0, -0.5, 0.06]} m={glowMat("#E8DCB8", 0.9)} shadow={false} /> : null}
          </group>
        )),
      )}
      <group position={[0, POD, -4.45]}>
        <Box s={[3.4, 5.0, 0.3]} p={[0, 2.5, 0]} c={STONE_D} r={0.02} />
        <Box s={[2.6, 4.3, 0.12]} p={[0, 2.15, 0.12]} m={std("#6A5638", 0.45, 0.55)} />
        <Box s={[0.04, 4.3, 0.14]} p={[0, 2.15, 0.14]} c="#3E3220" />
        {[-0.3, 0.3].map((x) => <Box key={x} s={[0.06, 0.4, 0.08]} p={[x, 2.0, 0.22]} m={std("#B39A5A", 0.3, 0.8)} />)}
        <DFAInstitutionalSeal position={[0, 4.65, 0.2]} r={0.3} metal />
      </group>
      {/* colonnade */}
      {COLS.map((x) => <Column key={x} x={x} z={-1.3} />)}
      {/* entablature with the engraved frieze */}
      <Box s={[25.6, 0.5, 2.9]} p={[0, entY + 0.25, -1.3]} c={STONE_D} r={0.02} />
      <Box s={[25.4, 1.3, 2.6]} p={[0, entY + 1.15, -1.3]} c={STONE} r={0.02} />
      <Panel tex={friezeTex()} tkey="frieze" w={22} h={1.0} position={[0, entY + 1.15, 0.01]} rough={0.95} />
      <Box s={[26.2, 0.35, 3.2]} p={[0, entY + 1.98, -1.3]} c={STONE_D} r={0.02} />
      <Panel tex={moldTex()} tkey="mold-ent" w={25} h={0.7} position={[0, entY + 1.72, 0.02]} transparent rough={1} />
      <Panel tex={moldTex()} tkey="mold-ent2" w={25} h={0.9} position={[0, entY + 0.35, 0.18]} transparent rough={1} />
      {/* pediment */}
      <mesh geometry={ped} material={std(STONE, 0.9)} position={[0, entY + 2.15, -1.3]} castShadow receiveShadow />
      <mesh geometry={pedimentGeo(26.6, 3.55, 0.3)} material={std(STONE_D, 0.9)} position={[0, entY + 2.12, 0.05]} castShadow />
      <mesh geometry={pedimentGeo(24.4, 2.95, 0.1)} material={std("#C2BCAC", 0.95)} position={[0, entY + 2.32, 0.24]} />
      <DFAInstitutionalSeal position={[0, entY + 3.25, 0.34]} r={0.95} />
      <Panel tex={moldTex()} tkey="mold-ped" w={8} h={2} position={[0, entY + 2.8, 0.3]} transparent rough={1} />
      {/* lamp posts */}
      {[-8.5, 8.5].map((x) => (
        <group key={x} position={[x, 0, 4.4]}>
          <mesh geometry={cyl(0.08, 0.12, 4.2, 10)} material={std("#2E3236", 0.5, 0.5)} position={[0, 2.1, 0]} castShadow />
          <mesh geometry={cyl(0.28, 0.32, 0.3, 12)} material={std("#2E3236", 0.5, 0.5)} position={[0, 0.15, 0]} />
          <mesh material={std("#E9E4D6", 0.3, 0, "#F2E6C8", 0.45)} position={[0, 4.45, 0]} castShadow>
            <sphereGeometry args={[0.32, 16, 12]} />
          </mesh>
        </group>
      ))}
      {/* disclosure plaque on a stone plinth */}
      <group position={[5.6, 0, 4.2]}>
        <Box s={[1.5, 1.0, 0.5]} p={[0, 0.5, 0]} c={STONE_D} r={0.03} />
        <Box s={[1.3, 0.7, 0.04]} p={[0, 0.56, 0.27]} m={std("#8C7448", 0.45, 0.6)} />
        <Panel tex={signTex("DEPARTMENT OF FINANCIAL ADMINISTRATION", { bg: "#8C7448", fg: "#2E2416", w: 1024, h: 560, size: 46, font: "serif", sub: "An original fictional satire by Finium." })} tkey="plaque" w={1.22} h={0.64} position={[0, 0.56, 0.295]} rough={0.5} />
      </group>
      {/* pigeons */}
      <Pigeon position={[-2.2, POD - 2 * 0.17, 1.0]} rotationY={0.6} peck={Math.max(0, Math.sin(t * 5.1)) ** 3} step={t * 4} />
      <Pigeon position={[3.1 + 0.25 * Math.sin(t * 0.7), POD - 5 * 0.17, 2.2]} rotationY={-2.2 + 0.3 * Math.sin(t * 0.7)} peck={Math.max(0, Math.sin(t * 4.3 + 1)) ** 4} step={t * 6} />
      {/* neighbouring blocks, flat and gray */}
      {[[-30, 14, -14], [30, 16, -12], [-44, 22, -30], [46, 20, -28], [0, 26, -40]].map(([x, h, z], i) => (
        <Box key={i} s={[16, h, 14]} p={[x, h / 2, z]} c={["#9FA3A2", "#A8A9A2", "#949896", "#A3A49C", "#9A9E9C"][i]} r={0.05} />
      ))}
      {/* a bare tree on the plaza */}
      {[-17, 17].map((x) => (
        <group key={x} position={[x, 0, 6]}>
          <mesh geometry={cyl(0.12, 0.2, 3.2, 7)} material={std("#4A4038", 0.9)} position={[0, 1.6, 0]} castShadow />
          {[0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} geometry={cyl(0.03, 0.07, 1.6, 5)} material={std("#4A4038", 0.9)} position={[Math.sin(k * 1.3) * 0.4, 3.2 + (k % 2) * 0.4, Math.cos(k * 1.3) * 0.4]} rotation={[Math.cos(k * 1.3) * 0.7, 0, -Math.sin(k * 1.3) * 0.7]} castShadow />
          ))}
        </group>
      ))}
    </group>
  );
};

// =============================================================== 04: exterior reveal
export const S04: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const c = cam(
    p,
    push(8, 12, { pos: [-9.5, 2.4, 23], look: [-3.5, 6.2, -1], fov: 42 }, { pos: [7.5, 2.6, 21.5], look: [3.0, 6.4, -1], fov: 40 }),
    push(8, 12, { pos: [-5.5, 1.7, 21], look: [-1.8, 7.4, -1], fov: 64 }, { pos: [4.8, 1.8, 19.5], look: [1.6, 7.6, -1], fov: 62 }),
    t,
  );
  return (
    <Shot cam={c} look={L_EXT} focus={[0, 6, 0]} quality={quality} extent={30} focusRange={30} bokeh={0.6}>
      <DFAHeadquarters t={t} />
    </Shot>
  );
};
