/**
 * Facial expression controls for <Figure>. Every value is a plain number so expressions blend.
 *  browUp   −1…1  brows lowered … raised
 *  browTilt −1…1  inner ends down (cross/focused) … inner ends up (worried/tired)
 *  lid       0…1  open … closed (both eyes; add blink on top)
 *  squint    0…1  lower lids rise (genuine smile, tired)
 *  lookX/Y  −1…1  pupil direction (screen-right / up from the character's view)
 *  smile    −1…1  mouth corners down … up
 *  open      0…1  mouth opening
 *  wide      0…1  mouth width boost (grin)
 */
export type Face = { browUp: number; browTilt: number; lid: number; squint: number; lookX: number; lookY: number; smile: number; open: number; wide: number };

export const NEUTRAL: Face = { browUp: 0, browTilt: 0, lid: 0.12, squint: 0, lookX: 0, lookY: 0, smile: 0.05, open: 0, wide: 0 };
export const EXPR = {
  neutral: NEUTRAL,
  smile: { ...NEUTRAL, smile: 0.75, squint: 0.35, browUp: 0.15, wide: 0.3 },
  grin: { ...NEUTRAL, smile: 1, squint: 0.5, browUp: 0.25, open: 0.45, wide: 0.6 },
  inconvenienced: { ...NEUTRAL, browTilt: 0.35, browUp: -0.15, smile: -0.25, lid: 0.22 },
  frustrated: { ...NEUTRAL, browTilt: -0.55, browUp: -0.45, smile: -0.55, lid: 0.18, squint: 0.2 },
  strained: { ...NEUTRAL, browTilt: 0.6, browUp: 0.2, smile: -0.5, open: 0.25, wide: 0.5, squint: 0.45, lid: 0.1 },
  tired: { ...NEUTRAL, browTilt: 0.55, browUp: -0.1, lid: 0.48, smile: -0.3, squint: 0.15, lookY: -0.4 },
  surprised: { ...NEUTRAL, browUp: 0.9, lid: 0, open: 0.55, smile: 0 },
  curious: { ...NEUTRAL, browUp: 0.45, browTilt: 0.15, lid: 0.05, smile: 0.15, lookY: -0.3 },
  relieved: { ...NEUTRAL, browTilt: 0.25, browUp: 0.2, lid: 0.35, smile: 0.6, squint: 0.3 },
  joy: { ...NEUTRAL, browUp: 0.4, smile: 1, open: 0.6, squint: 0.55, wide: 0.7 },
} satisfies Record<string, Face>;
export type ExprName = keyof typeof EXPR;

export const mixFace = (a: Face, b: Face, k: number): Face => {
  const o = { ...a };
  (Object.keys(a) as (keyof Face)[]).forEach((key) => (o[key] = a[key] + (b[key] - a[key]) * k));
  return o;
};
/** Deterministic blinking: a ~0.16 s blink every 2.6–4.2 s, offset per character seed. Returns 0…1 lid closure to add. */
export const blink = (t: number, seed = 0) => {
  const period = 2.6 + ((seed * 7.31) % 1.6);
  const u = ((t + seed * 1.37) % period + period) % period;
  const d = 0.16;
  return u < d ? Math.sin((u / d) * Math.PI) : 0;
};
/** Saccades: tiny deterministic eye darts so eyes never look frozen. */
export const saccade = (t: number, seed = 0) => {
  const k = Math.floor(t / 0.9 + seed);
  const r = (n: number) => (Math.sin(k * 12.9898 + n * 78.233 + seed) * 43758.5453) % 1;
  return { x: r(1) * 0.12, y: r(2) * 0.08 };
};
