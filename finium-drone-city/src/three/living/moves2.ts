import type { Rig } from "../figure/rig";
import { blink, mixFace, saccade, type Face } from "../figure/face";
import { idle, lerpRig, sit, stand, walkR, runR } from "../figure/moves";
import { LOOP, win } from "./loop";

const TAU = Math.PI * 2;
/** Arm/head channels. */
const ARM_KEYS = ["shL", "shR", "shOutL", "shOutR", "elL", "elR", "wristL", "wristR", "inL", "inR"] as const;
/** Take legs/body from `body`, arms from `arms` (k = how much of the arms). */
export const withArms = (body: Rig, arms: Rig, k = 1, head = false): Rig => {
  const o: Rig = { ...body };
  for (const key of ARM_KEYS) (o as Record<string, number>)[key] = ((body as Record<string, number>)[key] ?? 0) * (1 - k) + ((arms as Record<string, number>)[key] ?? 0) * k;
  if (head) {
    o.headPitch = body.headPitch * (1 - k) + arms.headPitch * k;
    o.headYaw = body.headYaw * (1 - k) + arms.headYaw * k;
  }
  return o;
};
/** Makes any time-based pose exactly periodic: crossfades f(t) into f(t − LOOP) over the last few seconds. */
export const seam = <T,>(f: (t: number) => T, t: number, mix: (a: T, b: T, k: number) => T, fade = 4): T => {
  const k = win(t, LOOP - fade, LOOP);
  return k <= 0 ? f(t) : mix(f(t), f(t - LOOP), k);
};
export const seamRig = (f: (t: number) => Rig, t: number) => seam(f, t, lerpRig);
export const seamFace = (f: (t: number) => Face, t: number) => seam(f, t, mixFace);
/** Breathing time that is periodic over the loop. */
export const breathT = (t: number) => t * ((16 * TAU) / (1.7 * LOOP));
/** Face with blink and eye darts applied. */
export const alive = (base: Face, t: number, seed: number): Face => {
  const s = saccade(t, seed);
  return { ...base, lid: Math.min(1, base.lid + blink(t, seed)), lookX: base.lookX + s.x, lookY: base.lookY + s.y };
};

// ----------------------------------------------------------------------------- standing actions
/** Tap a phone or card on a terminal in front (k 0–1 reach). */
export const payTap = (t: number, k: number): Rig => ({ ...stand(t), pitch: 0.05 * k, headPitch: 0.3 * k, shR: -0.25 - 0.85 * k, shOutR: 0.12, inR: 0.25 * k, elR: -0.9 + 0.35 * k, wristR: -0.4 * k });
/** Looking into an open wallet held in both hands. */
export const walletCheck = (t: number, k = 1): Rig => lerpRig(stand(t), { ...stand(t), headPitch: 0.42, shL: -0.45, shR: -0.45, inL: 0.45, inR: 0.45, elL: -1.25, elR: -1.25, shOutL: 0.1, shOutR: 0.1, wristL: 0.2, wristR: 0.2 }, k);
/** Arm hanging with a shopping bag (right hand). Works with walking legs. */
export const bagArm = (r: Rig): Rig => ({ ...r, shR: r.shR * 0.35, shOutR: 0.16, elR: -0.08, wristR: 0 });
/** Conversation gestures (seed varies the rhythm). */
export const talk = (t: number, seed = 0, k = 1): Rig => {
  const g = 0.5 + 0.5 * Math.sin(t * 2.2 + seed);
  const h = Math.sin(t * 1.3 + seed * 2);
  return lerpRig(stand(t), { ...stand(t), headPitch: -0.04 + 0.06 * Math.sin(t * 2.9 + seed), headYaw: 0.12 * h, shR: -0.45 - 0.25 * g, elR: -1.1 - 0.3 * g, inR: 0.25, wristR: 0.3 * h, shL: -0.2 * (1 - g), elL: -0.6 * (1 - g), roll: 0.02 * h }, k);
};
/** Adult walking holding the child's hand with the left hand (child on the left). */
export const holdHandAdult = (r: Rig, k = 1): Rig => ({ ...r, shL: r.shL * (1 - k) + 0.05 * k, shOutL: r.shOutL * (1 - k) + 0.38 * k, elL: -0.12, wristL: 0.2 * k });
/** Child holding the adult's hand with the right hand, arm raised. */
export const holdHandChild = (r: Rig, k = 1): Rig => ({ ...r, shR: r.shR * (1 - k) - 0.25 * k, shOutR: r.shOutR * (1 - k) + 0.75 * k, elR: -0.15, wristR: 0 });
/** Hands-in-air jump (play). */
export const jump = (t: number, rate = 1.4): Rig => {
  const u = (t * rate) % 1;
  const air = Math.max(0, Math.sin(u * Math.PI * 2));
  return { ...idle(t), bob: 0.32 * air - 0.08 * (1 - air) * (1 - air), hipL: -0.4 * (1 - air), hipR: -0.4 * (1 - air), kneeL: 0.8 * (1 - air), kneeR: 0.8 * (1 - air), shOutL: 0.5 + 1.8 * air, shOutR: 0.5 + 1.8 * air, elL: -0.3, elR: -0.3, headPitch: -0.2 * air };
};
/** Crouched, digging/playing on the ground. */
export const dig = (t: number): Rig => ({ ...idle(t), bob: -0.36, pitch: 0.55, hipL: -1.6, hipR: -1.6, kneeL: 2.1, kneeR: 2.1, footL: -0.4, footR: -0.4, shR: -0.9 - 0.25 * Math.sin(t * 5), elR: -0.3, shL: -0.7, elL: -0.4, headPitch: 0.35 });
/** Standing stretch (exercise). k 0–1. */
export const standStretch = (t: number, k: number): Rig => lerpRig(stand(t), { ...stand(t), shOutL: 2.7, shOutR: 2.7, elL: -0.1, elR: -0.1, headPitch: -0.25, roll: 0.15 * Math.sin(t * 0.9) }, k);
/** Holding a book open while seated. */
export const readSeated = (t: number): Rig => ({ ...sit(t), pitch: 0.12, headPitch: 0.5, shL: -0.55, shR: -0.55, inL: 0.55, inR: 0.55, elL: -1.3, elR: -1.3, shOutL: 0.1, shOutR: 0.1 });
/** Seated, arm around the partner (side: +1 = right arm). */
export const seatedLean = (t: number, laugh = 0): Rig => ({ ...sit(t), pitch: -0.08, headPitch: -0.05 + 0.08 * laugh * Math.sin(t * 7), headYaw: 0.35, shL: -0.35, elL: -0.9, inL: 0.3, shR: -0.4, elR: -1.0, inR: 0.4 });

