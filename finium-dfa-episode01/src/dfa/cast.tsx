/**
 * DFA cast + character systems:
 *  MartinWhitmoreRig, AlexRig, DFAEmployeeRig, DFAEmployeeAnimation, DFAWalkingSystem,
 *  DFAFacialAnimation, DFALipSyncSystem.
 * Built on the shared articulated <Figure> (src/three/figure). All motion is a pure function of time.
 */
import React from "react";
import { Figure, type Spec } from "../three/figure/Figure";
import { ALEX } from "../three/figure/cast";
import { blink, EXPR, mixFace, saccade, type Face } from "../three/figure/face";
import type { Rig } from "../three/figure/rig";
import { lerpRig, phaseFor, sit, stand, walkR } from "../three/figure/moves";
import { walker } from "../three/alex/kit";
import type { V3 } from "../three/engine/math";
import { mouth, type Who } from "./timeline";

// ------------------------------------------------------------------ specs
/** Martin Whitmore, 49, Director of Household Financial Operations. Tall, thin, hunched, exhausted. */
export const MARTIN: Spec = {
  name: "Martin Whitmore",
  skin: "#E3C3A6",
  eye: "#3C4A54",
  hair: "#76695C",
  brow: "#5E4E40",
  hairStyle: "receding",
  build: { torso: 1.12, width: 0.84, head: 0.97, legs: 1.14 },
  face: { nose: [0.052, 0.09, 0.055], eyeGap: 0.07, eyeY: 0.17, ear: 1.05, chin: 1.3, bags: "#B99A85", brow: 0.85 },
  top: { kind: "shirt", color: "#ECE7DA", layer: { kind: "blazer", color: "#3A3F45" }, tie: "#70434A", tieTilt: 0.16 },
  bottom: { kind: "trousers", color: "#363B41" },
  shoes: { color: "#2A2421", sole: "#1C1816" },
  acc: { glasses: "#3B3833", thinGlasses: true, watch: "#4A3A2A", badge: "#455E70" },
};
/** Alex: same character as the rest of the Finium films (navy overshirt, cream shirt, blue trousers, tan sneakers, watch). */
export const ALEX_DFA: Spec = { ...ALEX, name: "Alex" };
/** Family member cooking at home (shot 11). */
export const HOME_PARTNER: Spec = {
  name: "Sam",
  skin: "#A8714F",
  eye: "#3E2618",
  hair: "#211612",
  hairStyle: "bun",
  build: { torso: 0.95, width: 0.88, head: 0.96, legs: 0.9 },
  face: { nose: [0.045, 0.06, 0.04], eyeGap: 0.07, eyeY: 0.18, ear: 0.9, chin: 0.85 },
  top: { kind: "knit", color: "#C9765C", apron: "#E9E1D3" },
  bottom: { kind: "jeans", color: "#3E4A5A" },
  shoes: { color: "#F1ECE2", sole: "#C9B79C" },
};

