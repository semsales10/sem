import React from "react";
import { Composition, Folder } from "remotion";
import { MonthFilm, MonthCut15, MonthStill } from "./month/Film";

export const RemotionRoot: React.FC = () => (
  <Folder name="FiniumMonth">
    <Composition id="FiniumAMonthOfFinancialLiving" component={MonthFilm} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{ audio: true }} />
    <Composition id="FiniumAMonthOfFinancialLivingLandscape" component={MonthFilm} durationInFrames={900} fps={30} width={1920} height={1080} defaultProps={{ audio: true }} />
    <Composition id="FiniumAMonthOfFinancialLiving15" component={MonthCut15} durationInFrames={450} fps={30} width={1080} height={1920} defaultProps={{ audio: true }} />
    <Composition id="FiniumAMonthStill" component={MonthStill} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ frame: 668 }} />
    <Composition id="FiniumAMonthStillLandscape" component={MonthStill} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ frame: 668 }} />
  </Folder>
);
