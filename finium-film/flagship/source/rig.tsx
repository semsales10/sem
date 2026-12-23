import React from "react";
import { P, shade } from "./theme";
import { hash } from "./timeline";

/**
 * Geometric, block-inspired 2D character rig.
 * Origin = ground point under the hips. Units ≈ px at scale 1 (adult ≈ 330 tall).
 * Angles in degrees: 0 = hanging straight down, + = toward the facing direction.
 * Every pose is grounded automatically (lowest sole touches y = 0) unless `float` is set.
 */
export type Limb = [number, number];
export type Pose = {
  lean?: number;
  head?: number;
  turn?: number; // 0 = 3/4 profile, 1 = facing camera (front view)
  armN: Limb;
  armF: Limb;
  legN: Limb;
  legF: Limb;
  footN?: number;
  footF?: number;
  hipLift?: number; // extra vertical offset (sitting: seat height handled by `seat`)
  eyes?: number;
  brow?: number;
  mouth?: number;
  look?: number;
};
export type Spec = {
  name: string;
  skin: string;
  hair: string;
  hairStyle: "spiky" | "short" | "bun" | "curly" | "long" | "bald" | "ponytail" | "cap";
  top: string;
  inner?: string;
  jacket?: boolean;
  pants: string;
  shoes: string;
  child?: boolean;
  build?: number;
  skirt?: boolean;
  glasses?: boolean;
  beard?: boolean;
  bag?: string;
  apron?: string;
};

const L = { thigh: 80, shin: 76, foot: 30, torso: 96, neck: 9, head: 58, uarm: 62, farm: 56, hand: 15 };
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number): [number, number] => [Math.sin(rad(a)), Math.cos(rad(a))];

const Seg: React.FC<{ x: number; y: number; a: number; len: number; w0: number; w1?: number; fill: string; edge?: string }> = ({ x, y, a, len, w0, w1 = w0, fill, edge }) => {
  const r0 = w0 / 2, r1 = w1 / 2, k = Math.min(r0, r1) * 0.55;
  const d = `M ${-r0} ${-k} L ${r0} ${-k} Q ${r0} ${-r0 * 0.9} ${r0 - k} ${-r0 * 0.95} L ${-r0 + k} ${-r0 * 0.95} Q ${-r0} ${-r0 * 0.9} ${-r0} ${-k} Z
    M ${-r0} ${-k} L ${r0} ${-k} L ${r1} ${len + k * 0.6} Q ${r1} ${len + r1 * 0.9} ${r1 - k} ${len + r1 * 0.95} L ${-r1 + k} ${len + r1 * 0.95} Q ${-r1} ${len + r1 * 0.9} ${-r1} ${len + k * 0.6} Z`;
  return (
    <g transform={`translate(${x},${y}) rotate(${-a})`}>
      <path d={d} fill={fill} />
      {edge ? <path d={`M ${r0 * 0.35} ${-k} L ${r1 * 0.35} ${len + k * 0.6} L ${r1} ${len + k * 0.6} L ${r0} ${-k} Z`} fill={edge} /> : null}
    </g>
  );
};

type Chain = { a: [number, number]; b: [number, number]; c: [number, number]; aa: number; ab: number };
const chain = (o: [number, number], l1: number, l2: number, a1: number, a2: number): Chain => {
  const d1 = dir(a1), d2 = dir(a1 + a2);
  const b: [number, number] = [o[0] + d1[0] * l1, o[1] + d1[1] * l1];
  const c: [number, number] = [b[0] + d2[0] * l2, b[1] + d2[1] * l2];
  return { a: o, b, c, aa: a1, ab: a1 + a2 };
};

