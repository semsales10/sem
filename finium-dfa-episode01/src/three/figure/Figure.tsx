import React from "react";
import * as THREE from "three";
import { cyl, rbox } from "../engine/geometry";
import type { V3 } from "../engine/math";
import type { Face } from "./face";
import { NEUTRAL } from "./face";
import type { Rig } from "./rig";

/**
 * Detailed blocky human. A large bevelled cube head with a modelled face (nose, ears, eyes with
 * movable pupils and lids, brows, a three-part mouth), layered geometric hair, clothing layers and
 * accessories, on an articulated rig (shoulders, elbows, wrists, hips, knees, ankles, neck).
 * Root at the feet, facing +Z. Fully driven by props (Rig + Face): no internal timers.
 */
export type HairStyle = "spiky" | "crop" | "bob" | "long" | "bun" | "ponytail" | "curly" | "bald" | "buzz" | "receding";
export type Spec = {
  name: string;
  skin: string;
  eye: string;
  hair: string;
  brow?: string;
  hairStyle: HairStyle;
  beard?: "full" | "stubble" | "mustache";
  build: { torso: number; width: number; head: number; legs: number; belly?: number };
  face?: { nose?: V3; eyeGap?: number; eyeY?: number; brow?: number; ear?: number; chin?: number; blush?: string; bags?: string };
  top: { kind: "tee" | "sweater" | "shirt" | "hoodie" | "knit"; color: string; layer?: { kind: "overshirt" | "blazer" | "jacket" | "cardigan"; color: string }; tie?: string; tieTilt?: number; apron?: string; stripe?: string };
  bottom: { kind: "trousers" | "jeans" | "skirt" | "shorts"; color: string };
  shoes: { color: string; sole: string };
  acc?: { glasses?: string; watch?: string; headphones?: string; bag?: { kind: "backpack" | "messenger" | "tote"; color: string }; cap?: string; lanyard?: string; earrings?: string; scarf?: string; badge?: string; thinGlasses?: boolean };
};

const MATS = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (c: string, rough = 0.78, metal = 0, emissive?: string, ei = 0) => {
  const k = `${c}|${rough}|${metal}|${emissive}|${ei}`;
  let m = MATS.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, emissive: emissive ?? "#000000", emissiveIntensity: ei });
    MATS.set(k, m);
  }
  return m;
};
const GLASS = new THREE.MeshStandardMaterial({ color: "#DDEBF5", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22 });
const shade = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();

const B: React.FC<{ s: V3; p?: V3; c: string; r?: number; rot?: V3; rough?: number; metal?: number; m?: THREE.Material; noShadow?: boolean }> = ({ s, p = [0, 0, 0], c, r, rot, rough, metal, m, noShadow }) => (
  <mesh
    geometry={rbox(s[0], s[1], s[2], r ?? Math.min(0.025, Math.min(s[0], s[1], s[2]) * 0.3), 2)}
    material={m ?? mat(c, rough, metal)}
    position={p}
    rotation={rot}
    castShadow={!noShadow}
    receiveShadow
  />
);

// ----------------------------------------------------------------------------- head
/** Global stylisation: big heads, chunky limbs (matches the reference character sheet). */
export const HEAD_K = 1.3;
const LIMB = 1.15;
const HW = 0.32; // head width
const HH = 0.33; // head height
const HD = 0.31; // head depth
const FZ = HD / 2; // face plane

