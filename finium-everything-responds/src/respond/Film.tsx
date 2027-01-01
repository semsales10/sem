import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { font } from "../film/tokens";
import { Wordmark } from "../film/components/brand";
import { ease, mix, p } from "../film/motion";
import { C, Screen, TRIGGER } from "./Screen";

/**
 * FINIUM — Everything responds. 15 s, 1080×1920, 60 fps.
 * A CSS-3D smartphone (extruded body, glass, moving reflections) inside one preserve-3d scene, so typography can pass
 * physically behind and in front of it. All motion is keyframed with Catmull-Rom curves (continuous velocity, no stops).
 */

import { xform, PHONE_SCALE, projectScreen } from "./motion";
import { Img } from "remotion";
// ------------------------------------------------------------------ the phone
const W = 424, H = 880, R = 66, T = 34, SW = 396, SH = 852, SR = 50; // body, thickness, screen
const LAYERS = 17;
const Phone: React.FC<{ f: number; ry: number }> = ({ f, ry }) => {
  const light = Math.cos(((ry - 25) * Math.PI) / 180); // key light from the upper left
  const sheen = 50 - ry * 2.2;
  return (
    <div style={{ position: "absolute", left: -W / 2, top: -H / 2, width: W, height: H, transformStyle: "preserve-3d" }}>
      {/* extruded titanium body */}
      {Array.from({ length: LAYERS }, (_, i) => {
        const z = -T / 2 + (i / (LAYERS - 1)) * T; const band = 0.5 + 0.5 * Math.sin((i / (LAYERS - 1)) * Math.PI);
        const l = Math.round(150 + 60 * band * (0.6 + 0.4 * light));
        return <div key={i} style={{ position: "absolute", inset: 0, borderRadius: R, transform: `translateZ(${z}px)`, background: `linear-gradient(${100 + ry}deg, rgb(${l - 40},${l - 36},${l - 28}) 0%, rgb(${l + 30},${l + 32},${l + 36}) 45%, rgb(${l - 50},${l - 46},${l - 40}) 100%)` }} />;
      })}
      {/* back glass (seen when rotated away) */}
      <div style={{ position: "absolute", inset: 3, borderRadius: R - 3, transform: `translateZ(${-T / 2 - 0.5}px) rotateY(180deg)`, background: "linear-gradient(150deg,#E6E8EE,#C9CDD6)", backfaceVisibility: "hidden" }} />
      {/* front: black bezel + live screen */}
      <div style={{ position: "absolute", inset: 0, borderRadius: R, transform: `translateZ(${T / 2 + 0.5}px)`, background: "#0A0B0F", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.10)" }}>
        <div style={{ position: "absolute", left: (W - SW) / 2, top: (H - SH) / 2, width: SW, height: SH, borderRadius: SR, overflow: "hidden" }}>
          <div style={{ width: 400, height: 866, transform: `scale(${SW / 400})`, transformOrigin: "0 0" }}><Screen f={f} /></div>
          {/* dynamic island */}
          <div style={{ position: "absolute", top: 12, left: SW / 2 - 56, width: 112, height: 32, borderRadius: 16, background: "#000" }} />
          {/* glass reflections move with the rotation */}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(118deg, rgba(255,255,255,0) ${sheen - 22}%, rgba(255,255,255,0.16) ${sheen - 4}%, rgba(255,255,255,0.05) ${sheen + 6}%, rgba(255,255,255,0) ${sheen + 24}%)`, mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,${0.05 + 0.04 * light}) 0%, rgba(255,255,255,0) 18%)` }} />
        </div>
      </div>
      {/* side buttons */}
      <div style={{ position: "absolute", left: -3, top: 210, width: 4, height: 64, borderRadius: 2, background: "#9EA3AD", transform: `translateZ(0px)` }} />
      <div style={{ position: "absolute", right: -3, top: 250, width: 4, height: 100, borderRadius: 2, background: "#9EA3AD" }} />
    </div>
  );
};

