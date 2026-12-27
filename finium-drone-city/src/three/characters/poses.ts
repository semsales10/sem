/**
 * Reusable animation cycles for the blocky human rig. Every cycle is a pure function of a phase or
 * time value, so poses are fully deterministic and can be blended.
 *
 * Angle conventions (radians, character faces +Z):
 *  - hip / shoulder X: negative swings the limb forward.
 *  - knee: positive bends the shin back.  elbow: negative bends the forearm forward.
 *  - shoulder Z (abduction): positive lifts the arm out to the side (mirrored per side by the rig).
 */
export type Pose = {
  bob: number; // vertical offset of the hips (m)
  sway: number; // lateral hip shift (m)
  pitch: number; // torso lean forward (+)
  twist: number; // torso yaw
  roll: number; // torso side tilt
  headPitch: number;
  headYaw: number;
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  footL: number;
  footR: number;
  shL: number;
  shR: number;
  shOutL: number;
  shOutR: number;
  elL: number;
  elR: number;
};

export const REST: Pose = {
  bob: 0, sway: 0, pitch: 0, twist: 0, roll: 0, headPitch: 0, headYaw: 0,
  hipL: 0, hipR: 0, kneeL: 0, kneeR: 0, footL: 0, footR: 0,
  shL: 0, shR: 0, shOutL: 0.06, shOutR: 0.06, elL: -0.12, elR: -0.12,
};

export const blend = (a: Pose, b: Pose, t: number): Pose => {
  const o = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => (o[k] = a[k] + (b[k] - a[k]) * t));
  return o;
};

const TAU = Math.PI * 2;

/** Stride length (m) per full cycle at a given gait intensity; use it to lock feet to the ground. */
export const strideFor = (run = 0) => 1.42 + run * 1.1;

/** Walk/run cycle. phase in radians (one full cycle = 2π = two steps). */
export const walk = (phase: number, run = 0): Pose => {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const A = 0.42 + 0.28 * run;
  const kneeSwing = (x: number) => 0.1 + (0.85 + 0.6 * run) * Math.pow(Math.max(0, x), 1.4);
  return {
    ...REST,
    bob: 0.028 * Math.cos(2 * phase) - 0.01 - run * 0.03,
    sway: 0.018 * s,
    pitch: 0.06 + 0.16 * run,
    twist: 0.09 * s,
    roll: 0.025 * Math.cos(phase),
    headPitch: -0.04 - 0.1 * run,
    headYaw: -0.05 * s,
    hipL: -A * s,
    hipR: A * s,
    kneeL: kneeSwing(c),
    kneeR: kneeSwing(-c),
    footL: 0.25 * Math.max(0, -s) - 0.15 * Math.max(0, c),
    footR: 0.25 * Math.max(0, s) - 0.15 * Math.max(0, -c),
    shL: 0.5 * A * s,
    shR: -0.5 * A * s,
    shOutL: 0.08,
    shOutR: 0.08,
    elL: -0.25 - 0.18 * Math.max(0, -s) - 0.9 * run,
    elR: -0.25 - 0.18 * Math.max(0, s) - 0.9 * run,
  };
};

/** Foot-contact phases of the walk cycle (heel strike): use to sync footstep SFX. */
export const footContacts = (phaseStart: number, phaseEnd: number) => {
  const out: { phase: number; foot: "L" | "R" }[] = [];
  // heel strike when a leg is fully forward: hipL min (sin = 1) → φ = π/2 + 2πk; right at 3π/2 + 2πk
  for (let k = Math.floor(phaseStart / TAU) - 1; k <= Math.ceil(phaseEnd / TAU) + 1; k++) {
    for (const [off, foot] of [[Math.PI / 2, "L"], [(3 * Math.PI) / 2, "R"]] as const) {
      const ph = k * TAU + off;
      if (ph >= phaseStart && ph < phaseEnd) out.push({ phase: ph, foot });
    }
  }
  return out.sort((a, b) => a.phase - b.phase);
};

/** Idle breathing + weight shift. t in seconds. */
export const idle = (t: number): Pose => ({
  ...REST,
  bob: 0.006 * Math.sin(t * 1.6),
  sway: 0.02 * Math.sin(t * 0.45),
  roll: 0.015 * Math.sin(t * 0.45),
  headYaw: 0.08 * Math.sin(t * 0.3),
  headPitch: 0.02 * Math.sin(t * 0.7),
  shOutL: 0.07 + 0.01 * Math.sin(t * 1.6),
  shOutR: 0.07 + 0.01 * Math.sin(t * 1.6),
});

