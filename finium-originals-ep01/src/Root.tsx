import React from "react";
import { Composition, Folder } from "remotion";
import { FiniumYourSecondJobEpisode01 } from "./episode01/Film";
import { Ep01AnimTest, TEST_LEN } from "./episode01/AnimTest";
import { Ep01Lineup } from "./episode01/Lineup";
import { StyleSheet } from "./episode01/StyleFrames";

export const RemotionRoot: React.FC = () => (
  <Folder name="FiniumOriginals">
    <Composition id="FiniumYourSecondJobEpisode01" component={FiniumYourSecondJobEpisode01} durationInFrames={1800} fps={30} width={1080} height={1920} defaultProps={{ orient: "v" as const, captions: true, audio: true, from: 0 }} />
    <Composition id="FiniumYourSecondJobEpisode01H" component={FiniumYourSecondJobEpisode01} durationInFrames={1800} fps={30} width={1920} height={1080} defaultProps={{ orient: "h" as const, captions: true, audio: true, from: 0 }} />
    <Composition id="Ep01AnimTest" component={Ep01AnimTest} durationInFrames={TEST_LEN} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: false }} />
    <Composition id="Ep01Lineup" component={Ep01Lineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Ep01StyleFrames" component={StyleSheet} durationInFrames={4} fps={30} width={1080} height={1920} />
  </Folder>
);