/** Only the live screen, placed exactly where the rendered phone's display glass is. */
const ScreenFace: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: -SW / 2, top: -SH / 2, width: SW, height: SH, borderRadius: SR, overflow: "hidden", transform: `translateZ(${T / 2 + 0.7}px)` }}>
    <div style={{ width: 400, height: 866, transform: `scale(${SW / 400})`, transformOrigin: "0 0" }}><Screen f={f} /></div>
    <div style={{ position: "absolute", top: 12, left: SW / 2 - 56, width: 112, height: 32, borderRadius: 16, background: "#000" }} />
  </div>
);
const Scene3D: React.FC<{ cy: number; cs: number; children: React.ReactNode }> = ({ cy, cs, children }) => (
  <div style={{ position: "absolute", inset: 0, perspective: 2600, perspectiveOrigin: "50% 45%" }}>
    <div style={{ position: "absolute", left: 540, top: 900, transformStyle: "preserve-3d", transform: `translateY(${cy}px) scale(${cs})` }}>{children}</div>
  </div>
);

// ------------------------------------------------------------------ kinetic type
const Word: React.FC<{ text: string; size: number; color?: string; weight?: number; style?: React.CSSProperties; tracking?: string }> = ({ text, size, color = "#0E1220", weight = 600, style, tracking = "-0.055em" }) => (
  <div style={{ position: "absolute", whiteSpace: "nowrap", fontFamily: font.display, fontWeight: weight, fontSize: size, letterSpacing: tracking, lineHeight: 1, color, ...style }}>{text}</div>
);
/** Per-letter reveal: rise with blur, staggered. */
const Letters: React.FC<{ text: string; f: number; at: number; stagger?: number }> = ({ text, f, at, stagger = 2 }) => (
  <>{text.split("").map((ch, i) => { const t = p(f, at + i * stagger, 30); return <span key={i} style={{ display: "inline-block", opacity: t, transform: `translateY(${(1 - t) * 0.35}em)`, filter: `blur(${(1 - t) * 8}px)`, whiteSpace: "pre" }}>{ch}</span>; })}</>
);