type E = Omit<Spec, "shoes"> & { shoes?: Spec["shoes"] };
const emp = (e: E): Spec => ({ shoes: { color: "#2E2A27", sole: "#1D1A18" }, ...e });
/** 12 DFA employees: varied ages, builds, skin tones and hair; muted institutional wardrobe. */
export const EMPLOYEES: Spec[] = [
  emp({ name: "Clerk Okafor", skin: "#6E4630", eye: "#2A1A12", hair: "#18120F", hairStyle: "buzz", build: { torso: 1.02, width: 1.05, head: 1, legs: 1 }, top: { kind: "shirt", color: "#E2E4DE", tie: "#455E70" }, bottom: { kind: "trousers", color: "#3E4650" }, acc: { glasses: "#2A2522", lanyard: "#65736A" } }),
  emp({ name: "Clerk Lindqvist", skin: "#F0D5C0", eye: "#4F6E86", hair: "#C9B48A", hairStyle: "bun", build: { torso: 0.95, width: 0.86, head: 0.97, legs: 0.95 }, top: { kind: "shirt", color: "#E8E3D8", layer: { kind: "cardigan", color: "#65736A" } }, bottom: { kind: "skirt", color: "#455E70" }, acc: { glasses: "#6A5A4A" } }),
  emp({ name: "Clerk Haddad", skin: "#C49372", eye: "#3B2A1E", hair: "#2B2320", hairStyle: "crop", beard: "mustache", build: { torso: 1.0, width: 1.08, head: 1.0, legs: 0.92, belly: 0.6 }, top: { kind: "shirt", color: "#DCD8CC", tie: "#70434A" }, bottom: { kind: "trousers", color: "#4B4A46" }, acc: { lanyard: "#455E70" } }),
  emp({ name: "Clerk Nakamura", skin: "#E6C7A6", eye: "#2A1D16", hair: "#1C1A1C", hairStyle: "bob", build: { torso: 0.93, width: 0.84, head: 0.96, legs: 0.9 }, top: { kind: "knit", color: "#B8B3A4" }, bottom: { kind: "trousers", color: "#2F3A44" }, acc: { lanyard: "#70434A" } }),
  emp({ name: "Clerk Mensah", skin: "#5A3826", eye: "#22160F", hair: "#141010", hairStyle: "curly", build: { torso: 1.0, width: 0.92, head: 1.0, legs: 0.98 }, top: { kind: "shirt", color: "#D9DDE0", layer: { kind: "blazer", color: "#455E70" } }, bottom: { kind: "skirt", color: "#363B41" }, acc: { earrings: "#B79A5A" } }),
  emp({ name: "Clerk Petrović", skin: "#EBCFB6", eye: "#5A6B4A", hair: "#8F8A84", hairStyle: "bald", beard: "full", build: { torso: 1.05, width: 1.1, head: 1.02, legs: 0.94, belly: 0.9 }, top: { kind: "sweater", color: "#6E5B4C" }, bottom: { kind: "trousers", color: "#3A3733" }, acc: { glasses: "#2C2A28" } }),
  emp({ name: "Clerk Ramírez", skin: "#C8946C", eye: "#3A2618", hair: "#2A1E18", hairStyle: "ponytail", build: { torso: 0.96, width: 0.88, head: 0.97, legs: 0.93 }, top: { kind: "shirt", color: "#E9E6DD", layer: { kind: "cardigan", color: "#70434A" } }, bottom: { kind: "trousers", color: "#3E4650" }, acc: { lanyard: "#455E70" } }),
  emp({ name: "Clerk Fischer", skin: "#F2D9C6", eye: "#6A7A86", hair: "#B8B2AA", hairStyle: "crop", build: { torso: 1.05, width: 0.9, head: 0.98, legs: 1.04 }, top: { kind: "shirt", color: "#E4E1D7", tie: "#65736A", layer: { kind: "blazer", color: "#55585C" } }, bottom: { kind: "trousers", color: "#55585C" } }),
  emp({ name: "Clerk Singh", skin: "#9C6A4A", eye: "#2A1A12", hair: "#1A1414", hairStyle: "crop", beard: "full", build: { torso: 1.02, width: 0.98, head: 1.0, legs: 1.0 }, top: { kind: "sweater", color: "#455E70" }, bottom: { kind: "trousers", color: "#2E3238" }, acc: { cap: undefined, lanyard: "#65736A" } }),
  emp({ name: "Clerk Abara", skin: "#7A4E36", eye: "#2A1A12", hair: "#1A1212", hairStyle: "long", build: { torso: 0.94, width: 0.86, head: 0.96, legs: 0.94 }, top: { kind: "shirt", color: "#E8E3D8", layer: { kind: "cardigan", color: "#5E6A72" } }, bottom: { kind: "skirt", color: "#65736A" }, acc: { glasses: "#7A5A3A" } }),
  emp({ name: "Clerk O'Neill", skin: "#F3D6C2", eye: "#4E7A5A", hair: "#9A4A2A", hairStyle: "spiky", build: { torso: 0.98, width: 0.92, head: 1.0, legs: 0.98 }, top: { kind: "shirt", color: "#DADCD6", tie: "#70434A" }, bottom: { kind: "trousers", color: "#4A4E54" }, acc: { lanyard: "#455E70" } }),
  emp({ name: "Clerk Varga", skin: "#E0BE9C", eye: "#4A3A2A", hair: "#C9C4BC", hairStyle: "bob", build: { torso: 0.92, width: 0.9, head: 0.97, legs: 0.86, belly: 0.4 }, top: { kind: "knit", color: "#8A7A62" }, bottom: { kind: "trousers", color: "#3E3A36" }, acc: { glasses: "#3A3633", scarf: "#70434A" } }),
];

