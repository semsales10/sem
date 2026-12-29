import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, font } from "./theme";
import { SCENES, SceneId, TOTAL, captionChunks } from "./timeline";
import { S01, S02, S03, S04, S05 } from "./scenesA";
import { S06, S07, S08, S09, S10, S11 } from "./scenesB";
import { useLayout, p, vh } from "./kit";

const COMP: Record<SceneId, React.FC> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10, s11: S11 };
export type EvoProps = { captions: boolean; audio: string | null };

const Captions: React.FC<{ offset?: number; ranges?: [number, number][] }> = ({ ranges }) => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u;
  // map cut-local frame → master frame
  let mf = f;
  if (ranges) { let acc = 0; mf = -1; for (const [a, b] of ranges) { if (f < acc + (b - a)) { mf = a + (f - acc); break; } acc += b - a; } }
  const c = captionChunks().find((x) => mf >= x.from && mf < x.to);
  if (!c) return null;
  const t = Math.min(p(mf, c.from, 5), 1 - p(mf, c.to - 5, 5));
  return (
    <div style={{ position: "absolute", left: 0, width: L.W, top: L.H - vh(L, 330, 170) * u, display: "flex", justifyContent: "center", opacity: t }}>
      <div style={{ maxWidth: L.W * 0.84, padding: `${10 * u}px ${22 * u}px`, borderRadius: 14 * u, background: "rgba(16,19,29,0.72)", color: C.porcelain, fontFamily: font.ui, fontWeight: 500, fontSize: vh(L, 40, 36) * u, lineHeight: 1.25, textAlign: "center" }}>{c.text}</div>
    </div>
  );
};

/** Master: the eleven scenes on the brief's frame boundaries. */
export const EvolutionFilm: React.FC<EvoProps> = ({ captions, audio }) => (
  <AbsoluteFill style={{ background: C.midnight }}>
    {(Object.keys(SCENES) as SceneId[]).map((k) => {
      const [a, b] = SCENES[k]; const S = COMP[k];
      return <Sequence key={k} from={a} durationInFrames={b - a} name={k}><S /></Sequence>;
    })}
    {captions && <Captions />}
    {audio && <Audio src={staticFile(audio)} />}
  </AbsoluteFill>
);
export const EVO_TOTAL = TOTAL;

/** Cut-downs: whole scenes taken from the master so every line of narration stays intact. */
export const CUT30: [number, number][] = [[0, 180], [720, 870], [870, 1050], [1410, 1560], [1560, 1680], [1680, 1800]];
export const CUT15: [number, number][] = [[870, 1050], [1410, 1560], [1680, 1800]];
export const cutLen = (r: [number, number][]) => r.reduce((s, [a, b]) => s + b - a, 0);
export const EvolutionCut: React.FC<EvoProps & { ranges: [number, number][] }> = ({ captions, audio, ranges }) => {
  let acc = 0;
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      {ranges.map(([a, b], i) => {
        const k = (Object.keys(SCENES) as SceneId[]).find((s) => SCENES[s][0] === a)!; const S = COMP[k];
        const from = acc; acc += b - a;
        return <Sequence key={i} from={from} durationInFrames={b - a} name={k}><S /></Sequence>;
      })}
      {captions && <Captions ranges={ranges} />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};

/** Single-frame still of the master at any frame (thumbnail, promotional stills). */
export const EvolutionStill: React.FC<{ at: number; captions: boolean }> = ({ at }) => {
  const k = (Object.keys(SCENES) as SceneId[]).find((s) => at >= SCENES[s][0] && at < SCENES[s][1])!; const S = COMP[k];
  return <AbsoluteFill style={{ background: C.midnight }}><Sequence from={-(at - SCENES[k][0])}><S /></Sequence></AbsoluteFill>;
};