/** Wave with the right hand. t in seconds. */
export const wave = (t: number): Pose => ({
  ...idle(t),
  shR: -0.2,
  shOutR: 2.5,
  elR: -0.5 - 0.35 * (0.5 + 0.5 * Math.sin(t * 9)),
});

/** Seated (chair height ~0.48 m). */
export const sit = (t = 0): Pose => ({
  ...idle(t),
  bob: -0.44,
  sway: 0,
  roll: 0,
  hipL: -1.5,
  hipR: -1.5,
  kneeL: 1.5,
  kneeR: 1.5,
  pitch: 0.08,
});

/** Seated typing at a desk. */
export const typing = (t: number): Pose => ({
  ...sit(t),
  pitch: 0.16,
  headPitch: 0.12,
  shL: -0.55 + 0.03 * Math.sin(t * 13),
  shR: -0.55 + 0.03 * Math.sin(t * 11 + 1),
  elL: -1.0,
  elR: -1.0,
});

/** Celebrate: both arms up, a little bounce. */
export const cheer = (t: number): Pose => ({
  ...idle(t),
  bob: 0.04 * Math.abs(Math.sin(t * 5)),
  shOutL: 2.7,
  shOutR: 2.7,
  elL: -0.3,
  elR: -0.3,
  headPitch: -0.15,
});

/** Carrying something held in front at chest height, while walking (phase) or standing (phase=null). */
export const carry = (phase: number | null): Pose => {
  const base = phase === null ? idle(0) : walk(phase);
  return { ...base, shL: -0.75, shR: -0.75, shOutL: 0.12, shOutR: 0.12, elL: -1.15, elR: -1.15, twist: base.twist * 0.3 };
};

/** Looking at a phone held in the right hand (optionally tapping). */
export const phone = (t: number, tap = 0): Pose => ({
  ...idle(t),
  headPitch: 0.38,
  shR: -0.55,
  shOutR: 0.05,
  elR: -1.55 - 0.08 * tap * Math.max(0, Math.sin(t * 14)),
  shL: -0.3,
  elL: -1.2,
});

/** Sipping from a mug in the right hand. `sip` 0–1 raises the mug to the mouth. */
export const drink = (t: number, sip: number): Pose => ({
  ...idle(t),
  shR: -0.4 - 0.55 * sip,
  shOutR: 0.12 + 0.15 * sip,
  elR: -1.2 - 0.9 * sip,
  headPitch: -0.12 * sip,
});

/** Seated, hands on a steering wheel. */
export const drive = (t: number): Pose => ({
  ...sit(t),
  pitch: 0.02,
  shL: -1.1,
  shR: -1.1 + 0.05 * Math.sin(t * 0.8),
  elL: -0.55,
  elR: -0.55,
});

/** Relaxed on a sofa: slight lean back, laughing bob when `laugh` > 0. */
export const lounge = (t: number, laugh = 0): Pose => ({
  ...sit(t),
  pitch: -0.18,
  headPitch: -0.05 - laugh * 0.12 * Math.abs(Math.sin(t * 7)),
  shL: -0.2,
  shR: -0.2,
  shOutL: 0.3,
  shOutR: 0.3,
  elL: -0.7,
  elR: -0.7,
});

/** Stretching arms up (waking). k 0–1. */
export const stretch = (t: number, k: number): Pose => ({
  ...sit(t),
  shOutL: 0.1 + 2.6 * k,
  shOutR: 0.1 + 2.6 * k,
  elL: -0.2,
  elR: -0.2,
  headPitch: -0.25 * k,
  pitch: -0.1 * k,
});

/** Reaching forward with the right hand (press a button, close a lid, take an item). */
export const reach = (t: number, k: number): Pose => ({
  ...idle(t),
  pitch: 0.1 * k,
  shR: -1.25 * k,
  elR: -0.15 - 0.2 * (1 - k),
});

/** Seated at a desk, leaning in, hands on keyboard, head moving between screen and papers. */
export const deskWork = (t: number, stress = 0): Pose => ({
  ...typing(t),
  pitch: 0.16 + 0.1 * stress,
  headPitch: 0.12 + 0.08 * stress * Math.sin(t * 2.3),
  headYaw: 0.25 * stress * Math.sin(t * 1.1),
});
