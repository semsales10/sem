/** Shared constants and helpers for FiniumLivingBlueprintCity (60 s loop, 30 fps). */
export const FPS = 30;
export const LOOP = 60;
export const FRAMES = LOOP * FPS;
export const TAU = Math.PI * 2;
export type V3 = [number, number, number];
export type P2 = [number, number];
export const mod = (x: number, m: number) => ((x % m) + m) % m;
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const clamp01 = (x: number) => clamp(x, 0, 1);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
/** Integer cycles per loop: always seamless. */
/** Snap an angular speed (rad/s) to a whole number of cycles per loop, so every oscillation is seamless. */
export const qw = (w: number) => (Math.max(1, Math.round((w * LOOP) / TAU)) * TAU) / LOOP;
export const psin = (t: number, cycles: number, ph = 0) => Math.sin((t / LOOP) * cycles * TAU + ph);
/** Signed time since an event, wrapped into (-LOOP/2, LOOP/2]. */
export const since = (t: number, e: number) => mod(t - e + LOOP / 2, LOOP) - LOOP / 2;
export const mulberry32 = (a: number) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Cyanotype palette (from the brief). */
export const C = {
  bg: "#316D8B", bgDeep: "#285D79", bgMid: "#397D99", bgLight: "#478CA5",
  ink: "#E6E9D9", ink2: "#BACCD0", ink3: "#83AABB",
  fin: "#D6CCF5", fin2: "#B9A4E8", warm: "#F1DFC1",
};
/** Fill used for hidden-line removal: the flat ground colour (the paper texture is composited over everything). */
export const PAPER = "#316D8B";

// ----------------------------------------------------------------------------- world layout (metres)
// Avenue runs along +z (away from camera). x = 0 is its centre line.
export const ROAD = 6.5;       // carriageway half-width (two traffic lanes + parking/bus bays)
export const LANE = 1.75;      // traffic lane centre offset
export const BIKE = 3.35;      // cycle lane centre offset
export const BAY = 5.0;        // parking / bus bay centre offset
export const FACADE = 10.5;    // building line
// Cross street (runs along x) centred on z = CROSS.
export const CROSS = 50, CROSS_ROAD = 4, CROSS_WALK = 4;
export const CROSS2 = 138;
export const NEAR_END = CROSS - CROSS_ROAD - CROSS_WALK;   // 42: end of the near blocks
export const FAR_START = CROSS + CROSS_ROAD + CROSS_WALK;  // 58
