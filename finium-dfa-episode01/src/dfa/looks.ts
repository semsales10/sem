/** DFALightingSystem: one Look per environment, all within the episode palette. */
import type { Look } from "../three/engine/Stage";
import { DUSK } from "../three/engine/Stage";

const base: Look = { ...DUSK, bloom: { intensity: 0.45, threshold: 0.9, smoothing: 0.2, radius: 0.55 }, ao: { radius: 1.2, intensity: 2.0, falloff: 1.0 } };

/** HQ exterior: flat overcast, limestone and moss, cool and tired. */
export const L_EXT: Look = {
  ...base,
  skyTop: "#8E989F",
  skyMid: "#B3B8B8",
  horizon: "#CFCDC4",
  ground: "#8F8D85",
  fog: "#BFC0BA",
  fogDensity: 0.006,
  sunColor: "#ECE9E2",
  sunIntensity: 2.3,
  sunDir: [-0.35, 0.8, 0.5],
  hemiSky: "#C9CDCF",
  hemiGround: "#77756C",
  hemiIntensity: 1.0,
  envIntensity: 0.4,
  saturation: -0.1,
  contrast: 0.16,
};
/** Interview office: cool window light through blinds + a warm green-shaded lamp. */
export const L_OFFICE: Look = {
  ...base,
  skyTop: "#AEB9C0",
  skyMid: "#C8CFD0",
  horizon: "#DAD8CF",
  ground: "#6F6A60",
  fog: "#B8B9B0",
  fogDensity: 0.004,
  sunColor: "#F1EFE6",
  sunIntensity: 3.0,
  sunDir: [-0.85, 0.42, 0.22],
  hemiSky: "#B9C2BE",
  hemiGround: "#6E6456",
  hemiIntensity: 0.85,
  envIntensity: 0.35,
  saturation: -0.08,
  contrast: 0.12,
};
/** Administration hall: fluorescent, green-gray. */
export const L_HALL: Look = { ...L_OFFICE, sunColor: "#E9EEE6", sunIntensity: 2.2, sunDir: [0.25, 0.9, 0.35], hemiSky: "#C3CCC4", hemiGround: "#6A6A5E", hemiIntensity: 1.05, fogDensity: 0.003, fog: "#AEB3AA", saturation: -0.08, contrast: 0.16 };
/** Processing chamber: skylight shafts, dusty, large. */
export const L_CHAMBER: Look = { ...L_OFFICE, sunColor: "#EFEDE4", sunIntensity: 2.8, sunDir: [0.3, 0.85, -0.4], hemiSky: "#AFB8B6", hemiGround: "#5E5A50", hemiIntensity: 0.95, fogDensity: 0.022, fog: "#9EA4A0", bloom: { intensity: 0.6, threshold: 0.85, smoothing: 0.25, radius: 0.7 }, saturation: -0.12 };
/** Home, evening: warm practicals, the one warm place in the film. */
export const L_HOME: Look = {
  ...base,
  skyTop: "#1E2638",
  skyMid: "#33405A",
  horizon: "#6A6A80",
  ground: "#3A3430",
  fog: "#4A4440",
  fogDensity: 0.002,
  sunColor: "#FFC98F",
  sunIntensity: 2.4,
  sunDir: [0.55, 0.75, 0.4],
  hemiSky: "#FFDDB4",
  hemiGround: "#6A4E3A",
  hemiIntensity: 0.85,
  envIntensity: 0.4,
  bloom: { intensity: 0.7, threshold: 0.82, smoothing: 0.25, radius: 0.65 },
  saturation: 0.06,
  contrast: 0.1,
};
