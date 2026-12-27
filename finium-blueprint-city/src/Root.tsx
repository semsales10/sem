import React from "react";
import { Composition, Folder } from "remotion";
import { FiniumLivingBlueprintCity, FiniumLivingBlueprintCityStill } from "./blueprint/BlueprintCity";

// 60 s seamless loop · 30 fps · 1800 frames · no audio.
export const RemotionRoot: React.FC = () => (
  <Folder name="FiniumLivingBlueprintCity">
    <Composition id="FiniumLivingBlueprintCity" component={FiniumLivingBlueprintCity} durationInFrames={1800} fps={30} width={3840} height={2160} defaultProps={{ variant: "wide" as const }} />
    <Composition id="FiniumLivingBlueprintCityHD" component={FiniumLivingBlueprintCity} durationInFrames={1800} fps={30} width={1920} height={1080} defaultProps={{ variant: "wide" as const }} />
    <Composition id="FiniumLivingBlueprintCityVertical" component={FiniumLivingBlueprintCity} durationInFrames={1800} fps={30} width={1080} height={1920} defaultProps={{ variant: "tall" as const }} />
    <Composition id="FiniumLivingBlueprintCityStill" component={FiniumLivingBlueprintCityStill} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ variant: "wide" as const, at: 13.6 }} />
    <Composition id="FiniumLivingBlueprintCityStill4K" component={FiniumLivingBlueprintCityStill} durationInFrames={1} fps={30} width={3840} height={2160} defaultProps={{ variant: "wide" as const, at: 13.6 }} />
    <Composition id="FiniumLivingBlueprintCityStillVertical" component={FiniumLivingBlueprintCityStill} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "tall" as const, at: 13.6 }} />
  </Folder>
);