const Eye: React.FC<{ x: number; y: number; spec: Spec; face: Face; side: 1 | -1 }> = ({ x, y, spec, face, side }) => {
  const lid = Math.min(1, Math.max(0, face.lid));
  const sq = Math.min(1, Math.max(0, face.squint));
  const ew = 0.074;
  const eh = 0.064;
  const lx = face.lookX * 0.013;
  const ly = face.lookY * 0.01;
  const lidH = eh * lid;
  const lowH = eh * 0.45 * sq;
  return (
    <group position={[x, y, FZ]}>
      <B s={[ew, eh, 0.012]} p={[0, 0, 0.002]} c="#F7F3EC" rough={0.35} noShadow />
      <B s={[0.044, 0.05, 0.01]} p={[lx, ly - 0.002, 0.008]} c={spec.eye} rough={0.3} noShadow />
      <B s={[0.024, 0.028, 0.008]} p={[lx, ly - 0.002, 0.0125]} c="#141014" rough={0.2} noShadow />
      <B s={[0.011, 0.011, 0.004]} p={[lx + 0.009 * side * 0 + 0.009, ly + 0.01, 0.0165]} c="#FFFFFF" rough={0.1} noShadow />
      {lidH > 0.002 ? <B s={[ew + 0.01, lidH, 0.02]} p={[0, eh / 2 - lidH / 2, 0.012]} c={spec.skin} rough={0.6} noShadow /> : null}
      {lidH > 0.006 ? <B s={[ew + 0.012, 0.006, 0.022]} p={[0, eh / 2 - lidH, 0.014]} c={shade(spec.skin, 0.62)} noShadow /> : null}
      {lowH > 0.002 ? <B s={[ew + 0.01, lowH, 0.02]} p={[0, -eh / 2 + lowH / 2, 0.012]} c={spec.skin} rough={0.6} noShadow /> : null}
    </group>
  );
};

const Mouth: React.FC<{ face: Face; y: number; lip: string }> = ({ face, y, lip }) => {
  const w = 0.085 * (1 + 0.4 * face.wide);
  const open = Math.max(0, face.open);
  const h = 0.017 + 0.05 * open;
  const sm = face.smile;
  const cornerY = sm * 0.014 + (sm > 0 ? open * 0.012 : 0);
  return (
    <group position={[0, y, FZ + 0.004]}>
      <B s={[w, h, 0.012]} p={[0, -open * 0.012 + (sm > 0 ? -0.004 * sm : 0), 0]} c={open > 0.05 ? "#3A1E1E" : lip} noShadow />
      {open > 0.15 && sm > 0.3 ? <B s={[w * 0.82, 0.012, 0.012]} p={[0, h / 2 - 0.009 - open * 0.012, 0.003]} c="#F7F3EC" noShadow /> : null}
      {open > 0.25 ? <B s={[w * 0.5, 0.012, 0.01]} p={[0, -h / 2 + 0.008 - open * 0.012, 0.002]} c="#C25A5A" noShadow /> : null}
      {[1, -1].map((sd) => (
        <B key={sd} s={[0.028, 0.017, 0.012]} p={[sd * (w / 2 + 0.006), cornerY * 0.9 - 0.001, 0]} rot={[0, 0, sd * sm * 0.55]} c={lip} noShadow />
      ))}
    </group>
  );
};

