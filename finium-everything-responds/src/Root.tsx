import React from "react";
import { Composition } from "remotion";
import { RespondFilm } from "./respond/Film";

export const RemotionRoot: React.FC = () => (
  <Composition id="FiniumEverythingResponds" component={RespondFilm} durationInFrames={900} fps={60} width={1080} height={1920} defaultProps={{ audio: true }} />
);
