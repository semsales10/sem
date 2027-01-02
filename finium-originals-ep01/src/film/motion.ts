import { Easing, interpolate, spring } from "remotion";

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.33, 0, 0.2, 1),
};

/** Clamped 0→1 over [start, start+dur]. */
export const p = (frame: number, start: number, dur: number, easing: (t: number) => number = ease.out) =>
  interpolate(frame, [start, start + Math.max(1, dur)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Spring that settles in exactly `dur` frames. Low damping = overshoot. */
export const sp = (frame: number, fps: number, start: number, dur: number, damping = 20) =>
  spring({ frame: frame - start, fps, durationInFrames: dur, config: { damping, stiffness: 120, mass: 1 } });

/** In, hold, out envelope. */
export const life = (frame: number, inAt: number, outAt: number, inDur = 12, outDur = 10) =>
  p(frame, inAt, inDur) * (1 - p(frame, outAt, outDur, ease.in));

/** Deterministic pseudo-random in [0,1) from an integer seed (no Math.random). */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- Money: always integer cents, so displayed figures reconcile exactly ----

export type Cents = number;
export const $ = (dollars: number): Cents => Math.round(dollars * 100);

const group = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const money = (cents: Cents, opts: { cents?: boolean; sign?: boolean } = {}) => {
  const showCents = opts.cents ?? cents % 100 !== 0;
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100);
  const frac = (abs % 100).toString().padStart(2, "0");
  const sign = neg ? "−" : opts.sign ? "+" : "";
  return `${sign}$${group(whole)}${showCents ? "." + frac : ""}`;
};

/** Animate toward a cents target, rounding to whole cents each frame. */
export const countTo = (target: Cents, t: number) => Math.round(target * clamp01(t));

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export const assertEq = (label: string, a: number, b: number) => {
  if (a !== b) throw new Error(`Figures do not reconcile (${label}): ${a} ≠ ${b}`);
};
