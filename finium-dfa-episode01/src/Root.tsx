import React from "react";
import { Composition, Folder } from "remotion";
import { FiniumDFAEpisode01 } from "./dfa/Film";
import { DFASheets } from "./dfa/Sheets";

// FINIUM ORIGINALS · The Department of Financial Administration · S01E01 · 60 s · 30 fps · 1800 frames.
const props = { quality: "preview" as const, captions: true, audio: true, overlayOnly: false };
export const RemotionRoot: React.FC = () => (
  <Folder name="FiniumDFA">
    <Composition id="FiniumDFAEpisode01" component={FiniumDFAEpisode01} durationInFrames={1800} fps={30} width={1080} height={1920} defaultProps={props} />
    <Composition id="FiniumDFAEpisode01Landscape" component={FiniumDFAEpisode01} durationInFrames={1800} fps={30} width={1920} height={1080} defaultProps={props} />
    <Composition id="FiniumDFAEpisode01Landscape4K" component={FiniumDFAEpisode01} durationInFrames={1800} fps={30} width={3840} height={2160} defaultProps={{ ...props, quality: "final" as const }} />
    <Composition id="DFASheets" component={DFASheets} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{ sheet: "turnMartin" as const, quality: "preview" as const }} />
  </Folder>
);