const Hair: React.FC<{ spec: Spec }> = ({ spec }) => {
  const c = spec.hair;
  const d = shade(c, 0.8);
  const top = HH + 0.005;
  const cap = <B s={[HW + 0.025, 0.07, HD + 0.025]} p={[0, top, -0.004]} c={c} rough={0.7} />;
  const back = (h: number) => <B s={[HW + 0.025, h, 0.06]} p={[0, top - h / 2 + 0.02, -HD / 2 - 0.012]} c={c} rough={0.7} />;
  const sides = (h: number, z = -0.04) =>
    [1, -1].map((s) => <B key={s} s={[0.03, h, HD * 0.7]} p={[s * (HW / 2 + 0.01), top - h / 2 + 0.02, z]} c={c} rough={0.7} />);
  switch (spec.hairStyle) {
    case "spiky": {
      const spikes: [number, number, number, number][] = [
        [-0.11, 0.09, 0.09, 0.2], [-0.04, 0.1, 0.1, -0.1], [0.04, 0.095, 0.11, 0.15], [0.11, 0.09, 0.08, -0.2],
        [-0.08, -0.02, 0.09, 0.3], [0.0, -0.01, 0.1, 0], [0.08, -0.02, 0.085, -0.3], [-0.05, -0.1, 0.07, 0.1], [0.05, -0.1, 0.075, -0.1],
      ];
      return (
        <group>
          {cap}
          {back(0.17)}
          {sides(0.1)}
          <B s={[HW + 0.03, 0.05, 0.05]} p={[0, top - 0.01, HD / 2 - 0.005]} c={c} rough={0.7} />
          {spikes.map(([x, z, h, tilt], i) => (
            <mesh key={i} geometry={cyl(0.0, 0.045, h, 4)} material={mat(i % 2 ? c : d, 0.7)} position={[x, top + 0.03 + h / 2, z]} rotation={[tilt * 0.6 + 0.25, Math.PI / 4, tilt]} castShadow />
          ))}
        </group>
      );
    }
    case "crop":
      return (
        <group>
          {cap}
          {back(0.15)}
          {sides(0.08)}
          <B s={[HW * 0.7, 0.045, 0.05]} p={[-0.04, top - 0.005, HD / 2 - 0.005]} c={c} rot={[0, 0, 0.08]} rough={0.7} />
        </group>
      );
    case "receding":
      return (
        <group>
          {back(0.2)}
          {sides(0.12, -0.06)}
          <B s={[HW + 0.02, 0.03, HD * 0.5]} p={[0, top - 0.008, -0.085]} c={c} rough={0.8} />
          <B s={[HW * 0.36, 0.022, 0.07]} p={[0, top - 0.006, 0.015]} c={d} rough={0.85} />
          {[1, -1].map((s) => <B key={s} s={[0.06, 0.03, 0.12]} p={[s * (HW / 2 - 0.025), top - 0.012, -0.005]} c={c} rough={0.8} />)}
        </group>
      );
    case "buzz":
      return <B s={[HW + 0.012, 0.03, HD + 0.012]} p={[0, top - 0.008, 0]} c={c} rough={0.9} />;
    case "bald":
      return (
        <group>
          {back(0.12)}
          {sides(0.09, -0.07)}
        </group>
      );
    case "bob":
      return (
        <group>
          {cap}
          {back(0.3)}
          {[1, -1].map((s) => <B key={s} s={[0.045, 0.27, HD * 0.85]} p={[s * (HW / 2 + 0.018), top - 0.12, -0.01]} c={c} rough={0.7} />)}
          <B s={[HW + 0.03, 0.06, 0.05]} p={[0, top - 0.02, HD / 2 - 0.005]} c={c} rough={0.7} />
        </group>
      );
    case "long":
      return (
        <group>
          {cap}
          <B s={[HW + 0.04, 0.5, 0.07]} p={[0, top - 0.22, -HD / 2 - 0.015]} c={c} rough={0.7} />
          {[1, -1].map((s) => <B key={s} s={[0.045, 0.42, HD * 0.6]} p={[s * (HW / 2 + 0.018), top - 0.19, -0.05]} c={c} rough={0.7} />)}
          <B s={[HW * 0.75, 0.06, 0.05]} p={[0.04, top - 0.015, HD / 2 - 0.005]} c={c} rot={[0, 0, -0.1]} rough={0.7} />
        </group>
      );
    case "bun":
      return (
        <group>
          {cap}
          {back(0.16)}
          {sides(0.08)}
          <B s={[0.13, 0.12, 0.12]} p={[0, top + 0.07, -0.1]} c={c} r={0.045} rough={0.7} />
          <B s={[HW + 0.03, 0.04, 0.04]} p={[0, top - 0.005, HD / 2 - 0.005]} c={c} rough={0.7} />
        </group>
      );
    case "ponytail":
      return (
        <group>
          {cap}
          {back(0.16)}
          {sides(0.1)}
          <B s={[0.08, 0.06, 0.06]} p={[0, top - 0.04, -HD / 2 - 0.05]} c={d} />
          <B s={[0.08, 0.26, 0.07]} p={[0, top - 0.2, -HD / 2 - 0.07]} c={c} rot={[0.15, 0, 0]} rough={0.7} />
          <B s={[HW + 0.03, 0.05, 0.05]} p={[0, top - 0.01, HD / 2 - 0.005]} c={c} rough={0.7} />
        </group>
      );
    case "curly": {
      const pts: V3[] = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) pts.push([-0.13 + i * 0.087, top + 0.02 + ((i + j) % 2) * 0.02, -0.13 + j * 0.087]);
      for (let i = 0; i < 4; i++) pts.push([-0.13 + i * 0.087, top - 0.07, -HD / 2 - 0.02]);
      for (const s of [1, -1]) for (let j = 0; j < 3; j++) pts.push([s * (HW / 2 + 0.01), top - 0.05, -0.12 + j * 0.08]);
      return (
        <group>
          {back(0.14)}
          {pts.map((p, i) => <B key={i} s={[0.095, 0.085, 0.095]} p={p} c={i % 3 ? c : d} r={0.035} rough={0.85} />)}
        </group>
      );
    }
  }
};

