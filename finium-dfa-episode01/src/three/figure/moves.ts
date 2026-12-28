import { blend, idle, REST, sit, walk } from "../characters/poses";
import type { Rig } from "./rig";

/**
 * Animation cycles for <Figure>. Pure functions of time/phase, so they blend and stay deterministic.
 * Conventions follow ../characters/poses (shoulder X negative = forward, elbow negative = bend).
 */
export const lerpRig = (a: Rig, b: Rig, k: number): Rig => {
  const o: Rig = { ...blend(a, b, k) };
  for (const key of ["wristL", "wristR", "inL", "inR", "headRoll", "ankleRollL", "ankleRollR"] as const) o[key] = (a[key] ?? 0) + ((b[key] ?? 0) - (a[key] ?? 0)) * k;
  return o;
};
const TAU = Math.PI * 2;
/** Stride per cycle for a given leg length factor, so feet lock to the ground at any build. */
export const stride = (legs = 1, run = 0) => (1.42 + run * 1.1) * legs;
export const phaseFor = (dist: number, legs = 1, run = 0) => (dist / stride(legs, run)) * TAU;

/** Breathing idle with a little weight shift and look-around. */
export const stand = (t: number, look = 0): Rig => ({ ...idle(t), headYaw: 0.08 * Math.sin(t * 0.3) + look, wristL: 0.1, wristR: 0.1 });
export const lookAround = (t: number): Rig => ({ ...idle(t), headYaw: 0.55 * Math.sin(t * 1.1), headPitch: -0.08 + 0.05 * Math.sin(t * 0.7) });
export const walkR = (phase: number, run = 0): Rig => ({ ...walk(phase, run), wristL: 0.15, wristR: 0.15 });
/** Walking (or standing) while carrying a stack against the chest. `load` 0–1 makes the posture heavier. */
export const carryR = (phase: number | null, load = 0, t = 0): Rig => {
  const base = phase === null ? idle(t) : walk(phase);
  const wob = load * 0.05 * Math.sin(t * 3.1);
  return {
    ...base,
    pitch: -0.04 - 0.1 * load + (phase === null ? 0 : 0.02),
    headPitch: -0.12 - 0.12 * load,
    twist: base.twist * 0.3,
    roll: base.roll + wob,
    shL: -0.62 - 0.05 * load,
    shR: -0.62 - 0.05 * load,
    shOutL: 0.28,
    shOutR: 0.28,
    inL: 0.35,
    inR: 0.35,
    elL: -1.05,
    elR: -1.05,
    wristL: 0.35,
    wristR: 0.35,
    hipL: base.hipL * (1 - 0.25 * load),
    hipR: base.hipR * (1 - 0.25 * load),
    kneeL: base.kneeL + 0.08 * load,
    kneeR: base.kneeR + 0.08 * load,
    bob: base.bob - 0.02 * load,
  };
};
/** Struggling: knees bend, torso counter-leans, a wobble on `k` 0–1. */
export const struggle = (t: number, k: number): Rig => {
  const c = carryR(null, 1, t);
  return { ...c, bob: c.bob - 0.05 * k, kneeL: 0.25 * k, kneeR: 0.25 * k, hipL: -0.18 * k, hipR: -0.18 * k, pitch: c.pitch - 0.08 * k, roll: 0.08 * k * Math.sin(t * 5), headRoll: 0.12 * k * Math.sin(t * 5 + 1) };
};
/** Nearly losing balance: lunge to one side, arm flung out, recovering with `k` 1 → 0. */
export const teeter = (t: number, k: number, side: 1 | -1 = 1): Rig => {
  const c = carryR(null, 1, t);
  return {
    ...c,
    sway: 0.08 * side * k,
    roll: -0.22 * side * k,
    hipL: side > 0 ? -0.5 * k : 0.2 * k,
    hipR: side > 0 ? 0.2 * k : -0.5 * k,
    kneeL: side > 0 ? 0.6 * k : 0.1,
    kneeR: side > 0 ? 0.1 : 0.6 * k,
    ankleRollL: 0.2 * k * side,
    ankleRollR: 0.2 * k * side,
    headRoll: 0.2 * side * k,
    bob: c.bob - 0.06 * k,
  };
};
/** Reaching into the pocket for the phone: right hand to hip (k 0–1). */
export const pocketReach = (t: number, k: number): Rig => ({ ...idle(t), shR: 0.15 * k, shOutR: 0.22 * k, elR: -0.4 * k, wristR: 0.3 * k, headPitch: 0.18 * k, headYaw: -0.15 * k });
/** Holding the phone up and tapping with the left index (tap 0–1 strength). */
export const phoneR = (t: number, tap = 0, seated = false): Rig => ({
  ...(seated ? sit(t) : idle(t)),
  headPitch: 0.42,
  shR: -0.55,
  shOutR: 0.08,
  inR: 0.35,
  elR: -1.55,
  wristR: -0.25,
  shL: -0.45,
  shOutL: 0.12,
  inL: 0.5,
  elL: -1.35 - 0.12 * tap * Math.max(0, Math.sin(t * 13)),
  wristL: -0.1,
});
/** Wave with the right arm; amount `k`. */
export const waveR = (t: number, k = 1): Rig => lerpRig(stand(t), { ...stand(t), shR: -0.25, shOutR: 2.55, elR: -0.5 - 0.4 * (0.5 + 0.5 * Math.sin(t * 9)), wristR: 0.2 * Math.sin(t * 9) }, k);
/** Open arms (child running in) — arms up and out. */
export const openArms = (t: number): Rig => ({ ...idle(t), shL: -0.9, shR: -0.9, shOutL: 0.9, shOutR: 0.9, elL: -0.3, elR: -0.3, headPitch: -0.2 });
/** Kneeling on the right knee. `k` 0–1. */
export const kneel = (t: number, k: number): Rig =>
  lerpRig(stand(t), { ...REST, bob: -0.46, pitch: 0.12, hipL: -1.35, kneeL: 1.45, footL: -0.05, hipR: 0.25, kneeR: 1.85, footR: 0.6, headPitch: -0.1 }, k);
