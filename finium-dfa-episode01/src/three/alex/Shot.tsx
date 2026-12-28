import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Atmosphere, CameraRig, PostFX, Stage, shadowSizeFor, type Look, type Quality } from "../engine/Stage";
import { portraitize, project, type Cam } from "../engine/project";
import type { V3 } from "../engine/math";
import { font } from "../../film/tokens";

export const useFormat = () => {
  const { width, height } = useVideoConfig();
  return { portrait: height > width, width, height };
};
export const pickCam = (cam: Cam, portrait: boolean, portraitCam?: Cam) => (portrait ? (portraitCam ?? portraitize(cam)) : cam);

export type Label = { p: V3; text: string; sub?: string; o?: number; tone?: "fin" | "neutral" | "warn" | "ok" | "block"; dy?: number };

const TONES = {
  fin: { bg: "rgba(245,242,255,0.94)", fg: "#2B2550", dot: "#7A64E6" },
  neutral: { bg: "rgba(244,241,234,0.92)", fg: "#2E2B29", dot: "#8A8680" },
  warn: { bg: "rgba(255,244,230,0.95)", fg: "#5A3A14", dot: "#D98A3D" },
  ok: { bg: "rgba(236,248,242,0.95)", fg: "#1E4A3A", dot: "#3E9C7A" },
  block: { bg: "rgba(255,236,234,0.95)", fg: "#5A1E1A", dot: "#E0566A" },
};

/** Labels pinned to 3D points (projected each frame with the shot camera). */
export const Labels: React.FC<{ labels: Label[]; cam: Cam }> = ({ labels, cam }) => {
  const { width, height, portrait } = useFormat();
  const s = portrait ? 1.0 : 0.9;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {labels.map((l, i) => {
        const q = project(l.p, cam, width, height);
        const o = l.o ?? 1;
        if (!q.visible || o < 0.01) return null;
        const tn = TONES[l.tone ?? "fin"];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.min(width * (portrait ? 0.8 : 0.88), Math.max(width * (portrait ? 0.2 : 0.12), q.x)),
              top: q.y + (l.dy ?? 0),
              transform: `translate(-50%, -100%) translateY(${(1 - o) * 10}px)`,
              opacity: o,
              background: tn.bg,
              color: tn.fg,
              borderRadius: 14 * s,
              padding: `${9 * s}px ${16 * s}px`,
              fontFamily: font.ui,
              fontSize: 26 * s,
              fontWeight: 650,
              whiteSpace: "nowrap",
              boxShadow: "0 10px 30px -12px rgba(0,0,0,0.45)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              lineHeight: 1.2,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
              <span style={{ width: 10 * s, height: 10 * s, borderRadius: 99, background: tn.dot }} />
              {l.text}
            </span>
            {l.sub ? <span style={{ fontSize: 21 * s, fontWeight: 550, opacity: 0.75 }}>{l.sub}</span> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** A 3D shot: stage, camera, sun/sky, post chain, then any 2D overlay on top. */
export const Shot3D: React.FC<{
  cam: Cam;
  look: Look;
  focus: V3;
  quality?: Quality;
  fog?: boolean;
  shadowExtent?: number;
  bokeh?: number;
  focusRange?: number;
  sunScale?: number;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}> = ({ cam, look, focus, quality = "preview", fog = true, shadowExtent = 22, bokeh = 2.0, focusRange = 6, sunScale = 1, overlay, children }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Stage quality={quality}>
      <CameraRig position={cam.pos} target={cam.look} fov={cam.fov} />
      <Atmosphere look={look} focus={[focus[0], 0, focus[2]]} shadowSize={shadowSizeFor(quality)} shadowExtent={shadowExtent} fog={fog} sunScale={sunScale} />
      {children}
      <PostFX look={look} quality={quality} focus={focus} bokeh={bokeh} focusRange={focusRange} />
    </Stage>
    {overlay}
  </AbsoluteFill>
);
