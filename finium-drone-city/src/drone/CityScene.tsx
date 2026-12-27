/**
 * CityScene: the standalone Finium drone city. One stationary perspective camera (FixedDroneCamera),
 * every movement comes from the city itself. No text, no UI, no audio.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Atmosphere, CameraRig, PostFX, Stage, shadowSizeFor, type Look, type Quality } from "../three/engine/Stage";
import { DUSK } from "../three/engine/Stage";
import { DRONE, FPS, LOOP, mod, type V3 } from "./core";
import { UrbanDistrict } from "./district";
import { EnvironmentalAnimation } from "./environment";
import { TrafficController } from "./traffic";
import { PedestrianController } from "./people";
import { FinancialInfrastructureNetwork } from "./finance";

/** AtmosphericLighting: late-morning sun from the south-east, porcelain sky, soft lavender-grey haze. */
export const DRONE_LOOK: Look = {
  ...DUSK,
  skyTop: "#DCE3EF",
  skyMid: "#EAEDF4",
  horizon: "#F6F2EC",
  ground: "#C9C7BC",
  fog: "#EBE8EE",
  fogDensity: 0.0026,
  sunColor: "#FFF0DC",
  sunIntensity: 3.3,
  sunDir: [0.5, 0.78, 0.38],
  hemiSky: "#E6E6F2",
  hemiGround: "#A8A396",
  hemiIntensity: 0.62,
  envIntensity: 0.5,
  exposure: 1.0,
  bloom: { intensity: 0.22, threshold: 0.94, smoothing: 0.2, radius: 0.45 },
  ao: { radius: 2.4, intensity: 2.2, falloff: 1.4 },
  saturation: 0.08,
  contrast: 0.16,
};

/** FixedDroneCamera: position, target and field of view never change. */
export const FixedDroneCamera: React.FC = () => <CameraRig position={DRONE.pos} target={DRONE.look} fov={DRONE.fov} />;

export const CityWorld: React.FC<{ t: number; quality: Quality; layers?: { people?: boolean; traffic?: boolean; finance?: boolean; env?: boolean } }> = ({ t, quality, layers = {} }) => {
  const focus: V3 = [-6, 0, -16];
  return (
    <Stage quality={quality} far={1400}>
      <FixedDroneCamera />
      <Atmosphere look={DRONE_LOOK} focus={focus} shadowSize={Math.max(4096, shadowSizeFor(quality))} shadowExtent={120} />
      <UrbanDistrict t={t} />
      {layers.env !== false ? <EnvironmentalAnimation t={t} /> : null}
      {layers.traffic !== false ? <TrafficController t={t} /> : null}
      {layers.people !== false ? <PedestrianController t={t} /> : null}
      {layers.finance !== false ? <FinancialInfrastructureNetwork t={t} /> : null}
      {/* light AO, no depth of field: the whole city stays readable */}
      <PostFX look={DRONE_LOOK} quality={quality} />
    </Stage>
  );
};

export const FiniumDroneCity: React.FC<{ quality: Quality; layers?: Record<string, boolean> }> = ({ quality, layers }) => {
  const frame = useCurrentFrame();
  const t = mod(frame / FPS, LOOP);
  return (
    <AbsoluteFill style={{ background: "#EEEDF2" }}>
      <CityWorld t={t} quality={quality} layers={layers} />
    </AbsoluteFill>
  );
};
/** A single moment of the loop (stills). */
export const FiniumDroneCityStill: React.FC<{ quality: Quality; at: number; layers?: Record<string, boolean> }> = ({ quality, at, layers }) => (
  <AbsoluteFill style={{ background: "#EEEDF2" }}>
    <CityWorld t={mod(at, LOOP)} quality={quality} layers={layers} />
  </AbsoluteFill>
);
