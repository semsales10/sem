/**
 * FiniumDFAEpisode01: "The Department of Financial Administration", S01E01 "The Job You Never Applied For".
 * One component for 9:16 (primary) and 16:9; every shot composes its own camera per format.
 * Props: quality, captions (burn-in), audio, overlayOnly (captions-only alpha pass), at (fixed time for stills).
 */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import type { Quality } from "../three/engine/Stage";
import { FPS, shotAt, type ShotId } from "./timeline";
import { S01, S02, S03, S05, S08, S09, S10a, type SP } from "./shots_office";
import { S04 } from "./shots_ext";
import { S06 } from "./shots_hall";
import { S07 } from "./shots_chamber";
import { S10b, S11 } from "./shots_home";
import { Captions, DFAEndCard, Disclosure, EpisodeTitle } from "./overlay";
import { BEAT } from "./timeline";

const S10: React.FC<SP> = (p) => (p.t < BEAT.matchCut ? <S10a {...p} /> : <S10b {...p} />);
const RENDER: Record<ShotId, React.FC<SP> | null> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10, s11: S11, s12: S11 };

export type DFAProps = { quality?: Quality; captions?: boolean; audio?: boolean; overlayOnly?: boolean; at?: number; mix?: string };
export const FiniumDFAEpisode01: React.FC<DFAProps> = ({ quality = "preview", captions = true, audio = true, overlayOnly = false, at, mix = "audio/dfa/mix.wav" }) => {
  const frame = useCurrentFrame();
  const f = at !== undefined ? Math.round(at * FPS) : frame;
  const t = f / FPS;
  const id = shotAt(f);
  const Shot = RENDER[id];
  if (overlayOnly) {
    // full-resolution graphics pass (alpha): titles, disclosure, end card and optional captions
    return (
      <AbsoluteFill>
        <Disclosure t={t} />
        <EpisodeTitle t={t} />
        <DFAEndCard t={t} a={BEAT.endCard} />
        {captions ? <Captions t={t} /> : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#14181C" }}>
      {Shot && t < BEAT.endCard + 0.6 ? <Shot t={t} quality={quality} /> : null}
      <Disclosure t={t} />
      <EpisodeTitle t={t} />
      <DFAEndCard t={t} a={BEAT.endCard} />
      {captions ? <Captions t={t} /> : null}
      {audio && at === undefined ? <Audio src={staticFile(mix)} /> : null}
    </AbsoluteFill>
  );
};