export const Person: React.FC<{
  spec: Spec;
  pose: Pose;
  x: number;
  y: number;
  s?: number;
  face?: 1 | -1;
  seat?: number; // seated: hip height above ground (in body units)
  float?: boolean;
  holdN?: React.ReactNode;
  holdF?: React.ReactNode;
  shadow?: number;
  tint?: number; // 0..1 dusk tint
  opacity?: number;
}> = ({ spec, pose, x, y, s = 1, face = 1, seat, float, holdN, holdF, shadow = 0.18, tint = 0, opacity = 1 }) => {
  const ch = spec.child;
  const sc = s * (ch ? 0.6 : 1);
  const hs = ch ? 1.3 : 1; // head scale (in body units, children have larger heads)
  const bw = (spec.build ?? 1) * (ch ? 1.05 : 1);
  const lean = pose.lean ?? 0;
  const k = (c: string, f: number) => shade(c, f * (1 - tint * 0.28));
  const skin = k(spec.skin, 1), skinS = k(spec.skin, 0.86);
  const top = k(spec.top, 1), topS = k(spec.top, 0.82), topL = k(spec.top, 1.1);
  const pants = k(spec.pants, 1), pantsS = k(spec.pants, 0.8);
  const shoe = k(spec.shoes, 1);
  const hair = k(spec.hair, 1);

  // legs from hip (0,0) first, then ground
  const hip: [number, number] = [0, 0];
  const lN = chain([hip[0] + 5, hip[1]], L.thigh, L.shin, pose.legN[0], pose.legN[1]);
  const lF = chain([hip[0] - 5, hip[1]], L.thigh, L.shin, pose.legF[0], pose.legF[1]);
  const footN = pose.footN ?? Math.min(0, pose.legN[0] + pose.legN[1]) * 0.3;
  const footF = pose.footF ?? Math.min(0, pose.legF[0] + pose.legF[1]) * 0.3;
  const soleY = (c: Chain, fa: number) => c.c[1] + 9 + Math.max(0, Math.sin(rad(fa))) * L.foot * 0.8;
  const low = Math.max(soleY(lN, footN), soleY(lF, footF));
  const hipH = seat !== undefined ? seat : float ? L.thigh + L.shin + 9 : low;
  const oy = -hipH - (pose.hipLift ?? 0);

  // torso
  const sh: [number, number] = [Math.sin(rad(lean)) * L.torso, -Math.cos(rad(lean)) * L.torso];
  const neckTop: [number, number] = [sh[0] + Math.sin(rad(lean)) * L.neck, sh[1] - Math.cos(rad(lean)) * L.neck];
  const shN: [number, number] = [sh[0] + 2, sh[1] + 10];
  const shF: [number, number] = [sh[0] - 8, sh[1] + 10];
  const aN = chain(shN, L.uarm, L.farm, lean + pose.armN[0], pose.armN[1]);
  const aF = chain(shF, L.uarm, L.farm, lean + pose.armF[0], pose.armF[1]);
  const hw = 27 * bw, cw = 31 * bw;

  const torsoPath = (() => {
    const c = Math.cos(rad(lean)), sn = Math.sin(rad(lean));
    const P2 = (u: number, v: number): string => `${(u * c - v * sn).toFixed(1)} ${(u * sn + v * c).toFixed(1)}`;
    // local frame: v negative = up along torso
    return `M ${P2(-hw, 4)} L ${P2(hw, 4)} L ${P2(cw, -L.torso + 18)} Q ${P2(cw, -L.torso - 2)} ${P2(cw - 16, -L.torso - 2)} L ${P2(-cw + 14, -L.torso - 2)} Q ${P2(-cw, -L.torso - 2)} ${P2(-cw, -L.torso + 18)} Z`;
  })();
  const frontPath = (() => {
    const c = Math.cos(rad(lean)), sn = Math.sin(rad(lean));
    const P2 = (u: number, v: number): string => `${(u * c - v * sn).toFixed(1)} ${(u * sn + v * c).toFixed(1)}`;
    return `M ${P2(hw * 0.25, 4)} L ${P2(hw, 4)} L ${P2(cw, -L.torso + 18)} Q ${P2(cw, -L.torso - 2)} ${P2(cw - 16, -L.torso - 2)} L ${P2(cw * 0.3, -L.torso - 2)} Z`;
  })();

  const headA = lean + (pose.head ?? 0);
  const eyes = pose.eyes ?? 1;
  const brow = pose.brow ?? 0;
  const mouth = pose.mouth ?? 0.2;
  const look = pose.look ?? 0;
  const turn = pose.turn ?? 0;

  const shoeEl = (c: Chain, fa: number, col: string) => (
    <g transform={`translate(${c.c[0]},${c.c[1]}) rotate(${-fa})`}>
      <rect x={-11} y={-2} width={L.foot + 10} height={13} rx={5} fill={col} />
      <rect x={-11} y={8} width={L.foot + 10} height={3.5} rx={1.5} fill={shade(col, 1.6)} />
    </g>
  );
  const handEl = (c: Chain, col: string, hold?: React.ReactNode) => (
    <g transform={`translate(${c.c[0]},${c.c[1]}) rotate(${-c.ab})`}>
      <rect x={-6.5} y={-3} width={13} height={L.hand} rx={5} fill={col} />
      <rect x={4} y={1} width={5} height={9} rx={2.5} fill={col} transform="rotate(-25 6 4)" />
      {hold ? <g transform={`translate(0,${L.hand - 2}) rotate(${c.ab})`}>{hold}</g> : null}
    </g>
  );

  const legSeg = (c: Chain, fill: string, edge: string) => (
    <>
      <Seg x={c.a[0]} y={c.a[1]} a={c.aa} len={L.thigh} w0={spec.skirt ? 22 : 25} w1={21} fill={fill} edge={edge} />
      <Seg x={c.b[0]} y={c.b[1]} a={c.ab} len={L.shin} w0={20} w1={17} fill={spec.skirt ? skin : fill} edge={spec.skirt ? skinS : edge} />
    </>
  );
  const armSeg = (c: Chain, fill: string, edge: string) => (
    <>
      <Seg x={c.a[0]} y={c.a[1]} a={c.aa} len={L.uarm} w0={21} w1={18} fill={fill} edge={edge} />
      <Seg x={c.b[0]} y={c.b[1]} a={c.ab} len={L.farm} w0={17} w1={14} fill={fill} edge={edge} />
    </>
  );

  // head (drawn in its own frame at neckTop, rotated by headA, scaled by hs)
  const Head = (
    <g transform={`translate(${neckTop[0]},${neckTop[1]}) rotate(${headA * 0.6}) scale(${hs})`}>
      {/* neck */}
      <rect x={-7} y={-6} width={15} height={14} rx={4} fill={skinS} />
      <g transform="translate(0,-31)">
        {/* back hair mass */}
        {spec.hairStyle === "long" ? <rect x={-30} y={-24} width={46} height={64} rx={14} fill={hair} /> : null}
        {spec.hairStyle === "ponytail" ? <rect x={-38} y={-14} width={16} height={34} rx={8} fill={hair} transform="rotate(18 -30 -10)" /> : null}
        {spec.hairStyle === "bun" ? <circle cx={-20} cy={-28} r={12} fill={hair} /> : null}
        {/* head block */}
        <rect x={-24} y={-27} width={48} height={L.head - 2} rx={13} fill={skin} />
        <path d={`M ${-24 + 13} ${-27} L ${-4 + turn * 10} ${-27} L ${-4 + turn * 10} ${29} L ${-11} ${29} Q -24 29 -24 16 L -24 -14 Q -24 -27 -11 -27 Z`} fill={skinS} opacity={0.55 - turn * 0.4} />
        {/* ear */}
        <rect x={-12 + turn * 4} y={-2} width={8} height={13} rx={4} fill={skinS} opacity={1 - turn} />
        {/* nose */}
        {turn < 0.5 ? <path d="M 23 -2 Q 29 6 23 10 Z" fill={skinS} /> : null}
        {/* eyes */}
        <g transform={`translate(${look * 2.5},0)`}>
          <rect x={12 - turn * 18} y={-3 + (1 - eyes) * 3.5} width={5.5} height={Math.max(1.4, 7.5 * eyes)} rx={2.4} fill={P.charcoal} />
          <rect x={1 - turn * 3 + turn * 18} y={-3 + (1 - eyes) * 3.5} width={4.5 + turn} height={Math.max(1.2, 6.5 * eyes)} rx={2} fill={P.charcoal} opacity={0.55 + turn * 0.45} />
          {/* brows */}
          <rect x={10 - turn * 18} y={-10 - brow * 2.5} width={10} height={2.8} rx={1.4} fill={shade(spec.hair, 0.9)} transform={`rotate(${-brow * 9 + (brow < 0 ? 8 : 0)} 15 -9)`} />
          <rect x={-1 + turn * 18} y={-10 - brow * 2.5} width={8} height={2.6} rx={1.3} fill={shade(spec.hair, 0.9)} opacity={0.7 + turn * 0.3} transform={`rotate(${brow * 8 - (brow < 0 ? 8 : 0)} 3 -9)`} />
        </g>
        {/* mouth */}
        <path d={`M ${9 - turn * 13} ${15 - mouth * 1} Q ${14 - turn * 10} ${15 + mouth * 4} ${19 - turn * 7} ${15 - mouth * 1}`} stroke={shade(spec.skin, 0.55)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        {spec.glasses ? (
          <g fill="none" stroke={P.charcoal} strokeWidth={2}>
            <rect x={8 - turn * 16} y={-8} width={14} height={11} rx={3} />
            <path d="M 8 -4 L -10 -6" />
          </g>
        ) : null}
        {spec.beard ? <path d="M -6 10 Q 0 30 14 26 Q 24 22 24 12 L 24 20 Q 20 30 6 30 Q -8 28 -10 12 Z" fill={hair} opacity={0.9} /> : null}
        {/* hair */}
        {spec.hairStyle === "spiky" ? (
          <g fill={hair}>
            <path d="M -27 -6 L -27 -26 Q -27 -34 -18 -35 L 18 -35 Q 27 -34 26 -24 L 22 -16 L 4 -20 L -10 -16 L -16 -8 Z" />
            {[-20, -10, 0, 10, 19].map((u, i) => (
              <path key={i} d={`M ${u - 6} -33 L ${u + 1} ${-45 - (i % 2) * 3} L ${u + 7} -33 Z`} />
            ))}
          </g>
        ) : null}
        {spec.hairStyle === "short" || spec.hairStyle === "bun" || spec.hairStyle === "ponytail" ? (
          <path d="M -26 4 L -26 -22 Q -25 -33 -12 -33 L 14 -33 Q 26 -32 26 -20 L 24 -14 Q 10 -22 -4 -16 L -12 -8 L -14 4 Z" fill={hair} />
        ) : null}
        {spec.hairStyle === "curly" ? (
          <g fill={hair}>
            {[[-18, -26], [-6, -32], [8, -31], [19, -24], [-24, -12], [-22, 2], [24, -14]].map(([u, v], i) => (
              <circle key={i} cx={u} cy={v} r={11} />
            ))}
          </g>
        ) : null}
        {spec.hairStyle === "long" ? <path d="M -26 10 L -26 -20 Q -25 -33 -10 -33 L 14 -33 Q 26 -32 26 -18 L 22 -14 Q 6 -24 -8 -14 L -14 10 Z" fill={hair} /> : null}
        {spec.hairStyle === "cap" ? (
          <g>
            <path d="M -26 -10 L -26 -24 Q -24 -36 0 -36 Q 24 -36 26 -22 L 26 -14 Z" fill={hair} />
            <rect x={14} y={-17} width={26} height={6} rx={3} fill={shade(spec.hair, 0.8)} />
          </g>
        ) : null}
        {spec.hairStyle === "bald" ? <path d="M -26 0 L -26 -10 Q -26 -14 -20 -12 L -18 2 Z" fill={hair} /> : null}
      </g>
    </g>
  );

  const torsoEl = (
    <g>
      <path d={torsoPath} fill={top} />
      <path d={frontPath} fill={topL} opacity={0.5} />
      {spec.jacket ? (
        <>
          {/* inner shirt / lapel */}
          <path
            d={`M ${sh[0] + 4} ${sh[1] + 2} L ${sh[0] + 20} ${sh[1] + 2} L ${sh[0] * 0.55 + 14} ${sh[1] * 0.55} Z`}
            fill={k(spec.inner ?? "#F3F0F7", 1)}
          />
          <path d={`M ${sh[0] + 20} ${sh[1] + 2} L ${sh[0] * 0.55 + 14} ${sh[1] * 0.55} L ${sh[0] * 0.2 + 20} ${-4}`} stroke={topS} strokeWidth={3} fill="none" />
        </>
      ) : (
        <path d={`M ${sh[0] - 4} ${sh[1] - 1} Q ${sh[0] + 8} ${sh[1] + 10} ${sh[0] + 18} ${sh[1] - 1}`} stroke={topS} strokeWidth={3.5} fill="none" />
      )}
      {spec.apron ? <path d={`M ${sh[0] * 0.5 + 2} ${sh[1] * 0.5} L ${sh[0] * 0.5 + 30} ${sh[1] * 0.5} L ${32} ${40} L ${2} ${40} Z`} fill={k(spec.apron, 1)} /> : null}
      {/* hem / belt */}
      {!spec.skirt ? <path d={`M ${-hw} 2 L ${hw} 2`} stroke={topS} strokeWidth={5} /> : null}
      {spec.skirt ? <path d={`M ${-hw - 2} -6 L ${hw + 4} -6 L ${hw + 14} 44 L ${-hw - 10} 44 Z`} fill={pants} /> : null}
      {spec.bag ? <rect x={-cw - 14} y={sh[1] + 14} width={22} height={50} rx={7} fill={k(spec.bag, 1)} /> : null}
    </g>
  );

  const H = L.thigh + L.shin + 30;
  return (
    <g transform={`translate(${x},${y}) scale(${sc * face},${sc})`} opacity={opacity}>
      {shadow > 0 ? <ellipse cx={4} cy={0} rx={52 * bw} ry={9} fill={P.charcoal} opacity={shadow} /> : null}
      <g transform={`translate(0,${oy})`}>
        {/* far side */}
        <g>
          {armSeg(aF, topS, k(spec.top, 0.74))}
          {handEl(aF, skinS, holdF)}
          {legSeg(lF, pantsS, k(spec.pants, 0.7))}
          {shoeEl(lF, footF, shade(shoe, 0.8))}
        </g>
        {legSeg(lN, pants, pantsS)}
        {shoeEl(lN, footN, shoe)}
        {torsoEl}
        {Head}
        {armSeg(aN, top, topS)}
        {handEl(aN, skin, holdN)}
      </g>
      <rect x={0} y={-H} width={0} height={0} />
    </g>
  );
};

// ---------------------------------------------------------------- poses
export const STAND: Pose = { armN: [4, 8], armF: [-4, 10], legN: [3, -2], legF: [-3, -1] };
export const breathe = (t: number, seed = 0): Partial<Pose> => ({
  lean: 1.2 * Math.sin(t * 1.9 + seed),
  eyes: blink(t, seed),
});
export const blink = (t: number, seed = 0) => {
  const per = 3.1 + hash(seed) * 1.6;
  const ph = (t + hash(seed + 3) * per) % per;
  return ph < 0.13 ? Math.abs(ph - 0.065) / 0.065 : 1;
};
export const stand = (t: number, seed = 0, extra: Partial<Pose> = {}): Pose => ({ ...STAND, ...breathe(t, seed), ...extra });

/** Walk cycle. phase in radians; stride ≈ 260 units per cycle at scale 1. */
export const STRIDE = 262;
export const walk = (ph: number, k = 1, extra: Partial<Pose> = {}): Pose => {
  const s = Math.sin(ph), c = Math.cos(ph);
  const s2 = Math.sin(ph + Math.PI), c2 = Math.cos(ph + Math.PI);
  const knee = (cc: number) => -(5 + 52 * Math.pow(Math.max(0, cc), 1.6)) * k;
  return {
    lean: 4 * k,
    head: -3,
    legN: [26 * s * k, knee(c)],
    legF: [26 * s2 * k, knee(c2)],
    footN: c > 0 ? -12 * c * k : 10 * Math.max(0, -s) * k,
    footF: c2 > 0 ? -12 * c2 * k : 10 * Math.max(0, -s2) * k,
    armN: [-22 * s * k, 16 + 10 * Math.max(0, -s)],
    armF: [-22 * s2 * k, 16 + 10 * Math.max(0, -s2)],
    ...extra,
  };
};
export const run = (ph: number, extra: Partial<Pose> = {}): Pose => {
  const s = Math.sin(ph), c = Math.cos(ph);
  const s2 = -s, c2 = -c;
  return {
    lean: 12,
    head: -8,
    legN: [38 * s, -(20 + 70 * Math.max(0, c))],
    legF: [38 * s2, -(20 + 70 * Math.max(0, c2))],
    armN: [-40 * s, 70],
    armF: [-40 * s2, 70],
    hipLift: 10 * Math.abs(Math.cos(ph)),
    ...extra,
  };
};
/** Seated on a chair: thighs forward, shins down. Pass seat = hip height. */
export const sit = (extra: Partial<Pose> = {}): Pose => ({
  lean: 4,
  legN: [88, -86],
  legF: [84, -80],
  footN: 0,
  footF: 0,
  armN: [30, 40],
  armF: [24, 44],
  ...extra,
});
export const SEAT = 88; // hip height for the default sit() pose with feet flat on the floor (body units)

// ---------------------------------------------------------------- cast
export const ALEX: Spec = { name: "Alex", skin: "#E7C2A2", hair: "#2A2433", hairStyle: "spiky", top: "#2E3A63", jacket: true, inner: "#F2EFF6", pants: "#7E95B8", shoes: "#3A3446" };
export const SAM: Spec = { name: "Sam", skin: "#9B6B4E", hair: "#1F1A24", hairStyle: "bun", top: "#9179CB", pants: "#3D3850", shoes: "#EDE8F2" };
export const MIA: Spec = { name: "Mia", skin: "#C59572", hair: "#2B2230", hairStyle: "ponytail", top: "#F2C55C", pants: "#5E8E86", shoes: "#E77A8C", child: true, bag: "#E98CA0" };
export const CROWD: Spec[] = [
  { name: "Commuter 1", skin: "#F1CDB0", hair: "#7A5642", hairStyle: "long", top: "#C9BCEB", pants: "#292436", shoes: "#292436", skirt: true },
  { name: "Commuter 2", skin: "#8C5E45", hair: "#18141E", hairStyle: "short", top: "#817B8C", jacket: true, pants: "#3B3650", shoes: "#1C1824", glasses: true },
  { name: "Barista", skin: "#D7A784", hair: "#3B2A22", hairStyle: "curly", top: "#F8F7FB", apron: "#6F58AE", pants: "#3B3650", shoes: "#292436" },
  { name: "Shop owner", skin: "#E5BE9C", hair: "#B9B1C4", hairStyle: "bald", top: "#A9C2A4", pants: "#5E5869", shoes: "#3A3446", beard: true },
  { name: "Cyclist", skin: "#B98563", hair: "#2A2026", hairStyle: "cap", top: "#E39A5B", pants: "#292436", shoes: "#F8F7FB" },
  { name: "Student", skin: "#F0C9A8", hair: "#C78B57", hairStyle: "ponytail", top: "#7E9C7A", pants: "#6F7FA6", shoes: "#F8F7FB", bag: "#9179CB" },
  { name: "Parent", skin: "#6F4A37", hair: "#120F16", hairStyle: "short", top: "#E9E3F6", jacket: true, inner: "#9179CB", pants: "#292436", shoes: "#292436" },
  { name: "Kid", skin: "#7C553F", hair: "#140F18", hairStyle: "curly", top: "#9179CB", pants: "#F2C55C", shoes: "#F8F7FB", child: true, bag: "#F2C55C" },
  { name: "Mechanic", skin: "#D9AF8C", hair: "#4A3A32", hairStyle: "cap", top: "#5E6E8E", pants: "#5E6E8E", shoes: "#292436", apron: "#454A66" },
  { name: "Elder", skin: "#EBC8AD", hair: "#E4DFEA", hairStyle: "short", top: "#B88A66", jacket: true, pants: "#5E5869", shoes: "#3A3446", glasses: true },
];

/** Linear blend of two poses (numeric fields). */
export const blend = (a: Pose, b: Pose, k: number): Pose => {
  const l = (x?: number, y?: number, d = 0) => (x ?? d) + ((y ?? d) - (x ?? d)) * k;
  const lb = (x: Limb, y: Limb): Limb => [l(x[0], y[0]), l(x[1], y[1])];
  return {
    lean: l(a.lean, b.lean), head: l(a.head, b.head), turn: l(a.turn, b.turn),
    armN: lb(a.armN, b.armN), armF: lb(a.armF, b.armF), legN: lb(a.legN, b.legN), legF: lb(a.legF, b.legF),
    footN: l(a.footN, b.footN), footF: l(a.footF, b.footF), hipLift: l(a.hipLift, b.hipLift),
    eyes: l(a.eyes, b.eyes, 1), brow: l(a.brow, b.brow), mouth: l(a.mouth, b.mouth, 0.2), look: l(a.look, b.look),
  };
};
export const STAND_HIP = 165;
/** Kneeling (near foot planted forward, far knee down). */
export const kneel = (extra: Partial<Pose> = {}): Pose => ({ lean: 6, legN: [84, -84], legF: [-4, -86], footN: 0, footF: -60, armN: [70, 30], armF: [66, 34], ...extra });
