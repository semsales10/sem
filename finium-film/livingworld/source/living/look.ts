import type { Look } from "../engine/Stage";
import { DUSK } from "../engine/Stage";
import { mixLook } from "../things/looks";

/** Porcelain sky, warm low-morning sun, lavender haze in the distance. */
export const LIVING: Look = {
  ...DUSK,
  skyTop: "#E4DFF0",
  skyMid: "#EEE9F0",
  horizon: "#F5EFE6",
  ground: "#C7CCB6",
  fog: "#EEE8EC",
  fogDensity: 0.0042,
  sunColor: "#FFE6C8",
  sunIntensity: 4.3,
  sunDir: [-0.55, 0.62, 0.55],
  hemiSky: "#E6E2F2",
  hemiGround: "#9C9A86",
  hemiIntensity: 0.85,
  envIntensity: 0.7,
  exposure: 1.0,
  bloom: { intensity: 0.28, threshold: 0.92, smoothing: 0.2, radius: 0.5 },
  ao: { radius: 2.0, intensity: 2.0, falloff: 1.2 },
  saturation: 0.1,
  contrast: 0.13,
};
/** Life-in-the-park warmth (scene 5); returns to LIVING by the loop point. */
export const LIVING_WARM: Look = { ...LIVING, sunColor: "#FFD3A0", sunIntensity: 4.1, hemiSky: "#F0E2D6", horizon: "#F8E6D2", saturation: 0.1, sunDir: [-0.6, 0.5, 0.62] };
/** Slightly cooler, flatter for the desk burden scene. */
export const LIVING_COOL: Look = { ...LIVING, sunColor: "#F2F0EE", sunIntensity: 3.2, hemiSky: "#DDE0EE", saturation: -0.04 };
export const lookAt = (warm: number, cool: number) => (warm > 0 ? mixLook(LIVING, LIVING_WARM, warm) : cool > 0 ? mixLook(LIVING, LIVING_COOL, cool) : LIVING);