/** Kneeling hug: arms wrap forward and in. */
export const kneelHug = (t: number, k: number, squeeze = 0): Rig => ({
  ...kneel(t, 1),
  shL: -1.15 * k,
  shR: -1.15 * k,
  shOutL: 0.15 + 0.2 * k,
  shOutR: 0.15 + 0.2 * k,
  inL: 0.85 * k + 0.08 * squeeze,
  inR: 0.85 * k + 0.08 * squeeze,
  elL: -0.6 - 0.6 * k,
  elR: -0.6 - 0.6 * k,
  headRoll: 0.15 * k,
  headPitch: 0.05,
});
/** Child hugging at shoulder level. */
export const childHug = (t: number, k: number): Rig => ({ ...idle(t), shL: -1.6 * k, shR: -1.6 * k, shOutL: 0.3, shOutR: 0.3, inL: 0.7 * k, inR: 0.7 * k, elL: -0.9 * k, elR: -0.9 * k, headRoll: -0.2 * k, pitch: 0.08 * k });
/** Seated on a bench, optionally slumped (tired 0–1). */
export const benchSit = (t: number, tired = 0): Rig => ({ ...sit(t), pitch: 0.05 + 0.28 * tired, headPitch: 0.15 + 0.25 * tired, shOutL: 0.08, shOutR: 0.08, shL: -0.35 - 0.25 * tired, shR: -0.35 - 0.25 * tired, elL: -1.1, elR: -1.1, inL: 0.3, inR: 0.3 });
/** Shoulders: raised and tense (k=1) → relaxed (k=0). Applies on top of any rig. */
export const tension = (r: Rig, k: number): Rig => ({ ...r, shOutL: r.shOutL - 0.05 * k, shOutR: r.shOutR - 0.05 * k, bob: r.bob, pitch: r.pitch + 0.04 * k, headPitch: r.headPitch + 0.05 * k });
/** Relaxed exhale: shoulders drop, chest opens, head lifts (k 0–1). */
export const relax = (r: Rig, k: number): Rig => ({ ...r, pitch: r.pitch - 0.06 * k, headPitch: r.headPitch - 0.08 * k, shOutL: r.shOutL + 0.05 * k, shOutR: r.shOutR + 0.05 * k });
/** Run cycle. */
export const runR = (phase: number): Rig => ({ ...walk(phase, 1), wristL: 0.3, wristR: 0.3 });
/** Pull a door handle with the left hand while carrying with the right (k 0–1). */
export const pullDoor = (t: number, k: number): Rig => ({ ...carryR(null, 1, t), shL: -1.0 * k - 0.62 * (1 - k), shOutL: 0.5 * k + 0.28 * (1 - k), inL: 0.35 * (1 - k), elL: -0.3 * k - 1.05 * (1 - k), roll: -0.1 * k, headYaw: 0.4 * k });
export { idle, sit, walk };
