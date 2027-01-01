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

// ------------------------------------------------------------------ smooth keyframes
type Key = [number, number];
const curve = (keys: Key[]) => (f: number) => {
  if (f <= keys[0][0]) return keys[0][1];
  const n = keys.length; if (f >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (f > keys[i + 1][0]) i++;
  const [t0, p0] = keys[i], [t1, p1] = keys[i + 1];
  const m = (j: number) => (j <= 0 || j >= n - 1 ? 0 : (keys[j + 1][1] - keys[j - 1][1]) / (keys[j + 1][0] - keys[j - 1][0]));
  const h = t1 - t0, s = (f - t0) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * h * m(i) + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * h * m(i + 1);
};
// phone
const rotY = curve([[0, -62], [170, -16], [360, -9], [470, 4], [600, 11], [700, 2], [790, -7], [900, -5]]);
const rotX = curve([[0, 10], [170, 4], [360, 2], [600, 4], [790, 1], [900, 2]]);
const rotZ = curve([[0, 6], [170, -1.5], [360, 0], [600, -2], [790, 1], [900, 0]]);
const posX = curve([[0, 520], [170, 40], [360, 0], [600, -20], [700, 0], [900, 0]]);
const posY = curve([[0, 120], [170, 10], [360, 0], [600, 0], [790, 30], [900, 70]]);
const posZ = curve([[0, -260], [170, 0], [600, 0], [700, 160], [790, 120], [900, 0]]);
// camera
const camS = curve([[0, 0.9], [170, 0.98], [360, 1.0], [470, 1.1], [600, 1.2], [700, 1.08], [790, 1.0], [900, 0.97]]);
const camY = curve([[0, 0], [360, 0], [470, 30], [600, 60], [700, -20], [790, 0], [900, 0]]);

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

// ------------------------------------------------------------------ kinetic type
const Word: React.FC<{ text: string; size: number; color?: string; weight?: number; style?: React.CSSProperties; tracking?: string }> = ({ text, size, color = "#0E1220", weight = 600, style, tracking = "-0.055em" }) => (
  <div style={{ position: "absolute", whiteSpace: "nowrap", fontFamily: font.display, fontWeight: weight, fontSize: size, letterSpacing: tracking, lineHeight: 1, color, ...style }}>{text}</div>
);
/** Per-letter reveal: rise with blur, staggered. */
const Letters: React.FC<{ text: string; f: number; at: number; stagger?: number }> = ({ text, f, at, stagger = 2 }) => (
  <>{text.split("").map((ch, i) => { const t = p(f, at + i * stagger, 30); return <span key={i} style={{ display: "inline-block", opacity: t, transform: `translateY(${(1 - t) * 0.35}em)`, filter: `blur(${(1 - t) * 8}px)`, whiteSpace: "pre" }}>{ch}</span>; })}</>
);

// ------------------------------------------------------------------ film
export const RespondFilm: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const f = useCurrentFrame();
  const float = Math.sin(f / 95) * 7, floatR = Math.sin(f / 130) * 0.8;
  const ry = rotY(f), rx = rotX(f) + floatR * 0.5, rz = rotZ(f), x = posX(f), y = posY(f) + float, z = posZ(f);
  const cs = camS(f), cy = camY(f);
  const S = 1.13; // phone scale in scene

  // typography timings (60 fps)
  const lc = p(f, 18, 60) * (1 - p(f, 196, 30, ease.in));          // "Life changes." behind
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
      <div style={{ position: "absolute", inset: 0, perspective: 2600, perspectiveOrigin: "50% 45%" }}>
        <div style={{ position: "absolute", left: 540, top: 900, transformStyle: "preserve-3d", transform: `translateY(${cy}px) scale(${cs})` }}>
          {/* contact shadow on the floor */}
          <div style={{ position: "absolute", left: -260 - x * 0.1, top: 600, width: 520, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(14,18,32,0.28), rgba(14,18,32,0) 70%)", filter: "blur(10px)", transform: `translateX(${x * 0.9}px) translateZ(-300px) scale(${1.35 - z / 900})`, opacity: 0.8 - z / 900 }} />

          {/* BEHIND the phone */}
          <div style={{ position: "absolute", transform: `translateZ(-420px) translateX(${lcX}px) translateY(-140px)`, opacity: lc }}>
            <Word text="Life changes." size={260} style={{ left: -520, top: -130 }} />
          </div>
          <div style={{ position: "absolute", transform: `translateZ(-420px) translateX(${mix(140, -90, p(f, 600, 200, (t) => t))}px) translateY(-640px)`, opacity: fl }}>
            <div style={{ position: "absolute", left: -700, width: 1400, top: -70, textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: 150, letterSpacing: "-0.055em", lineHeight: 1, color: "#0E1220", whiteSpace: "nowrap" }}>Your financial life.</div>
          </div>

          {/* THE PHONE */}
          <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${S})` }}>
            <Phone f={f} ry={ry} />
          </div>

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
        </div>
      </div>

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