// ------------------------------------------------------------------ film
export const RespondFilm: React.FC<{ audio?: boolean; photoreal?: boolean }> = ({ audio = true, photoreal = true }) => {
  const f = useCurrentFrame();
  const X = xform(f); const { ry, rx, rz, x, y, z, cs, cy } = X; const S = PHONE_SCALE;

  // typography timings (60 fps)
  const lc = p(f, 18, 60) * (1 - p(f, 148, 28, ease.in));          // "Life changes." behind
  const lcX = mix(260, -330, p(f, 0, 240, (t) => t));
  const words = ["Your", "income", "increases."];
  const er = p(f, 372, 40) * (1 - p(f, 590, 30, ease.in));         // "Everything responds."
  const fl = p(f, 604, 40) * (1 - p(f, 774, 24, ease.in));         // "Your financial life." behind
  const wo = p(f, 624, 40) * (1 - p(f, 780, 24, ease.in));         // "Working as one." in front
  const end = p(f, 800, 50);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(ellipse 90% 60% at 50% 38%, #FFFFFF 0%, #F3F4F8 55%, #E4E7EE 100%)" }}>
      {/* studio floor light */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 18% at 50% 88%, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)" }} />
      <Scene3D cy={cy} cs={cs}>
          {/* contact shadow on the floor */}
          <div style={{ position: "absolute", left: -260 - x * 0.1, top: 600, width: 520, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(14,18,32,0.28), rgba(14,18,32,0) 70%)", filter: "blur(10px)", transform: `translateX(${x * 0.9}px) translateZ(-300px) scale(${1.35 - z / 900})`, opacity: 0.8 - z / 900 }} />

          {/* BEHIND the phone */}
          <div style={{ position: "absolute", transform: `translateZ(-420px) translateX(${lcX}px) translateY(-140px)`, opacity: lc }}>
            <Word text="Life changes." size={260} style={{ left: -520, top: -130 }} />
          </div>
          <div style={{ position: "absolute", transform: `translateZ(-420px) translateX(${mix(140, -90, p(f, 600, 200, (t) => t))}px) translateY(-640px)`, opacity: fl }}>
            <div style={{ position: "absolute", left: -700, width: 1400, top: -70, textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: 150, letterSpacing: "-0.055em", lineHeight: 1, color: "#0E1220", whiteSpace: "nowrap" }}>Your financial life.</div>
          </div>

      </Scene3D>
      {photoreal ? (
        <>
          {/* photoreal phone body, rendered in Blender with the same camera and motion (blender/phone.py) */}
          <Img src={staticFile(`respond/phone/phone_${String(f).padStart(4, "0")}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
          <Scene3D cy={cy} cs={cs}>
            <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${S})` }}>
              <ScreenFace f={f} />
            </div>
          </Scene3D>
          {/* the rendered display glass: its reflections sit over the live screen */}
          <Img src={staticFile(`respond/phone/phone_${String(f).padStart(4, "0")}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "screen", opacity: 0.55, clipPath: `polygon(${projectScreen(f).map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(",")})` }} />
        </>
      ) : (
        <Scene3D cy={cy} cs={cs}>
          {/* THE PHONE */}
          <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${S})` }}>
            <Phone f={f} ry={ry} />
          </div>

        </Scene3D>
      )}
      <Scene3D cy={cy} cs={cs}>
          {/* IN FRONT of the phone */}
          {words.map((w, i) => {
            const st = 176 + i * 22; const tr = p(f, st + 34, 80, ease.inOut);
            const appear = p(f, st, 30);
            const startX = [-250, -60, 120][i], startY = [-620, -470, -320][i];
            const endX = 0, endY = -275; // the income card on the screen
            const gone = p(f, TRIGGER - 24 + i * 8, 18);
            return (
              <div key={w} style={{ position: "absolute", transform: `translate3d(${mix(startX, endX, tr)}px, ${mix(startY, endY, tr)}px, ${mix(380, 40, tr)}px) scale(${mix(1, 0.16, tr)})`, opacity: appear * (1 - gone) }}>
                <Word text={w} size={150} color={i === 1 ? C.blue : "#0E1220"} style={{ transform: "translate(-50%,-50%)" }} />
              </div>
            );
          })}
          <div style={{ position: "absolute", transform: `translateZ(260px) translateY(${(230 - 900 - cy) / (cs * 1.111) - 110 + (1 - er) * 30}px)`, opacity: er }}>
            <div style={{ position: "absolute", left: -480, width: 960, textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: 108, letterSpacing: "-0.055em", lineHeight: 1.0, color: "#0E1220", whiteSpace: "nowrap" }}>
              <div><Letters text="Everything" f={f} at={372} /></div><div style={{ color: C.blue }}><Letters text="responds." f={f} at={392} /></div>
            </div>
          </div>
          <div style={{ position: "absolute", transform: `translateZ(360px) translateX(${mix(-110, 70, p(f, 620, 180, (t) => t))}px) translateY(430px)`, opacity: wo }}>
            <div style={{ position: "absolute", left: -600, width: 1200, top: -56, textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: 112, letterSpacing: "-0.055em", lineHeight: 1, color: C.blue, whiteSpace: "nowrap" }}>Working as one.</div>
          </div>
      </Scene3D>

      {/* end card: logo above, tagline below the settled phone */}
      <div style={{ position: "absolute", top: 150, width: "100%", display: "flex", justifyContent: "center", opacity: end, transform: `translateY(${(1 - end) * -20}px)` }}>
        <Wordmark size={92} color="#0E1220" markBg={C.blue} markFg="#FFFFFF" letters={"finium".split("").map((_, i) => p(f, 806 + i * 3, 24))} mark={p(f, 800, 26)} />
      </div>
      <div style={{ position: "absolute", top: 1640, width: "100%", textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: 64, letterSpacing: "-0.045em", color: "#0E1220" }}>
        <Letters text="Let your money " f={f} at={826} stagger={1.5} /><span style={{ color: C.blue }}><Letters text="work for you." f={f} at={846} stagger={1.5} /></span>
      </div>
      {/* persistent, legible disclosure */}
      <div style={{ position: "absolute", bottom: 54, width: "100%", textAlign: "center", fontFamily: font.ui, fontSize: 24, color: "rgba(14,18,32,0.5)", opacity: p(f, 10, 30) }}>Illustrative preview · Finium Personal is in development</div>
      {audio && <Audio src={staticFile("audio/respond/mix.wav")} />}
    </AbsoluteFill>
  );
};