// ------------------------------------------------------------------ face + lip sync
/** DFAFacialAnimation: expression + blink + saccades. Martin blinks slowly; his lids sit heavy. */
export const faceAt = (base: Face, t: number, seed = 0, look?: [number, number], blinkRate = 1): Face => {
  const s = saccade(t, seed);
  return { ...base, lid: Math.min(1, base.lid + blink(t * blinkRate, seed)), lookX: look ? look[0] : base.lookX + s.x, lookY: look ? look[1] : base.lookY + s.y };
};
/** DFALipSyncSystem: audio-derived mouth (loudness → open, spectral centroid → wide/round). */
export const withLips = (f: Face, who: Who, t: number, gain = 1): Face => {
  const m = mouth(who, t);
  if (!m.talking) return f;
  return { ...f, open: Math.max(f.open, m.open * 0.62 * gain), wide: f.wide + 0.55 * m.wide - 0.6 * m.round };
};
/** Martin's resting face: heavy lids, flat mouth, brows a little up in the middle. */
export const MARTIN_FACE = {
  deadpan: { ...EXPR.neutral, lid: 0.4, browTilt: 0.18, browUp: -0.05, smile: -0.12, squint: 0.05 },
  weary: { ...EXPR.tired, lid: 0.55 },
  reading: { ...EXPR.neutral, lid: 0.5, lookY: -0.55, smile: -0.1, browTilt: 0.12 },
  over: { ...EXPR.neutral, lid: 0.38, browUp: 0.25, lookY: 0.1, smile: -0.15 }, // looking over the glasses
} satisfies Record<string, Face>;
export const ALEX_FACE = {
  curious: EXPR.curious,
  confused: { ...EXPR.neutral, browTilt: 0.45, browUp: 0.35, smile: -0.1, lid: 0.08 },
  flat: { ...EXPR.neutral, lid: 0.3, smile: -0.08, browUp: -0.05 },
  dawning: { ...EXPR.neutral, browUp: 0.15, lid: 0.25, smile: -0.2, lookY: -0.2 },
  soft: { ...EXPR.relieved, smile: 0.4 },
} satisfies Record<string, Face>;
export { mixFace };

// ------------------------------------------------------------------ body
/** Martin's posture: forward head, rounded shoulders. Apply to any pose. */
export const hunch = (r: Rig, k = 1): Rig => ({
  ...r,
  pitch: r.pitch + 0.13 * k,
  headPitch: r.headPitch - 0.04 * k,
  shL: r.shL - 0.06 * k,
  shR: r.shR - 0.06 * k,
  shOutL: r.shOutL - 0.02 * k,
  shOutR: r.shOutR - 0.02 * k,
});
/** Seated at a desk, forearms on the desktop. */
export const deskSit = (t: number, k = 1): Rig => ({ ...sit(t), pitch: 0.12, shL: -0.75 * k, shR: -0.75 * k, elL: -0.95 * k, elR: -0.95 * k, inL: 0.25 * k, inR: 0.25 * k, wristL: 0.2, wristR: 0.2 });
/** The low applicant's chair: knees up, hands on knees. */
export const lowSit = (t: number): Rig => ({
  ...sit(t),
  bob: -0.6,
  hipL: -1.85,
  hipR: -1.85,
  kneeL: 2.15,
  kneeR: 2.15,
  pitch: 0.12,
  shL: -0.62,
  shR: -0.62,
  elL: -0.55,
  elR: -0.55,
  shOutL: 0.12,
  shOutR: 0.12,
  inL: 0.05,
  inR: 0.05,
});
/** Martin pushes his glasses up the bridge with the right index finger (k: 0 rest → 1 at the glasses). */
export const glassesAdjust = (base: Rig, k: number): Rig =>
  lerpRig(base, { ...base, shR: -1.62, shOutR: 0.28, inR: 0.66, elR: -2.3, wristR: -0.45, headPitch: base.headPitch - 0.04 }, k);
