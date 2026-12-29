import React from "react";
import { Composition, Folder } from "remotion";
import { EvolutionFilm, EvolutionCut, EvolutionStill, CUT30, CUT15, cutLen } from "./evolution/Film";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="FiniumNextEvolution">
        <Composition id="FiniumNextEvolutionOfFinance" component={EvolutionFilm} durationInFrames={1800} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: "audio/evolution/mix.wav" as string | null }} />
        <Composition id="FiniumNextEvolutionOfFinanceLandscape" component={EvolutionFilm} durationInFrames={1800} fps={30} width={1920} height={1080} defaultProps={{ captions: true, audio: "audio/evolution/mix.wav" as string | null }} />
        <Composition id="FiniumNextEvolutionOfFinanceUHD" component={EvolutionFilm} durationInFrames={1800} fps={30} width={3840} height={2160} defaultProps={{ captions: false, audio: "audio/evolution/mix.wav" as string | null }} />
        <Composition id="FiniumNextEvolutionCut30" component={EvolutionCut} durationInFrames={cutLen(CUT30)} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: "audio/evolution/cut30.wav" as string | null, ranges: CUT30 }} />
        <Composition id="FiniumNextEvolutionCut15" component={EvolutionCut} durationInFrames={cutLen(CUT15)} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: "audio/evolution/cut15.wav" as string | null, ranges: CUT15 }} />
        <Composition id="FiniumNextEvolutionStill" component={EvolutionStill} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ at: 0, captions: false }} />
        <Composition id="FiniumNextEvolutionStillLandscape" component={EvolutionStill} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ at: 0, captions: false }} />
      </Folder>
    </>
  );
};
