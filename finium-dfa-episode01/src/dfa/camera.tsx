/** DFACinematicCamera: keyframed cams, per-format framing, small handheld-free drift, and the Shot wrapper. */
import React from "react";
import { useVideoConfig } from "remotion";
import type { Look, Quality } from "../three/engine/Stage";
import type { Cam } from "../three/engine/project";
import type { V3 } from "../three/engine/math";
import { Shot3D } from "../three/alex/Shot";
import { camTrack, type CK } from "../three/alex/kit";

export const usePortrait = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};
/** A shot camera: landscape keys and portrait keys (each format composed on its own). */
export const cam = (portrait: boolean, land: CK[], port: CK[], t: number, ease = true): Cam => camTrack(portrait ? port : land, t, ease);
/** Static camera helper. */
export const fixed = (pos: V3, look: V3, fov: number): CK[] => [{ t: 0, pos, look, fov }, { t: 1, pos, look, fov }];
/** A slow push from a to b over [t0, t1]. */
export const push = (t0: number, t1: number, a: Omit<CK, "t">, b: Omit<CK, "t">): CK[] => [{ t: t0, ...a }, { t: t1, ...b }];

export const Shot: React.FC<{ cam: Cam; look: Look; focus: V3; quality: Quality; extent?: number; focusRange?: number; bokeh?: number; children: React.ReactNode; fog?: boolean; sunScale?: number }> = ({
  cam: c,
  look,
  focus,
  quality,
  extent = 7,
  focusRange = 2.5,
  bokeh = 1.4,
  children,
  fog = true,
  sunScale,
}) => (
  <Shot3D cam={c} look={look} focus={focus} quality={quality} shadowExtent={extent} focusRange={focusRange} bokeh={bokeh} fog={fog} sunScale={sunScale}>
    {children}
  </Shot3D>
);