/** Holding a document up in front of the chest with both hands. */
export const holdDoc = (base: Rig, k = 1): Rig => lerpRig(base, { ...base, shL: -1.0, shR: -1.0, elL: -0.95, elR: -0.95, inL: 0.42, inR: 0.42, wristL: 0.1, wristR: 0.1 }, k);
/** Sliding something across the desk with the right hand (k 0→1 reach). */
export const slideAcross = (base: Rig, k: number): Rig => lerpRig(base, { ...base, shR: -1.25, elR: -0.25, inR: 0.15, pitch: base.pitch + 0.2, wristR: 0.3 }, k);

// ------------------------------------------------------------------ DFAEmployeeAnimation
export type Activity = "stamp" | "type" | "file" | "phone" | "carry" | "read" | "idle" | "confer" | "write";
/** Pure activity cycles for background staff (seated variants via `seated`). Offsets stagger everyone. */
export const activity = (a: Activity, t: number, seed = 0, seated = false): Rig => {
  const tt = t + seed * 1.37;
  const base = seated ? deskSit(tt, 0.9) : stand(tt);
  switch (a) {
    case "stamp": {
      const c = (tt * 1.1) % 1;
      const up = c < 0.55 ? Math.sin((c / 0.55) * Math.PI) : 0;
      return { ...base, shR: -0.85 - 0.5 * up, elR: -0.9 + 0.35 * up, inR: 0.2, wristR: 0.2, headPitch: 0.28 };
    }
    case "type":
      return { ...base, shL: -0.6 + 0.03 * Math.sin(tt * 13), shR: -0.6 + 0.03 * Math.sin(tt * 11 + 1), elL: -1.0, elR: -1.0, headPitch: 0.15 };
    case "write":
      return { ...base, shR: -0.7, elR: -1.0 + 0.06 * Math.sin(tt * 9), inR: 0.3 + 0.05 * Math.sin(tt * 4), headPitch: 0.32 };
    case "file": {
      const c = 0.5 + 0.5 * Math.sin(tt * 1.4);
      return { ...base, shR: -0.4 - 0.7 * c, elR: -0.3 - 0.5 * c, shL: -0.3, elL: -0.6, pitch: base.pitch + 0.2 * c, headPitch: 0.2 };
    }
    case "phone":
      return { ...base, shR: -0.55, shOutR: 0.35, inR: 0.55, elR: -2.3, wristR: 0.2, headRoll: 0.12, headYaw: 0.15 * Math.sin(tt * 0.7) };
    case "carry":
      return { ...base, shL: -0.55, shR: -0.55, elL: -1.2, elR: -1.2, inL: 0.3, inR: 0.3 };
    case "read":
      return { ...base, shL: -0.85, shR: -0.85, elL: -1.2, elR: -1.2, inL: 0.4, inR: 0.4, headPitch: 0.3 + 0.03 * Math.sin(tt * 0.9) };
    case "confer":
      return { ...base, shR: -0.4 + 0.2 * Math.sin(tt * 2.1), elR: -0.9, shOutR: 0.2, headYaw: 0.3 * Math.sin(tt * 0.6) };
    default:
      return base;
  }
};

// ------------------------------------------------------------------ DFAWalkingSystem
/** Walk a polyline from time t0 at `speed`, holding the first point before and the last after. */
export const walkPath = (spec: Spec, path: V3[], speed: number, t: number, t0: number, scale = 1) => {
  const w = walker(path, speed, Math.max(0, t - t0));
  const moving = t > t0 && !w.done;
  const ph = phaseFor(w.dist / scale, spec.build.legs);
  return { ...w, moving, pose: moving ? walkR(ph) : stand(t) };
};

// ------------------------------------------------------------------ rig components
type RigProps = { pose: Rig; face: Face; position?: V3; heading?: number; t: number; holdR?: React.ReactNode; holdL?: React.ReactNode; chest?: React.ReactNode; scale?: number };
export const MartinWhitmoreRig: React.FC<RigProps> = (p) => <Figure spec={MARTIN} {...p} />;
export const AlexRig: React.FC<RigProps> = (p) => <Figure spec={ALEX_DFA} {...p} />;
export const DFAEmployeeRig: React.FC<RigProps & { i: number }> = ({ i, ...p }) => <Figure spec={EMPLOYEES[i % EMPLOYEES.length]} {...p} />;
