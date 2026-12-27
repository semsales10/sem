import React from "react";
import { Composition, Folder } from "remotion";
import { FiniumDroneCity, FiniumDroneCityStill } from "./drone/CityScene";

export const RemotionRoot: React.FC = () => (
  <Folder name="FiniumDroneCity">
    <Composition id="FiniumDroneCity" component={FiniumDroneCity} durationInFrames={2700} fps={30} width={3840} height={2160} defaultProps={{ quality: "final" as const }} />
    <Composition id="FiniumDroneCityHD" component={FiniumDroneCity} durationInFrames={2700} fps={30} width={1920} height={1080} defaultProps={{ quality: "preview" as const }} />
    <Composition id="FiniumDroneCityStill" component={FiniumDroneCityStill} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ quality: "final" as const, at: 55 }} />
    <Composition id="FiniumDroneCityStill4K" component={FiniumDroneCityStill} durationInFrames={1} fps={30} width={3840} height={2160} defaultProps={{ quality: "final" as const, at: 55 }} />
  </Folder>
);
