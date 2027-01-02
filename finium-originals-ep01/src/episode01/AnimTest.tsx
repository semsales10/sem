import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { INK, InkDefs, PAPER, Paper, Grain, boilOf, polyD } from "./ink";
import { Sketch, V3, makeCam } from "./persp";
import { ALEX, CLERKS, MARTIN, Pose } from "./figures";
import { FONT_HAND, buildRoom, doorwayPoly, person } from "./room";
import { Briefcase, Clipboard, PaperTower } from "./StyleFrames";
import { blinkAt, lineEnd, mouthAt, onTwos, seg, walkPose } from "./anim";
import { LIP } from "./lipdata";

/** Six-to-seven-second animation test: the door opens, Alex reacts to the office, Martin walks over and speaks. */
export const TEST_LEN = 216;
const M1 = 90; // Martin: "Good evening. Your second shift started six minutes ago."
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const Caption: React.FC<{ text: string; W: number; y: number; op?: number }> = ({ text, W, y, op = 1 }) => (
  <g opacity={op}>
    <text x={W / 2} y={y} textAnchor="middle" fontFamily={FONT_HAND} fontSize={46} fill={PAPER} stroke={PAPER} strokeWidth={14} strokeLinejoin="round">{text}</text>
    <text x={W / 2} y={y} textAnchor="middle" fontFamily={FONT_HAND} fontSize={46} fill={INK}>{text}</text>
  </g>
);
const wrap = (t: string, n = 34) => { const w = t.split(" "); const out: string[] = []; let cur = ""; for (const x of w) { if ((cur + " " + x).trim().length > n) { out.push(cur.trim()); cur = x; } else cur += " " + x; } out.push(cur.trim()); return out; };