const Head: React.FC<{ spec: Spec; face: Face }> = ({ spec, face }) => {
  const f = spec.face ?? {};
  const eyeY = f.eyeY ?? 0.175;
  const gap = f.eyeGap ?? 0.072;
  const brow = spec.brow ?? spec.hair;
  const nose = f.nose ?? [0.05, 0.07, 0.045];
  const ear = f.ear ?? 1;
  const chin = f.chin ?? 1;
  const lip = shade(spec.skin, 0.32);
  const acc = spec.acc ?? {};
  return (
    <group>
      {/* skull + jaw: two blocks give the head a chin and cheek plane */}
      <B s={[HW, HH, HD]} p={[0, HH / 2, 0]} c={spec.skin} r={0.045} rough={0.6} />
      {chin > 1 ? <B s={[HW * 0.6, 0.05, 0.02]} p={[0, 0.03, FZ + 0.004]} c={spec.skin} r={0.012} rough={0.6} /> : null}
      {f.blush ? [1, -1].map((s) => <B key={s} s={[0.05, 0.025, 0.006]} p={[s * 0.095, eyeY - 0.065, FZ + 0.001]} c={f.blush!} noShadow />) : null}
      {/* ears */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * (HW / 2 + 0.014), 0.16, -0.01]}>
          <B s={[0.035, 0.085 * ear, 0.065 * ear]} c={shade(spec.skin, 0.95)} rough={0.6} />
          <B s={[0.012, 0.05 * ear, 0.03 * ear]} p={[s * 0.014, 0, 0.004]} c={shade(spec.skin, 0.72)} noShadow />
          {acc.earrings ? <B s={[0.016, 0.016, 0.016]} p={[0, -0.05 * ear, 0.01]} c={acc.earrings} metal={0.8} rough={0.3} /> : null}
        </group>
      ))}
      {f.bags ? [1, -1].map((s) => (
        <group key={s} position={[s * gap, eyeY - 0.046, FZ + 0.003]}>
          <B s={[0.07, 0.016, 0.008]} c={f.bags!} noShadow />
          <B s={[0.05, 0.01, 0.006]} p={[0, -0.013, 0]} c={shade(f.bags!, 1.08)} noShadow />
        </group>
      )) : null}
      <Eye x={gap} y={eyeY} spec={spec} face={face} side={1} />
      <Eye x={-gap} y={eyeY} spec={spec} face={face} side={-1} />
      {/* brows */}
      {[1, -1].map((s) => (
        <B
          key={s}
          s={[0.085, 0.022 * (f.brow ?? 1), 0.02]}
          p={[s * gap, eyeY + 0.056 + 0.02 * face.browUp + 0.008 * Math.abs(face.browTilt), FZ + 0.01]}
          rot={[0, 0, -s * face.browTilt * 0.38]}
          c={brow}
          rough={0.8}
        />
      ))}
      {/* nose */}
      <B s={[nose[0], nose[1], nose[2]]} p={[0, eyeY - 0.065, FZ + nose[2] / 2 - 0.006]} c={shade(spec.skin, 0.97)} r={0.015} rough={0.6} />
      <B s={[nose[0] * 0.8, 0.012, 0.01]} p={[0, eyeY - 0.065 - nose[1] / 2 + 0.004, FZ + nose[2] - 0.01]} c={shade(spec.skin, 0.78)} noShadow />
      <Mouth face={face} y={0.072} lip={lip} />
      {spec.beard === "full" ? (
        <group>
          <B s={[HW + 0.012, 0.09, HD * 0.5]} p={[0, 0.03, FZ * 0.45]} c={spec.hair} rough={0.9} />
          {[1, -1].map((s) => <B key={s} s={[0.06, 0.12, 0.05]} p={[s * 0.13, 0.1, FZ - 0.01]} c={spec.hair} rough={0.9} />)}
          <B s={[0.12, 0.022, 0.02]} p={[0, 0.093, FZ + 0.006]} c={spec.hair} rough={0.9} />
        </group>
      ) : null}
      {spec.beard === "mustache" ? <B s={[0.1, 0.022, 0.02]} p={[0, 0.093, FZ + 0.008]} c={spec.hair} rough={0.9} /> : null}
      {spec.beard === "stubble" ? <B s={[HW * 0.86, 0.1, 0.006]} p={[0, 0.06, FZ + 0.001]} m={new THREE.MeshStandardMaterial({ color: spec.hair, transparent: true, opacity: 0.25, roughness: 1 })} c={spec.hair} noShadow /> : null}
      <Hair spec={spec} />
      {acc.glasses ? (
        <group position={[0, eyeY, FZ + 0.03]}>
          {[1, -1].map((s) => {
            const th = acc.thinGlasses ? 0.007 : 0.012;
            const gh = acc.thinGlasses ? 0.033 : 0.039;
            return (
            <group key={s} position={[s * gap, 0, 0]}>
              <B s={[0.1, th, th]} p={[0, gh, 0]} c={acc.glasses!} metal={0.3} rough={0.4} />
              <B s={[0.1, th, th]} p={[0, -gh, 0]} c={acc.glasses!} metal={0.3} rough={0.4} />
              <B s={[th, gh * 2 + th, th]} p={[0.045, 0, 0]} c={acc.glasses!} metal={0.3} rough={0.4} />
              <B s={[th, gh * 2 + th, th]} p={[-0.045, 0, 0]} c={acc.glasses!} metal={0.3} rough={0.4} />
              <mesh geometry={rbox(0.088, gh * 2 - 0.01, 0.004, 0.002)} material={GLASS} />
              <B s={[0.01, 0.01, HD * 0.75]} p={[s * 0.1, 0.02, -HD * 0.37]} c={acc.glasses!} />
            </group>
            );
          })}
          <B s={[0.05, 0.01, 0.01]} p={[0, 0.015, 0]} c={acc.glasses} />
        </group>
      ) : null}
      {acc.cap ? (
        <group>
          <B s={[HW + 0.035, 0.1, HD + 0.035]} p={[0, HH + 0.04, 0]} c={acc.cap} r={0.04} />
          <B s={[HW * 0.9, 0.02, 0.13]} p={[0, HH + 0.0, FZ + 0.06]} c={acc.cap} />
        </group>
      ) : null}
      {acc.headphones ? (
        <group>
          <B s={[0.04, 0.035, 0.07]} p={[0, HH + 0.075, -0.01]} c={acc.headphones} />
          {[1, -1].map((s) => (
            <group key={s}>
              <B s={[0.035, 0.16, 0.05]} p={[s * (HW / 2 + 0.03), HH - 0.01, -0.01]} rot={[0, 0, s * 0.35]} c={acc.headphones!} />
              <B s={[0.11, 0.035, 0.05]} p={[s * 0.1, HH + 0.06, -0.01]} rot={[0, 0, -s * 0.25]} c={acc.headphones!} />
              <B s={[0.05, 0.11, 0.1]} p={[s * (HW / 2 + 0.035), 0.16, -0.01]} c={shade(acc.headphones!, 0.6)} r={0.03} />
            </group>
          ))}
        </group>
      ) : null}
    </group>
  );
};

