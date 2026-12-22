import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { Quality, Look } from "../engine/Stage";
import type { Cam } from "../engine/project";
import { Shot3D } from "../alex/Shot";
import { font } from "../../film/tokens";
import { mixLook } from "../things/looks";
import { World } from "./world";
import { People, homeState } from "./people";
import { DeskFX, Payments } from "./fx";
import { LIVING, LIVING_COOL, LIVING_WARM } from "./look";
import { FPS, LOOP, loopCam, mod, win, type CamKey } from "./loop";

/** Landscape camera: one closed spline; the last key is the first, so frame 1800 = frame 0 in position and velocity. */
export const CAM_KEYS: CamKey[] = [
  { t: 0, pos: [38, 34, 62], look: [-4, 0.5, -2], fov: 30 },
  { t: 5, pos: [22, 21, 42], look: [-8, 0.8, -5], fov: 31 },
  { t: 9, pos: [4.5, 8.5, 17], look: [-9.5, 1.6, -9], fov: 33 },
  { t: 11.6, pos: [-7.0, 1.75, 1.0], look: [-8.3, 1.6, -10.5], fov: 34 },
  { t: 13.3, pos: [-7.8, 1.75, 0.8], look: [-8.7, 1.6, -10.6], fov: 33 },
  { t: 15.4, pos: [-25.8, 2.05, -4.6], look: [-22.0, 1.35, -11.6], fov: 36 },
  { t: 17.7, pos: [-25.3, 2.05, -4.75], look: [-22.2, 1.35, -11.6], fov: 33 },
  { t: 18.8, pos: [-19.0, 5.5, -2.5], look: [-34.0, 2.5, 6.0], fov: 40 },
  { t: 19.5, pos: [-3.0, 8.0, -1.0], look: [0.0, 1.2, 12.0], fov: 40 },
  { t: 21.2, pos: [1.6, 4.8, 6.0], look: [-4.8, 1.6, 11.6], fov: 37 },
  { t: 23.4, pos: [3.2, 2.5, 13.4], look: [-5.6, 1.55, 12.3], fov: 34 },
  { t: 27, pos: [2.5, 2.25, 12.9], look: [-5.6, 1.6, 12.2], fov: 30 },
  { t: 30.5, pos: [2.1, 2.2, 12.5], look: [-5.6, 1.7, 12.2], fov: 28 },
  { t: 34.5, pos: [2.6, 2.5, 11.4], look: [-5.4, 1.75, 12.4], fov: 31 },
  { t: 38.2, pos: [3.4, 2.6, 14.2], look: [-4.6, 1.5, 14.0], fov: 35 },
  { t: 41.2, pos: [6.0, 2.8, 19.6], look: [-2.2, 1.3, 16.0], fov: 36 },
  { t: 44.6, pos: [0.8, 2.2, 22.6], look: [0.9, 1.1, 16.4], fov: 34 },
  { t: 48.2, pos: [10.5, 2.6, 15.8], look: [2.5, 1.1, 17.3], fov: 36 },
  { t: 51.5, pos: [21, 9, 13], look: [8, 1.0, 19.5], fov: 36 },
  { t: 55.5, pos: [32, 21, 52], look: [-1, 0.5, 4], fov: 31 },
];
/** Portrait (mobile) camera: framed independently — taller frame, subjects kept in the lower part. */
export const CAM_KEYS_PORTRAIT: CamKey[] = [
  { t: 0, pos: [30, 44, 66], look: [2, 0.5, 8], fov: 44 },
  { t: 5, pos: [16, 28, 44], look: [-6, 0.8, 0], fov: 44 },
  { t: 9, pos: [2.5, 11, 18], look: [-8.5, 2.6, -8.5], fov: 46 },
  { t: 11.6, pos: [-5.0, 1.75, 0.8], look: [-8.2, 2.3, -10.6], fov: 50 },
  { t: 13.3, pos: [-5.8, 1.75, 0.6], look: [-8.6, 2.3, -10.6], fov: 50 },
  { t: 15.4, pos: [-25.4, 2.3, -4.5], look: [-22.3, 1.9, -11.6], fov: 50 },
  { t: 17.7, pos: [-25.0, 2.3, -4.7], look: [-22.4, 1.9, -11.6], fov: 48 },
  { t: 18.8, pos: [-19.0, 6.5, -2.5], look: [-34.0, 3.2, 6.0], fov: 52 },
  { t: 19.5, pos: [-3.0, 10.0, -2.0], look: [0.0, 2.2, 12.0], fov: 54 },
  { t: 21.2, pos: [1.2, 5.6, 6.5], look: [-4.8, 2.4, 11.8], fov: 50 },
  { t: 23.4, pos: [2.6, 2.9, 12.6], look: [-5.6, 2.2, 12.2], fov: 50 },
  { t: 27, pos: [2.0, 2.6, 12.3], look: [-5.6, 2.25, 12.2], fov: 46 },
  { t: 30.5, pos: [1.6, 2.55, 12.2], look: [-5.6, 2.35, 12.2], fov: 44 },
  { t: 34.5, pos: [2.0, 2.8, 11.8], look: [-5.4, 2.4, 12.3], fov: 46 },
  { t: 38.2, pos: [3.0, 3.0, 14.2], look: [-4.6, 2.2, 14.2], fov: 52 },
  { t: 41.2, pos: [5.0, 3.2, 20.5], look: [-1.8, 2.1, 16.2], fov: 52 },
  { t: 44.6, pos: [0.8, 2.6, 23.2], look: [0.9, 1.8, 16.4], fov: 48 },
  { t: 48.2, pos: [10.0, 3.0, 15.6], look: [2.5, 1.9, 17.3], fov: 50 },
  { t: 51.5, pos: [21, 11, 12.5], look: [8, 2.0, 19.5], fov: 50 },
  { t: 55.5, pos: [26, 30, 58], look: [1, 0.5, 8], fov: 45 },
];