export const Ep01AnimTest: React.FC<{ captions?: boolean; audio?: boolean }> = ({ captions = true, audio = true }) => {
  const fr = useCurrentFrame(); const f = onTwos(fr); const W = 1080, H = 1920;
  const b = boilOf(fr);
  const cam = makeCam(W, H, [3.55, 1.8, -1.75], [1.15, 1.05, 1.95], 44, 60);
  const S = new Sketch(cam, b);
  const door = fr < 10 ? 0 : fr < 34 ? seg(fr, 10, 34) * 1.04 : 1 - Math.sin(Math.min(1, (fr - 34) / 10) * Math.PI) * 0.04;
  buildRoom(S, { office: 1, frame: fr, clock: "6:06", door });

  // ---- Alex: outside → steps in → freezes
  const ax = lerp(-0.6, 0.55, (f - 22) / 38 < 0 ? 0 : Math.min(1, (f - 22) / 38));
  const walking = f >= 22 && f < 60; const ph = ((f - 22) / 38) * Math.PI * 2.2;
  const wp = walkPose(ph, walking ? 1 : 0, { L: { sh: 8, el: 6 + (walking ? Math.sin(ph) * 6 : 0), hand: "hold" } });
  const shock = seg(f, 60, 68); const lookRoom = seg(f, 66, 74) * (1 - seg(f, 88, 96)); const lookMartin = seg(f, 90, 98) * (1 - seg(f, 204, 210)); const lookDoor = seg(f, 204, 210);
  const alexPose: Pose = {
    ...wp, armR: fr < 30 ? { sh: 34 - seg(f, 14, 28) * 20, el: 40 - seg(f, 14, 28) * 25, hand: "fist" } : wp.armR,
    turn: lerp(0.35, 0.55, shock) - lookRoom * 0.2 + lookMartin * 0.35 - lookDoor * 0.9,
    eyes: [lookRoom * 1.2 + lookMartin * 1.3 - lookDoor * 1.4 + (1 - shock) * 0.3, lookRoom * -0.2],
    brow: lerp(0.15, 1.0, shock) - seg(f, 150, 170) * 0.5, browAsym: seg(f, 150, 170) * 0.5,
    mouth: shock > 0.5 ? (f > 150 ? "flat" : "closed") : "smile",
    blink: blinkAt(fr, [8, 52, 64, 118, 176]), headTilt: (wp.headTilt ?? 0) - shock * 3 + lookMartin * 2, lean: (wp.lean ?? 0) - shock * 1.5,
  };
  const outside = ax < 0.16;
  if (door > 0.03) person(S, ALEX, alexPose, [ax, wp.bob, 1.4], 1, { clip: outside ? "doorway" : undefined, dBias: outside ? 10 : 0, shadow: !outside, front: (J) => <Briefcase x={J.armL.w[0]} y={J.armL.w[1] + 7} /> });

  // ---- Martin: from beside the reception desk toward Alex, clipboard in both hands, then speaks
  const mStart = 46, mEnd = 92; const mt = Math.max(0, Math.min(1, (f - mStart) / (mEnd - mStart)));
  const mPos = lerpV([2.05, 0, 3.75], [1.25, 0, 2.02], mt); const mWalk = f >= mStart && f < mEnd;
  const mph = (f - mStart) / (mEnd - mStart) * Math.PI * 2.6;
  const mw = walkPose(mph, mWalk ? 0.7 : 0, { L: { sh: 12, el: 96, hand: "hold" }, R: { sh: 14, el: 102, hand: "hold" } });
  const speaking = mouthAt("m1", M1, fr);
  const martinPose: Pose = {
    ...mw, turn: -0.55 + seg(f, 92, 100) * 0.05, eyes: [-1.1, 0.2], brow: -0.2 + (speaking && fr > M1 + 60 && fr < M1 + 80 ? 0.25 : 0),
    mouth: speaking ?? "rest", blink: blinkAt(fr, [40, 104, 160, 200]), headTilt: (mw.headTilt ?? 0) + 2,
  };
  person(S, MARTIN, martinPose, [mPos[0], mw.bob * 0.6, mPos[2]], 2, { front: (J) => <Clipboard x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] - 28} w={24} rot={-4} facing={false} /> });

  // ---- background office life (independent, staggered timing)
  const typ = Math.floor(fr / 3) % 2; // typing on threes
  person(S, CLERKS[0], { armL: { sh: 22, el: 74 + typ * 8 }, armR: { sh: 22, el: 80 - typ * 8 }, turn: -0.15, eyes: [0, 1], blink: blinkAt(fr, [30, 120, 190]), mouth: "closed" }, [2.15, 0, 2.95], 3, { dBias: 0.6 });
  const stampUp = Math.floor(fr / 14) % 2 === 0; // stamping, twice a second
  person(S, CLERKS[2], { armR: { sh: stampUp ? 85 : 55, el: stampUp ? 150 : 100, hand: "fist" }, armL: { sh: 26, el: 62 }, turn: 0.35, eyes: [0.4, 1], blink: blinkAt(fr, [70, 150]), mouth: "flat" }, [3.45, 0, 3.75], 5, { dBias: 0.3 });
  const tx = lerp(3.8, 0.9, fr / TEST_LEN); const tph = (fr / TEST_LEN) * Math.PI * 9;
  const tw = walkPose(tph, 0.8, { L: { sh: 40, el: 140, hand: "hold" }, R: { sh: 40, el: 140, hand: "hold" } });
  person(S, CLERKS[1], { ...tw, turn: -0.6, brow: 0.5, mouth: "sigh", blink: blinkAt(fr, [90]) }, [tx, tw.bob, 4.55], 4, { front: (J) => <PaperTower x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] + 2} h={95} seed={fr} /> });

  const dp = doorwayPoly(S);
  const cap = fr >= M1 && fr < lineEnd("m1", M1) + 8 ? wrap(LIP.m1.text) : [];
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <InkDefs />
        <defs><clipPath id="doorway"><path d={polyD(dp)} /></clipPath></defs>
        <Paper W={W} H={H} />
        {S.render()}
        <Grain W={W} H={H} />
        {captions && cap.map((l, i) => <Caption key={i} text={l} W={W} y={1640 + i * 60} />)}
      </svg>
      {audio && <Audio src={staticFile("audio/ep01/test_mix.wav")} />}
    </AbsoluteFill>
  );
};