// ----------------------------------------------------------------------------- body
export const hipHeight = (spec: Spec) => 0.1 + 0.84 * spec.build.legs;

export const Figure: React.FC<{
  spec: Spec;
  pose: Rig;
  face?: Face;
  position?: V3;
  heading?: number;
  scale?: number;
  /** Seconds, for breathing only. */
  t?: number;
  /** Optional thing held in the hands (rendered in the right hand's space). */
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  /** Rendered in torso space at the chest front (carried stacks follow the body's lean and twist). */
  chest?: React.ReactNode;
}> = ({ spec, pose: P, face = NEUTRAL, position = [0, 0, 0], heading = 0, scale = 1, t = 0, holdR, holdL, chest }) => {
  const b = spec.build;
  const L = b.legs;
  const T = b.torso;
  const W = b.width;
  const belly = b.belly ?? 0;
  const topC = spec.top.color;
  const sleeve = spec.top.layer?.color ?? topC;
  const shortSleeve = spec.top.kind === "tee" && !spec.top.layer;
  const legC = spec.bottom.color;
  const skirt = spec.bottom.kind === "skirt";
  const shorts = spec.bottom.kind === "shorts";
  const acc = spec.acc ?? {};
  const breath = 1 + 0.012 * Math.sin(t * 1.7);
  const tw = 0.5 * W;
  const th = 0.5 * T;
  const td = 0.28 + 0.05 * belly;

  const leg = (side: 1 | -1, hip: number, knee: number, foot: number, roll = 0) => (
    <group position={[0.105 * side * W, -0.04, 0]} rotation={[hip, 0, 0]}>
      <B s={[0.16 * W * LIMB, 0.46 * L, 0.17 * LIMB]} p={[0, -0.21 * L, 0]} c={skirt ? spec.skin : legC} rough={0.85} />
      {shorts ? <B s={[0.17 * W, 0.04, 0.18]} p={[0, -0.1 * L, 0]} c={legC} /> : null}
      <group position={[0, -0.44 * L, 0]} rotation={[knee, 0, 0]}>
        <B s={[0.135 * W * LIMB, 0.42 * L, 0.145 * LIMB]} p={[0, -0.19 * L, 0]} c={skirt || shorts ? spec.skin : legC} rough={0.85} />
        {spec.bottom.kind === "jeans" ? <B s={[0.15 * W, 0.05, 0.16]} p={[0, -0.37 * L, 0]} c={shade(legC, 1.15)} rough={0.9} /> : null}
        <group position={[0, -0.4 * L, 0]} rotation={[foot, 0, roll]}>
          <B s={[0.14, 0.085, 0.28]} p={[0, -0.02, 0.05]} c={spec.shoes.color} rough={0.6} />
          <B s={[0.15, 0.03, 0.29]} p={[0, -0.065, 0.052]} c={spec.shoes.sole} rough={0.7} />
          <B s={[0.1, 0.012, 0.06]} p={[0, 0.025, 0.12]} c={spec.shoes.sole} noShadow />
        </group>
      </group>
    </group>
  );
  const hand = (side: 1 | -1) => (
    <group>
      <B s={[0.095, 0.11, 0.085]} p={[0, -0.055, 0]} c={spec.skin} r={0.025} rough={0.6} />
      <B s={[0.035, 0.06, 0.04]} p={[-side * 0.03, -0.035, 0.045]} rot={[0.4, 0, side * 0.3]} c={spec.skin} r={0.012} rough={0.6} />
    </group>
  );
  const arm = (side: 1 | -1, sh: number, out: number, el: number, wrist = 0, yaw = 0, hold?: React.ReactNode) => (
    <group position={[(tw / 2 + 0.045) * side, th * 0.88, 0]} rotation={[sh, yaw * side * -1, out * side]}>
      <B s={[0.12 * LIMB, 0.31 * T, 0.13 * LIMB]} p={[0, -0.14 * T, 0]} c={sleeve} rough={0.85} />
      <group position={[0, -0.29 * T, 0]} rotation={[el, 0, 0]}>
        <B s={[0.105 * LIMB, 0.27 * T, 0.11 * LIMB]} p={[0, -0.12 * T, 0]} c={shortSleeve ? spec.skin : sleeve} rough={0.85} />
        {shortSleeve ? null : <B s={[0.1, 0.03, 0.105]} p={[0, -0.255 * T, 0]} c={spec.top.layer ? spec.top.color : shade(sleeve, 0.9)} />}
        {side === 1 && acc.watch ? (
          <group position={[0, -0.235 * T, 0]}>
            <B s={[0.115, 0.03, 0.12]} c={acc.watch} rough={0.5} />
            <B s={[0.05, 0.034, 0.05]} p={[0, 0, 0.055]} rot={[Math.PI / 2, 0, 0]} c="#E9E1D3" metal={0.6} rough={0.3} />
          </group>
        ) : null}
        <group position={[0, -0.27 * T, 0]} rotation={[wrist, 0, 0]}>
          {hand(side)}
          {hold ? <group position={[0, -0.08, 0.04]}>{hold}</group> : null}
        </group>
      </group>
    </group>
  );
  const layer = spec.top.layer;
  return (
    <group position={position} rotation={[0, heading, 0]} scale={scale}>
      <group position={[P.sway, hipHeight(spec) + P.bob, 0]}>
        {/* pelvis */}
        <B s={[0.37 * W, 0.19, 0.24 + 0.04 * belly]} c={legC} rough={0.85} />
        <B s={[0.38 * W, 0.035, 0.25 + 0.04 * belly]} p={[0, 0.08, 0]} c={shade(legC, 0.6)} />
        {skirt ? <B s={[0.44 * W, 0.42, 0.3]} p={[0, -0.18, 0]} c={legC} rough={0.85} /> : null}
        {leg(1, P.hipL, P.kneeL, P.footL, P.ankleRollL)}
        {leg(-1, P.hipR, P.kneeR, P.footR, P.ankleRollR)}
        <group position={[0, 0.06, 0]} rotation={[P.pitch, P.twist, P.roll]}>
          <group scale={[1, breath, 1 + (breath - 1) * 1.5]}>
            {/* torso: inner top */}
            <B s={[tw, th, td]} p={[0, th / 2, 0.005 * belly]} c={topC} rough={0.85} />
            {spec.top.stripe ? [0.3, 0.5, 0.7].map((k) => <B key={k} s={[tw + 0.004, 0.03, td + 0.004]} p={[0, th * k, 0]} c={spec.top.stripe!} noShadow />) : null}
            {spec.top.kind === "shirt" ? <B s={[0.012, th * 0.9, 0.006]} p={[0, th * 0.5, td / 2 + 0.003]} c={shade(topC, 0.8)} noShadow /> : null}
            {spec.top.tie ? (
              <group position={[0, th * 0.93, td / 2 + 0.008]} rotation={[0, 0, spec.top.tieTilt ?? 0]}>
                <B s={[0.05, th * 0.75, 0.012]} p={[0, -th * 0.38, 0]} c={spec.top.tie} />
                <B s={[0.06, 0.045, 0.02]} p={[0, -0.01, 0.004]} c={shade(spec.top.tie, 0.85)} />
              </group>
            ) : null}
            {spec.top.kind === "hoodie" ? (
              <>
                <B s={[tw * 0.8, 0.14, 0.12]} p={[0, th + 0.02, -td / 2 - 0.02]} c={shade(topC, 0.9)} />
                <B s={[tw * 0.55, th * 0.22, 0.02]} p={[0, th * 0.28, td / 2 + 0.008]} c={shade(topC, 0.88)} noShadow />
              </>
            ) : null}
            {spec.top.kind === "knit" ? <B s={[0.2, 0.05, 0.2]} p={[0, th + 0.01, 0]} c={shade(topC, 0.85)} /> : null}
            {/* outer layer: open overshirt / blazer / jacket */}
            {layer ? (
              <group>
                <B s={[tw + 0.02, th + 0.01, 0.03]} p={[0, th / 2, -td / 2 - 0.006]} c={layer.color} rough={0.85} />
                {[1, -1].map((s) => (
                  <group key={s}>
                    <B s={[0.03, th + 0.01, td + 0.02]} p={[s * (tw / 2 + 0.006), th / 2, 0]} c={layer.color} rough={0.85} />
                    <B s={[tw * 0.36, th + 0.012, 0.03]} p={[s * tw * 0.32, th / 2, td / 2 + 0.006]} c={layer.color} rough={0.85} />
                    {layer.kind === "blazer" || layer.kind === "overshirt" ? (
                      <B s={[0.05, th * 0.34, 0.012]} p={[s * tw * 0.17, th * 0.82, td / 2 + 0.02]} rot={[0, 0, s * 0.35]} c={shade(layer.color, layer.kind === "blazer" ? 0.8 : 1.15)} />
                    ) : null}
                    {layer.kind === "overshirt" ? <B s={[0.07, 0.06, 0.008]} p={[s * tw * 0.27, th * 0.7, td / 2 + 0.022]} c={shade(layer.color, 0.85)} noShadow /> : null}
                  </group>
                ))}
              </group>
            ) : null}
            {spec.top.apron ? (
              <group>
                <B s={[tw * 0.78, th * 1.25, 0.015]} p={[0, th * 0.45, td / 2 + 0.012]} c={spec.top.apron} rough={0.85} />
                <B s={[tw * 0.4, 0.06, 0.01]} p={[0, th * 0.35, td / 2 + 0.022]} c={shade(spec.top.apron, 0.85)} noShadow />
              </group>
            ) : null}
            {acc.badge ? (
              <group position={[-tw * 0.3, th * 0.64, td / 2 + 0.03]} rotation={[0, 0, 0.06]}>
                <B s={[0.012, 0.03, 0.006]} p={[0, 0.05, 0]} c="#9A9A96" metal={0.6} rough={0.4} noShadow />
                <B s={[0.07, 0.095, 0.006]} c="#F4F1EA" noShadow />
                <B s={[0.07, 0.022, 0.007]} p={[0, 0.036, 0]} c={acc.badge} noShadow />
                <B s={[0.026, 0.032, 0.008]} p={[-0.015, -0.006, 0]} c="#9AA6AE" noShadow />
              </group>
            ) : null}
            {acc.scarf ? <B s={[tw * 0.7, 0.08, td + 0.04]} p={[0, th + 0.01, 0]} c={acc.scarf} r={0.03} /> : null}
            {acc.lanyard ? (
              <group>
                {[1, -1].map((s) => <B key={s} s={[0.015, th * 0.55, 0.008]} p={[s * 0.05, th * 0.7, td / 2 + 0.014]} rot={[0, 0, s * 0.25]} c={acc.lanyard!} noShadow />)}
                <B s={[0.07, 0.09, 0.008]} p={[0, th * 0.38, td / 2 + 0.018]} c="#F4F1EA" noShadow />
              </group>
            ) : null}
            {acc.bag?.kind === "backpack" ? (
              <group>
                <B s={[tw * 0.82, th * 0.85, 0.16]} p={[0, th * 0.5, -td / 2 - 0.09]} c={acc.bag.color} r={0.04} />
                <B s={[tw * 0.6, th * 0.3, 0.04]} p={[0, th * 0.3, -td / 2 - 0.18]} c={shade(acc.bag.color, 0.85)} />
                {[1, -1].map((s) => <B key={s} s={[0.04, th * 0.9, 0.02]} p={[s * tw * 0.3, th * 0.5, td / 2 + 0.012]} c={shade(acc.bag!.color, 0.7)} />)}
              </group>
            ) : null}
            {acc.bag?.kind === "messenger" ? (
              <group>
                <B s={[0.04, th * 1.45, 0.015]} p={[0, th * 0.5, td / 2 + 0.014]} rot={[0, 0, 0.62]} c={shade(acc.bag.color, 0.75)} />
                <B s={[0.04, th * 1.45, 0.015]} p={[0, th * 0.5, -td / 2 - 0.014]} rot={[0, 0, 0.62]} c={shade(acc.bag.color, 0.75)} />
                <B s={[0.09, 0.26, 0.32]} p={[-tw / 2 - 0.07, -0.02, 0]} c={acc.bag.color} />
              </group>
            ) : null}
          </group>
          {/* neck + head */}
          <B s={[0.11, 0.1, 0.11]} p={[0, th + 0.03, 0]} c={spec.skin} />
          {spec.top.kind === "shirt" || spec.top.tie ? <B s={[0.17, 0.045, 0.15]} p={[0, th + 0.01, 0.005]} c={topC} /> : null}
          <group position={[0, th + 0.07, 0]} rotation={[P.headPitch, P.headYaw, P.headRoll ?? 0]}>
            <group scale={b.head * HEAD_K}>
              <Head spec={spec} face={face} />
            </group>
          </group>
          {chest ? <group position={[0, th * 0.42, td / 2]}>{chest}</group> : null}
          {arm(1, P.shL, P.shOutL, P.elL, P.wristL, P.inL, holdL)}
          {arm(-1, P.shR, P.shOutR, P.elR, P.wristR, P.inR, holdR)}
        </group>
      </group>
    </group>
  );
};
