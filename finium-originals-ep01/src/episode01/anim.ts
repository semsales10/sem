import { LIP } from "./lipdata";
import type { Arm, Mouth, Pose } from "./figures";

/** HandDrawnMouthShapes driver: per-frame audio features of a recorded line → phoneme-style mouth shape. */
export const mouthAt = (id: string, start: number, frame: number): Mouth | undefined => {
  const L = LIP[id]; if (!L) return undefined; const i = frame - start;
  if (i < 0 || i >= L.open.length) return undefined;
  const o = L.open[i], r = L.round[i], w = L.wide[i], prev = L.open[Math.max(0, i - 1)];
  if (o < 0.07) return prev > 0.3 ? "M" : "closed";
  if (o < 0.22) return w > 0.5 ? "F" : r > 0.5 ? "U" : "M";
  if (o < 0.5) return r > 0.5 ? "U" : w > 0.45 ? "E" : "L";
  return r > 0.55 ? "O" : w > 0.55 ? "E" : "A";
};
export const lineEnd = (id: string, start: number) => start + Math.ceil((LIP[id]?.dur ?? 0) * 30);
/** Traditional timing: hold character poses on twos (or threes). */
export const onTwos = (f: number, n = 2) => f - (f % n);
/** Blink curve for a list of blink start frames (3-frame close, 2 hold, 3 open). */
export const blinkAt = (f: number, starts: number[]) => { for (const s of starts) { const t = f - s; if (t >= 0 && t < 7) return t < 2 ? t / 2 : t < 4 ? 1 : 1 - (t - 3) / 4; } return 0; };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const seg = (f: number, a: number, b: number) => ease((f - a) / (b - a));
/** WalkingCycle, toward / away from the viewer: alternating foot lifts, opposing arm swing, weight shift, bob. */
export const walkPose = (phase: number, amt = 1, carry?: { L?: Arm; R?: Arm }): Pose & { bob: number } => {
  const s = Math.sin(phase), c = Math.cos(phase);
  return {
    liftL: Math.max(0, s) * 9 * amt, liftR: Math.max(0, -s) * 9 * amt, lean: s * 1.8 * amt,
    armL: carry?.L ?? { sh: 6 - s * 7 * amt, el: 12 + Math.max(0, -s) * 28 * amt }, armR: carry?.R ?? { sh: 6 + s * 7 * amt, el: 12 + Math.max(0, s) * 28 * amt },
    headTilt: -s * 1.2 * amt, bob: Math.abs(c) * 0.025 * amt,
  };
};