// ----------------------------------------------------------------------------- the desk
/** Seated typing on a laptop. */
export const deskType = (t: number, k = 1): Rig => lerpRig(sit(t), { ...sit(t), pitch: 0.16, headPitch: 0.18, shL: -0.58 + 0.03 * Math.sin(t * 13), shR: -0.58 + 0.03 * Math.sin(t * 11 + 1), elL: -1.05, elR: -1.05, inL: 0.2, inR: 0.2 }, k);
/** Seated, holding the phone up and reading it. */
export const deskPhone = (t: number, tap = 0): Rig => ({ ...sit(t), pitch: 0.1, headPitch: 0.4, shR: -0.6, shOutR: 0.08, inR: 0.35, elR: -1.5, wristR: -0.25, shL: -0.45, shOutL: 0.12, inL: 0.5, elL: -1.3 - 0.12 * tap * Math.max(0, Math.sin(t * 13)), wristL: -0.1 });
/** Tapping a calculator to the right side of the desk. */
export const deskCalc = (t: number): Rig => ({ ...sit(t), pitch: 0.22, headPitch: 0.45, headYaw: -0.25, shR: -0.85 + 0.06 * Math.max(0, Math.sin(t * 11)), elR: -0.75, inR: -0.1, shL: -0.5, elL: -1.0, inL: 0.25 });
/** Elbow on desk, hand rubbing the forehead. */
export const foreheadRub = (t: number): Rig => ({ ...sit(t), pitch: 0.3, headPitch: 0.38, headRoll: 0.06, shR: -1.25, shOutR: 0.12, inR: 0.55, elR: -2.15 + 0.08 * Math.sin(t * 6), wristR: 0.3, shL: -0.6, elL: -1.0, inL: 0.25 });
/** Leaning back, glancing at the clock behind. */
export const glanceBack = (t: number, k: number): Rig => lerpRig(sit(t), { ...sit(t), pitch: -0.06, headYaw: 1.0, headPitch: -0.2, twist: 0.25, shL: -0.3, elL: -0.9, shR: -0.5, elR: -1.0 }, k);
/** Head in both hands — the hardest moment. */
export const headInHands = (t: number): Rig => ({ ...sit(t), pitch: 0.42, headPitch: 0.45, shL: -1.1, shR: -1.1, inL: 0.6, inR: 0.6, elL: -2.2, elR: -2.2, shOutL: 0.15, shOutR: 0.15 });
/** Close the laptop lid (right hand forward and down). */
export const closeLid = (t: number, k: number): Rig => ({ ...sit(t), pitch: 0.18, headPitch: 0.25, shR: -1.0 + 0.3 * k, elR: -0.7 + 0.3 * k, inR: 0.15, shL: -0.3, elL: -0.8 });
/** Seated → standing (k 0–1). */
export const standUp = (t: number, k: number): Rig => lerpRig({ ...sit(t), pitch: 0.35 * Math.sin(k * Math.PI) }, stand(t), k);
export { idle, stand, walkR, runR };