// Look: warm during the park reunion, slightly cooler at the desk; exactly LIVING at the loop point.
const lookCache = new Map<string, Look>();
export const lookFor = (t: number): Look => {
  const warm = Math.round(16 * win(t, 40.5, 46) * (1 - win(t, 52, 58.5))) / 16;
  const cool = Math.round(16 * 0.8 * win(t, 21, 24) * (1 - win(t, 30, 34))) / 16;
  const key = `${warm}|${cool}`;
  let l = lookCache.get(key);
  if (!l) {
    l = warm > 0 ? mixLook(LIVING, LIVING_WARM, warm) : cool > 0 ? mixLook(LIVING, LIVING_COOL, cool) : LIVING;
    lookCache.set(key, l);
  }
  return l;
};
const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);

/** Gentle porcelain atmosphere fading the top of frame (headline zone) — no text, part of the image. */
const Atmos: React.FC<{ portrait: boolean }> = ({ portrait }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: portrait ? "linear-gradient(to bottom, rgba(240,235,240,0.62) 0%, rgba(240,235,240,0.32) 24%, rgba(240,235,240,0.0) 44%)" : "linear-gradient(to bottom, rgba(240,235,240,0.55) 0%, rgba(240,235,240,0.26) 24%, rgba(240,235,240,0.0) 44%)" }} />
);

export const LivingWorldScene: React.FC<{ quality: Quality; t?: number; overlay?: React.ReactNode }> = ({ quality, t: tOverride, overlay }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const t = tOverride ?? mod(frame / FPS, LOOP);
  const cam = loopCam(portrait ? CAM_KEYS_PORTRAIT : CAM_KEYS, t);
  const d = dist(cam);
  const home = homeState(t);
  return (
    <Shot3D
      cam={cam}
      look={lookFor(t)}
      focus={cam.look}
      quality={quality}
      bokeh={d < 12 ? 0.9 : 0.25}
      focusRange={Math.max(3, d * 0.45)}
      shadowExtent={Math.min(70, Math.max(14, d * 0.9))}
      overlay={
        <>
          <Atmos portrait={portrait} />
          {overlay}
        </>
      }
    >
      <World t={t} laptop={home.laptop} lamp={home.lamp} door={Math.min(1, home.door)} />
      <People t={t} cam={cam} aspect={width / height} />
      <Payments t={t} />
      <DeskFX t={t} />
    </Shot3D>
  );
};

export const FiniumLivingWorldHero: React.FC<{ quality: Quality }> = ({ quality }) => <LivingWorldScene quality={quality} />;
export const FiniumLivingWorldHeroMobile: React.FC<{ quality: Quality }> = ({ quality }) => <LivingWorldScene quality={quality} />;

/** QA only: a stand-in headline and CTA over the hero, to check the calm top zone. Never exported as the hero. */
export const HeadlineOverlay: React.FC = () => {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const s = width / 1920;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: portrait ? height * 0.09 : height * 0.1, pointerEvents: "none" }}>
      <div style={{ fontFamily: font.ui, fontWeight: 600, letterSpacing: -1.5 * s, fontSize: (portrait ? 92 : 76) * s, color: "#2A2440", textAlign: "center", lineHeight: 1.05, maxWidth: portrait ? width * 0.86 : width * 0.62 }}>
        A new way to live financially.
      </div>
      <div style={{ fontFamily: font.ui, fontWeight: 400, fontSize: (portrait ? 40 : 28) * s, color: "#5A5470", marginTop: 18 * s, textAlign: "center", maxWidth: portrait ? width * 0.8 : width * 0.5 }}>
        Everyday money, organized around your life.
      </div>
      <div style={{ marginTop: 30 * s, fontFamily: font.ui, fontWeight: 600, fontSize: (portrait ? 38 : 26) * s, color: "#FFFFFF", background: "#5B48B8", padding: `${16 * s}px ${36 * s}px`, borderRadius: 999 }}>
        Join the waitlist
      </div>
    </AbsoluteFill>
  );
};
export const FiniumLivingWorldHeroPreview: React.FC<{ quality: Quality }> = ({ quality }) => <LivingWorldScene quality={quality} overlay={<HeadlineOverlay />} />;
/** Gate stills: render one moment (seconds) of the hero. */
export const LivingMoment: React.FC<{ quality: Quality; at: number; headline?: boolean }> = ({ quality, at, headline }) => {
  const f = useCurrentFrame();
  return <LivingWorldScene quality={quality} t={mod(at + f / FPS, LOOP)} overlay={headline ? <HeadlineOverlay /> : undefined} />;
};
