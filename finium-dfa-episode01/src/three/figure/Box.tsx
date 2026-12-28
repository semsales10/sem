import React, { useMemo } from "react";
import * as THREE from "three";
import { rbox } from "../engine/geometry";
import type { V3 } from "../engine/math";

/** A cardboard "financial responsibility" box with a printed label (canvas texture, cached per label). */
const TEX = new Map<string, THREE.CanvasTexture>();
const labelTex = (text: string, ink: string, paper: string) => {
  const k = `${text}|${ink}|${paper}`;
  let t = TEX.get(k);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = paper;
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = ink;
    g.lineWidth = 10;
    g.strokeRect(18, 18, 476, 220);
    g.fillStyle = ink;
    let size = 96;
    g.font = `800 ${size}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    while (g.measureText(text).width > 440 && size > 30) {
      size -= 4;
      g.font = `800 ${size}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 134);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    TEX.set(k, t);
  }
  return t;
};
const M = {
  card: new THREE.MeshStandardMaterial({ color: "#C9A374", roughness: 0.92 }),
  tape: new THREE.MeshStandardMaterial({ color: "#E3C79A", roughness: 0.5 }),
};
export const BOX = { w: 0.46, h: 0.26, d: 0.34 };

export const RespBox: React.FC<{ label: string; position?: V3; rotation?: V3; scale?: number; color?: string; ink?: string; paper?: string; glow?: number }> = ({
  label,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color,
  ink = "#2B2522",
  paper = "#F4EBDD",
}) => {
  const lab = useMemo(() => new THREE.MeshStandardMaterial({ map: labelTex(label, ink, paper), roughness: 0.8 }), [label, ink, paper]);
  const card = useMemo(() => (color ? new THREE.MeshStandardMaterial({ color, roughness: 0.92 }) : M.card), [color]);
  if (scale < 0.001) return null;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={rbox(BOX.w, BOX.h, BOX.d, 0.02, 2)} material={card} castShadow receiveShadow />
      <mesh geometry={rbox(0.08, 0.008, BOX.d + 0.004, 0.003)} material={M.tape} position={[0, BOX.h / 2, 0]} />
      <mesh material={lab} position={[0, 0, BOX.d / 2 + 0.002]}>
        <planeGeometry args={[BOX.w * 0.78, BOX.h * 0.62]} />
      </mesh>
      <mesh material={lab} position={[0, 0, -BOX.d / 2 - 0.002]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[BOX.w * 0.78, BOX.h * 0.62]} />
      </mesh>
    </group>
  );
};
/** A stack of boxes, each with a small deterministic jitter and an optional wobble (unstable 0–1). */
export const Stack: React.FC<{ labels: string[]; appear?: number[]; t: number; wobble?: number; position?: V3 }> = ({ labels, appear = [], t, wobble = 0, position = [0, 0, 0] }) => (
  <group position={position}>
    {labels.map((l, i) => {
      const k = appear[i] ?? 1;
      const pop = k < 1 ? Math.sin(k * Math.PI) * 0.25 + k : 1;
      const w = wobble * (0.012 + 0.008 * i) * Math.sin(t * 4.2 + i * 0.9);
      return <RespBox key={l + i} label={l} scale={pop} position={[((i * 37) % 5 - 2) * 0.012 + w * i * 2, BOX.h / 2 + i * (BOX.h + 0.004), ((i * 13) % 3 - 1) * 0.012]} rotation={[0, ((i * 53) % 7 - 3) * 0.04, w * 2]} />;
    })}
  </group>
);
