/** Flagship trailer timing (seconds). 30 fps, 1800 frames. */
export const FPS = 30;
export const DUR = 60;
export const SC = {
  city: [0, 7.2],
  home: [6.6, 15.4],
  shift: [15, 21.4],
  connect: [21, 29.4],
  funds: [29, 37.4],
  adapt: [37, 45.4],
  coord: [45, 51.4],
  life: [51, 57.6],
  brand: [57, 60],
} as const;
/** Narration: line → start second (durations in public/audio/flagship/vo/durations.json). */
export const VO: [number, number][] = [
  [1, 0.6], [2, 7.5], [3, 15.6], [4, 21.3], [5, 29.5], [6, 37.6], [7, 45.4], [8, 52.0], [9, 57.3],
];
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
export const ease = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const out = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
/** 0→1 over [a,b] with smoothstep */
export const win = (t: number, a: number, b: number) => ss((t - a) / (b - a));
/** fades in over [a,a+i], out over [b-o,b] */
export const life = (t: number, a: number, b: number, i = 0.4, o = 0.4) => Math.min(win(t, a, a + i), 1 - win(t, b - o, b));
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
