/**
 * Shared constants for the Finium drone city. One stationary camera, one 90 s choreography.
 * Every motion is a pure function of t = (frame / FPS) mod LOOP, so any frame renders identically
 * on any worker, and frame LOOP·FPS equals frame 0 (seamless loop).
 */
import type { V3 } from "../three/engine/math";

export const FPS = 30;
export const LOOP = 90;
export const FRAMES = LOOP * FPS;
export const TAU = Math.PI * 2;
export const mod = (x: number, m: number) => ((x % m) + m) % m;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
/** 0..1 window on the loop with soft edges; wrap-aware. */
export const span = (t: number, a: number, b: number, fade = 0.4) => {
  const d = mod(t - a, LOOP), len = mod(b - a, LOOP);
  if (d > len) return 0;
  return Math.min(smooth(d / fade), smooth((len - d) / fade));
};
/** Seconds since event time e (wrap-aware), in [-LOOP/2, LOOP/2). */
export const since = (t: number, e: number) => mod(t - e + LOOP / 2, LOOP) - LOOP / 2;
/** Periodic sine whose period divides the loop (cycles per loop must be an integer). */
export const psin = (t: number, cycles: number, ph = 0) => Math.sin((t / LOOP) * cycles * TAU + ph);

/** Finium brand palette + supporting environmental colours. Lavender is reserved for the financial layer. */
export const C = {
  porcelain: "#F8F7FB", lavSoft: "#E9E3F6", lav: "#9179CB", lavDeep: "#6F58AE", charcoal: "#292436", slate: "#817B8C",
  cream: "#EFE6D3", sandstone: "#DCC7A4", stone: "#D3CABA", stoneDark: "#A89F91", concrete: "#CFC9C0", concreteWarm: "#D8CFC2",
  sage: "#A3B59A", sageDeep: "#7C9474", navy: "#46506B", paleBlue: "#C9D6E3", terracotta: "#C08066", wood: "#B48A64", woodDark: "#7A5A44",
  softGray: "#BDBAC0", asphalt: "#6B6A70", asphaltLight: "#7B7A80", paver: "#D7D0C5", curb: "#C3BBAF", grass: "#9DB38B", grassDeep: "#87A077",
  glass: "#6E7E96", frame: "#3B3B46", frameLight: "#F2EEE6", warmLight: "#FFDDB0",
};

// ----------------------------------------------------------------------------- the district grid (metres)
/** Street centre lines. E–W streets run along X at these z; N–S avenues run along Z at these x. */
export const ZE = [70, 26, -18, -62, -106, -150, -194, -238];
export const XN = [-204, -156, -108, -60, -12, 36, 84, 132, 180];
export const STREET_W = 14; // 8 m carriageway (two 4 m lanes) + 3 m sidewalks
export const ROAD_HALF = 4;
export const WALK = 3;
export const LANE = 2; // lane centre offset from the street centre line

export type Block = { i: number; j: number; x0: number; x1: number; z0: number; z1: number; cx: number; cz: number };
/** Block (i, j): between avenues XN[i] and XN[i+1], and streets ZE[j+1] (north) and ZE[j] (south). */
export const block = (i: number, j: number): Block => {
  const x0 = XN[i] + STREET_W / 2, x1 = XN[i + 1] - STREET_W / 2, z1 = ZE[j] - STREET_W / 2, z0 = ZE[j + 1] + STREET_W / 2;
  return { i, j, x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
};

/** The one camera. A stationary drone hovering south-east of Market Street, looking down ~27° across the city. */
export const DRONE = { pos: [29, 48.5, 80] as V3, look: [-14, 4, -30] as V3, fov: 46 };

export type { V3 };
