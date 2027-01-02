import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { GREY_L, INK, INK2, InkDefs, PAPER, Paper, Grain, Pt, boilOf, hash, polyD, strokeD, smooth } from "./ink";
import { Sketch, V3, makeCam, P2, depth, scaleAt } from "./persp";
import { ALEX, CLERKS, MARTIN, Figure, Pose, Spec, Joints } from "./figures";
import { FONT_DOC, FONT_HAND, buildRoom, doorwayPoly, person, papers, ribbon, wallDoc, sofa } from "./room";
import { Briefcase, Clipboard, house } from "./StyleFrames";
import { BigClock, COLLEAGUE, ChartInsert, ClipInsert, PayInsert, ReviewInsert, laptop, workplace } from "./docs";
import { office } from "./office";
import { blinkAt, lineEnd, mouthAt, onTwos, seg, walkPose } from "./anim";
import { B, LINES, LEN } from "./timeline";
import { LIP } from "./lipdata";
import { Wordmark } from "../film/components/brand";

export type Orient = "v" | "h";
const LAV = "#9179CB", CHAR = "#292436", PORC = "#F8F7FB";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lv = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
/** Piecewise path through keyed positions [(frame, pos)], eased per segment; reports walking and a step phase. */
const track = (f: number, keys: [number, V3][]) => {
  if (f <= keys[0][0]) return { p: keys[0][1], walking: false, ph: 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, a] = keys[i], [f1, b] = keys[i + 1];
    if (f < f1) { const moving = a[0] !== b[0] || a[2] !== b[2]; const t = (f - f0) / (f1 - f0); const dist = Math.hypot(b[0] - a[0], b[2] - a[2]); return { p: lv(a, b, moving ? t : 0), walking: moving, ph: t * dist * 2.6 * Math.PI }; }
  }
  return { p: keys[keys.length - 1][1], walking: false, ph: 0 };
};
const mouth = (id: string, f: number) => mouthAt(id, LINES[id], f);
const speaking = (ids: string[], f: number) => { for (const id of ids) { const m = mouth(id, f); if (m) return m; } return undefined; };
/** Which way to look: sign of the other person's screen position relative to one's own. */
const lookTurn = (S: Sketch, self: V3, other: V3, amt = 0.45) => { const a = P2(S.cam, self), b = P2(S.cam, other); return Math.sign(b[0] - a[0]) * amt; };

// ================================================================== characters in the flat (S2–S7)
const ALEX_KEYS: [number, V3][] = [
  [182, [-0.65, 0, 1.4]], [196, [-0.65, 0, 1.4]], [228, [0.55, 0, 1.4]],
  [430, [0.55, 0, 1.4]], [470, [1.2, 0, 1.0]], [520, [1.2, 0, 1.0]], [556, [0.95, 0, 0.85]],
  [760, [0.95, 0, 0.85]], [780, [1.05, 0, 1.3]],
];
const MARTIN_KEYS: [number, V3][] = [
  [205, [2.2, 0, 3.75]], [250, [1.25, 0, 2.02]],
  [426, [1.25, 0, 2.02]], [470, [2.1, 0, 1.6]], [540, [2.1, 0, 1.6]], [570, [1.6, 0, 1.15]],
  [604, [1.6, 0, 1.15]], [636, [0.75, 0, 1.25]],
  [740, [0.75, 0, 1.25]], [768, [0.38, 0, 2.55]], [792, [0.38, 0, 2.55]], [822, [1.0, 0, 2.5]],
];
const ALEX_BLINKS = [8, 52, 64, 118, 176, 240, 262, 300, 345, 398, 440, 490, 540, 588, 640, 700, 760, 800, 870, 930, 1010, 1060, 1100, 1165, 1240, 1290, 1330, 1380, 1440, 1480, 1560, 1620];
const MARTIN_BLINKS = [40, 250, 300, 360, 420, 500, 560, 620, 700, 770, 840, 905, 960, 1040, 1100, 1160, 1215, 1350, 1420, 1470, 1545, 1610];

export const alexInFlat = (S: Sketch, f: number, mPos: V3) => {
  const fr = onTwos(f); const tr = track(fr, ALEX_KEYS); const p = tr.p;
  const carry = fr < 236;
  const wp = walkPose(tr.ph, tr.walking ? 1 : 0, carry ? { L: { sh: 8, el: 6 + (tr.walking ? Math.sin(tr.ph) * 6 : 0), hand: "hold" } } : undefined);
  const shock = seg(fr, 228, 236);
  const sweep = fr > 236 && fr < 262 ? Math.sin(((fr - 236) / 26) * Math.PI * 2) * 1.2 : 0;
  const tM = lookTurn(S, p, mPos, 0.5);
  const atDoor = fr > 338 && fr < 352;
  let turn = fr < 228 ? 0.35 : fr < 262 ? 0.1 + sweep * 0.2 : atDoor ? -0.7 : tM;
  let eyes: [number, number] = fr < 228 ? [0.3, 0] : fr < 262 ? [sweep, -0.2] : atDoor ? [-1.4, 0] : [Math.sign(tM) * 1.2, 0];
  const held = fr >= B.handOver + 12 && fr < 980; // holds the envelope
  let armR = fr < 212 ? { sh: 34 - seg(fr, 196, 210) * 20, el: 40 - seg(fr, 196, 210) * 25, hand: "fist" as const } : wp.armR;
  if (fr >= B.handOver && fr < B.handOver + 12) armR = { sh: 30 + seg(fr, B.handOver, B.handOver + 8) * 30, el: 70, hand: "hold" as const };
  if (held) armR = { sh: 22, el: 84, hand: "hold" as const };
  let lean = wp.lean ?? 0, brow = fr < 228 ? 0.15 : 0.9 - seg(fr, 420, 600) * 0.6;
  // S3: looks at each piece as it arrives; S4: leans in to read the chart
  if (fr >= B.billsRoll && fr < B.letterCut) { const tgt: V3[] = [[4.8, 0, 4.0], [0.8, 0, 4.9], [0.7, 0, 5.6], [2.6, 0, 6.2], [2.6, 0, 6.2], [0.6, 0, 3.6]]; const k = [B.billsRoll, B.strip, B.savings, B.conference, B.insurance, B.calendar].filter((b) => fr >= b).length - 1; turn = lookTurn(S, p, tgt[Math.max(0, k)], 0.55); eyes = [Math.sign(turn) * 1.2, -0.3]; }
  if (fr >= B.envelope && fr < B.handOver) { turn = -0.3; eyes = [-1, 1.2]; }
  if (fr >= B.handOver && fr < 712) { turn = 0.05; eyes = [0, 1.6]; brow = 0.1; }
  if (fr >= 712 && fr < 768) { turn = fr < 740 ? -0.2 : 0.2; eyes = [fr < 740 ? -1.2 : 1.0, -0.3]; brow = 0.6; }
  if (fr >= 768 && fr < 880) { turn = -0.35; eyes = [-1.3, -0.5]; brow = 0.4; }
  if (fr >= B.lean && fr < 892) { lean = -6 * seg(fr, B.lean, B.lean + 6); turn = -0.35; eyes = [-1.2, -0.2]; brow = 0.8; }
  if (fr >= 892 && fr < 995) { turn = tM; eyes = [Math.sign(tM) * 1.2, 0]; brow = fr > 950 ? 1.0 : 0.6; }
  if (fr >= B.exodus && fr < 995) { turn = -0.5; eyes = [-1.4, 0]; }
  const m = speaking(["a2", "a3"], f);
  const pose: Pose = {
    ...wp, armR, lean, turn, eyes, brow, browAsym: fr > 950 ? 0.5 : 0,
    mouth: m ?? (fr < 228 ? "smile" : fr > 950 ? "flat" : "closed"), blink: blinkAt(f, ALEX_BLINKS), headTilt: (wp.headTilt ?? 0) - shock * 3,
  };
  const outside = p[0] < 0.16;
  if ((S as any).door === undefined || (S as any).door > 0.03 || !outside)
    person(S, ALEX, pose, [p[0], wp.bob, p[2]], 1, {
      clip: outside ? "doorway" : undefined, dBias: outside ? 10 : 0, shadow: !outside,
      front: (J) => <>{carry && <Briefcase x={J.armL.w[0]} y={J.armL.w[1] + 7} />}{carry && <Coat x={J.armL.w[0]} y={J.armL.w[1] - 4} />}{held && <EnvelopeHeld J={J} />}</>,
    });
  return p;
};
export const martinInFlat = (S: Sketch, f: number, aPos: V3) => {
  const fr = onTwos(f); const tr = track(fr, MARTIN_KEYS); const p = tr.p;
  const clip = fr < B.chartTube; const tube = fr >= B.chartTube - 8 && fr < B.chartUnroll + 4; const env = fr >= B.pickUp && fr < B.handOver + 8;
  const carry = clip ? { L: { sh: 12, el: 96, hand: "hold" as const }, R: { sh: 14, el: 102, hand: "hold" as const } } : undefined;
  const wp = walkPose(tr.ph, tr.walking ? 0.7 : 0, carry);
  const toA = lookTurn(S, p, aPos, 0.5);
  let turn = toA, eyes: [number, number] = [Math.sign(toA) * 1.1, 0.2];
  let armL = wp.armL, armR = wp.armR, lean = wp.lean ?? 0, back = false, headTilt = (wp.headTilt ?? 0) + 2;
  // pointing at each piece in S3
  if (fr >= B.billsRoll && fr < B.letterCut) {
    const tgt: V3[] = [[4.8, 0, 4.0], [0.8, 0, 4.9], [0.7, 0, 5.6], [2.6, 0, 6.2], [2.6, 0, 6.2], [0.6, 0, 3.6]]; const k = Math.max(0, [B.billsRoll, B.strip, B.savings, B.conference, B.insurance, B.calendar].filter((b) => fr >= b).length - 1);
    const dir = Math.sign(P2(S.cam, tgt[k])[0] - P2(S.cam, p)[0]);
    turn = dir * 0.5; eyes = [dir * 1.1, 0];
    const arm = { sh: 70, el: -8, hand: "point" as const };
    if (dir > 0) { armR = arm; armL = { sh: 12, el: 96, hand: "hold" }; } else { armL = arm; armR = { sh: 14, el: 102, hand: "hold" }; }
  }
  // bends to pick up the envelope
  const bend = seg(fr, B.bend, B.bend + 8) * (1 - seg(fr, B.pickUp + 2, B.pickUp + 10));
  if (fr >= B.bend - 4 && fr < 700) { turn = -0.2; eyes = [-0.4, 1.6]; }
  if (bend > 0) { lean = 0; armR = { sh: 10 + bend * 20, el: 10, hand: "open" }; armL = { sh: 12, el: 96, hand: "hold" }; headTilt = 10 * bend; }
  if (env && fr < B.handOver) { armR = { sh: 20, el: 110, hand: "hold" }; eyes = [0, 1.4]; }
  if (fr >= B.handOver && fr < B.handOver + 10) { armR = { sh: 40, el: 60, hand: "hold" }; }
  // attaches the chart (back to camera, arm up) then steps back
  if (fr >= 768 && fr < 792) { back = true; armR = { sh: 165, el: 10, hand: "hold" }; armL = { sh: 150, el: 20, hand: "hold" }; }
  if (fr >= 792 && fr < 880) { turn = -0.45; eyes = [-1.1, -0.4]; }
  // adjusts his glasses before the line
  const gl = fr >= B.glasses && fr < B.glasses + 10;
  if (gl) armR = { sh: 30, el: 175, hand: "point" };
  const m = speaking(["m1", "m2", "m3", "m4", "m5"], f);
  const bob = bend * 0.0;
  const pose: Pose = {
    ...wp, armL, armR, lean, turn, eyes, back, headTilt, slump: bend * 3,
    mouth: m ?? "rest", blink: blinkAt(f, MARTIN_BLINKS), brow: -0.2 + (m && fr % 60 < 12 ? 0.2 : 0),
  };
  person(S, MARTIN, pose, [p[0], wp.bob * 0.6 + bob, p[2]], 2, {
    front: (J) => <>{clip && !back && fr > 180 && <Clipboard x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] - 28} w={24} rot={-4} facing={fr >= B.clipTurn} check={fr >= B.check ? 1 : 0} />}
      {tube && <Tube J={J} />}{env && <EnvelopeHeld J={J} martin />}</>,
  });
  return p;
};
const Coat: React.FC<{ x: number; y: number }> = ({ x, y }) => { const pts: Pt[] = [[x - 9, y - 2], [x + 9, y - 3], [x + 12, y + 22], [x + 5, y + 44], [x - 4, y + 40], [x - 12, y + 18]]; const sm = smooth(pts, 4, true); return <g><path d={polyD(sm)} fill={GREY_L} /><path d={strokeD([...sm, sm[0]], { w: 0.9, seed: 21 })} fill={INK} /><path d={strokeD([[x - 2, y], [x + 1, y + 38]], { w: 0.5, seed: 22 })} fill={INK2} /></g>; };
const EnvelopeHeld: React.FC<{ J: Joints; martin?: boolean }> = ({ J, martin }) => { const w = J.armR.w; const x = w[0] - 10, y = w[1] - 6; return <g transform={`translate(${x} ${y}) rotate(${martin ? -8 : 4})`}><rect x={-16} y={-10} width={32} height={20} fill={PAPER} /><path d={strokeD([[-16, -10], [16, -10], [16, 10], [-16, 10], [-16, -10]], { w: 0.8, seed: 31 })} fill={INK} /><path d={strokeD([[-16, -10], [0, 2], [16, -10]], { w: 0.5, seed: 32 })} fill={INK2} /><text x={0} y={7} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={4} fill={INK}>UNEXPECTED EXPENSE</text></g>; };
const Tube: React.FC<{ J: Joints }> = ({ J }) => { const a = J.armR.w, b = J.armL.w; return <g><path d={strokeD([[a[0] + 4, a[1] - 20], [b[0] - 4, b[1] + 20]], { w: 9, seed: 41 })} fill={INK} /><path d={strokeD([[a[0] + 4, a[1] - 20], [b[0] - 4, b[1] + 20]], { w: 6.5, seed: 42 })} fill={PAPER} /></g>; };

// ================================================================== cameras
type CamDef = { pos: V3; tgt: V3; fov: number; shift?: number };
const CAMS: Record<string, { v: CamDef; h: CamDef }> = {
  work: { v: { pos: [4.6, 2.6, -1.2], tgt: [2.2, 0.9, 2.5], fov: 50, shift: 40 }, h: { pos: [6.8, 3.2, -2.9], tgt: [3.0, 0.95, 2.6], fov: 58 } },
  ext: { v: { pos: [2.2, 1.7, -5.0], tgt: [0.55, 1.55, 0], fov: 44, shift: -60 }, h: { pos: [3.0, 1.75, -6.0], tgt: [0.7, 1.6, 0], fov: 56 } },
  wide: { v: { pos: [5.3, 7.4, -3.7], tgt: [1.95, 0.6, 3.2], fov: 40, shift: 20 }, h: { pos: [6.2, 5.8, -4.4], tgt: [2.4, 0.6, 3.3], fov: 54 } },
  med: { v: { pos: [3.55, 1.8, -1.75], tgt: [1.15, 1.05, 1.95], fov: 44, shift: 60 }, h: { pos: [4.1, 1.75, -1.6], tgt: [1.15, 1.1, 1.9], fov: 54 } },
  walk: { v: { pos: [4.2, 3.4, -3.2], tgt: [1.6, 0.8, 2.6], fov: 48, shift: 40 }, h: { pos: [5.2, 3.0, -3.6], tgt: [2.0, 0.8, 2.8], fov: 58 } },
  door: { v: { pos: [2.7, 1.55, -0.9], tgt: [0.55, 0.85, 1.35], fov: 44, shift: 80 }, h: { pos: [3.1, 1.5, -1.0], tgt: [0.6, 0.9, 1.4], fov: 54 } },
  chart: { v: { pos: [3.9, 2.4, -0.2], tgt: [0.4, 1.1, 2.3], fov: 50, shift: 40 }, h: { pos: [4.3, 2.0, 0.0], tgt: [0.4, 1.15, 2.4], fov: 60 } },
  desk2: { v: { pos: [3.7, 1.75, -0.4], tgt: [2.25, 1.1, 2.3], fov: 46, shift: 40 }, h: { pos: [4.2, 1.7, -0.5], tgt: [2.3, 1.1, 2.3], fov: 56 } },
  alexCU: { v: { pos: [2.1, 1.78, 2.75], tgt: [2.32, 1.2, 1.5], fov: 38, shift: 0 }, h: { pos: [2.85, 1.42, 2.75], tgt: [2.3, 1.2, 1.5], fov: 46 } },
  martinCU: { v: { pos: [2.85, 1.6, 0.55], tgt: [2.2, 1.3, 2.95], fov: 34, shift: 0 }, h: { pos: [2.6, 1.45, 0.4], tgt: [2.2, 1.3, 2.95], fov: 40 } },
  night: { v: { pos: [2.45, 2.05, 0.75], tgt: [2.3, 1.15, 3.2], fov: 42, shift: -40 }, h: { pos: [2.9, 1.9, 0.6], tgt: [2.3, 1.2, 3.2], fov: 52 } },
  nightCU: { v: { pos: [2.3, 1.55, 1.55], tgt: [2.3, 1.35, 2.95], fov: 34, shift: 0 }, h: { pos: [2.35, 1.55, 1.5], tgt: [2.3, 1.35, 2.95], fov: 44 } },
  final: { v: { pos: [5.0, 13.4, -4.6], tgt: [2.55, 0.3, 4.8], fov: 33, shift: 20 }, h: { pos: [6.4, 9.8, -5.6], tgt: [2.6, 0.4, 4.6], fov: 44 } },
};
const cam = (k: string, o: Orient, W: number, H: number, push = 0) => {
  const c = CAMS[k][o]; const pos = lv(c.pos, c.tgt, push);
  return makeCam(W, H, pos, c.tgt, c.fov, c.shift ?? 0);
};

// ================================================================== shots
type Ctx = { f: number; o: Orient; W: number; H: number; b: number };
const flatShot = (c: Ctx, camKey: string, opts: { push?: number; faded?: boolean } = {}) => {
  const { f } = c; const S = new Sketch(cam(camKey, c.o, c.W, c.H, opts.push ?? 0), c.b);
  const door = f < 182 ? 0 : f < 206 ? seg(f, 182, 206) * 1.04 : f < 236 ? 1 - Math.sin(Math.min(1, (f - 206) / 10) * Math.PI) * 0.04 : f < 250 ? 1 - seg(f, 236, 250) : f >= B.exodus && f < B.exodus + 60 ? Math.sin(clamp((f - B.exodus) / 60) * Math.PI) * 0.9 : 0;
  (S as any).door = door;
  const clock = f < 700 ? "6:06" : f < 1000 ? "6:14" : f < 1258 ? "6:31" : f < 1280 ? "7:00" : f < 1302 ? "8:00" : f < 1324 ? "9:00" : f < 1530 ? "10:00" : "10:42";
  buildRoom(S, { office: 1, frame: f, clock, door, lampOn: f >= B.s6, dinner: f >= B.s6, noFrames: f >= B.chartUnroll + 20, floorLampAt: [5.1, 7.6], custom: (K) => office(K, { f, staff: true }) });
  return S;
};
const Frame: React.FC<{ W: number; H: number; S?: Sketch; children?: React.ReactNode; bg?: React.ReactNode }> = ({ W, H, S, children, bg }) => {
  const dp = S ? doorwayPoly(S) : [];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <InkDefs />{S && <defs><clipPath id="doorway"><path d={polyD(dp)} /></clipPath></defs>}
      <Paper W={W} H={H} />{bg}{S?.render()}{children}<Grain W={W} H={H} />
    </svg>
  );
};

// ---- S1
const shotClock = (c: Ctx) => <Frame W={c.W} H={c.H}><BigClock W={c.W} H={c.H} f={c.f} tickAt={B.minuteTick} boil={c.b} /></Frame>;
const ALEX_DESK: V3 = [2.2, 0, 2.35];
const shotWork = (c: Ctx) => {
  const f = c.f, fr = onTwos(f); const S = new Sketch(cam("work", c.o, c.W, c.H), c.b);
  workplace(S, f);
  laptop(S, 2.0, 0.74, 1.62, 1 - seg(fr, B.laptopShut - 6, B.laptopShut), 150);
  // the coat on Alex's chair back (until he takes it)
  if (fr < B.coat) S.push(depth(S.cam, [2.3, 0.8, 2.75]) - 0.02, <g key={S.key()}>{S.face([[2.05, 0.55, 2.78], [2.55, 0.55, 2.78], [2.55, 1.05, 2.78], [2.05, 1.05, 2.78]], { s: 160, w: 1.6, wash: 1 })}</g>);
  // seat behind the desk, the briefcase by the desk leg
  S.box([1.95, 0.42, 2.45], [2.5, 0.46, 2.85], { s: 161, w: 1.6 });
  if (fr < B.coat + 4) S.box([2.95, 0, 2.3], [3.3, 0.3, 2.42], { s: 162, tone: { front: 2 } });
  // Alex: glance at the watch, shut the laptop, shoulders drop, stand, coat + briefcase, walk to the exit
  const standT = seg(fr, B.stand, B.stand + 8);
  if (fr < B.stand + 8) {
    const watch = fr >= 32 && fr < 40; const reach = fr >= B.laptopShut - 8 && fr < B.laptopShut + 2;
    const relax = seg(fr, B.laptopShut + 2, B.laptopShut + 10);
    const pose: Pose = { sit: true, slump: 1 - relax * 0.8, armL: watch ? { sh: 30, el: 135, hand: "fist" } : { sh: 28, el: 96 }, armR: reach ? { sh: 45, el: 80, hand: "open" } : { sh: 28, el: 100 }, eyes: watch ? [-0.8, 1.6] : reach ? [0, 1.6] : [0.2, 0.4], turn: 0.1, brow: relax * 0.3, mouth: relax > 0.5 ? "smile" : "closed", blink: blinkAt(f, [48, 60]), headTilt: -relax * 4 };
    person(S, ALEX, pose, [ALEX_DESK[0], 0.5 + standT * 0.43, ALEX_DESK[2] + 0.05], 1, { dBias: 0.3, shadow: false });
  } else {
    const tr = track(fr, [[B.stand + 8, ALEX_DESK], [B.walkOut, ALEX_DESK], [B.walkOut + 14, [1.3, 0, 1.1]], [B.matchCut, [0.15, 0, 1.5]]]);
    const carry = fr >= B.coat; const wp = walkPose(tr.ph, tr.walking ? 1 : 0, carry ? { L: { sh: 8, el: 6, hand: "hold" } } : undefined);
    const m = mouth("a1", f);
    person(S, ALEX, { ...wp, turn: fr < B.walkOut ? 0.4 : -0.35, eyes: fr > 60 && fr < 78 ? [1.2, -0.3] : [-0.8, 0], mouth: m ?? "smile", brow: 0.3, blink: blinkAt(f, [80, 104]), armR: fr >= B.coat - 4 && fr < B.coat + 2 ? { sh: 60, el: 40, hand: "hold" } : wp.armR }, [tr.p[0], wp.bob, tr.p[2]], 1, { front: (J) => carry ? <><Briefcase x={J.armL.w[0]} y={J.armL.w[1] + 7} /><Coat x={J.armL.w[0]} y={J.armL.w[1] - 4} /></> : null });
  }
  // colleague stands at the far desk and waves; others keep working
  const wave = fr >= 50 && fr < 86; const wv = Math.sin(fr / 2.2) * 14;
  person(S, COLLEAGUE, { armR: wave ? { sh: 150 + wv, el: 20, hand: "open" } : { sh: 8, el: 10 }, armL: { sh: 8, el: 10 }, turn: -0.4, eyes: [-1, 0], mouth: mouth("c1", f) ?? "smile", blink: blinkAt(f, [40, 96]), brow: 0.4 }, [4.3, 0, 4.55], 11, { dBias: 0.4 });
  const typ = Math.floor(f / 3) % 2;
  const others: [Spec, V3, number][] = [[{ ...CLERKS[0], hair: "bob", glasses: undefined }, [6.3, 0.5, 2.35], 12], [{ ...CLERKS[2], hair: "curly", glasses: "rect" }, [6.3, 0.5, 4.55], 13], [{ ...CLERKS[1], hair: "parted", moustache: false }, [2.3, 0.5, 6.55], 14]];
  others.forEach(([sp, p, sd], i) => person(S, sp, { sit: true, armL: { sh: 22, el: 74 + ((typ + i) % 2) * 8 }, armR: { sh: 22, el: 80 - ((typ + i) % 2) * 8 }, eyes: [0, 1.3], turn: 0.1 * i, mouth: "closed", blink: blinkAt(f, [30 + i * 20, 90 + i * 7]) }, p, sd, { dBias: 0.4, shadow: false }));
  return <Frame W={c.W} H={c.H} S={S} />;
};
const shotExterior = (c: Ctx) => {
  const f = c.f, fr = onTwos(f); const S = new Sketch(cam("ext", c.o, c.W, c.H), c.b);
  const door = seg(fr, B.frontDoor, 180) * 0.9;
  house(S, f, door);
  const tr = track(fr, [[120, [0.35, 0, -2.6]], [152, [0.5, 0.36, -0.6]]]); const up = clamp((tr.p[2] + 1.2) / 0.6) * 0.36;
  const wp = walkPose(tr.ph, tr.walking ? 1 : 0, { L: { sh: 8, el: 6, hand: "hold" } });
  const tie = fr >= B.tieLoosen - 4 && fr < B.tieLoosen + 10; const keys = fr >= B.keys - 4;
  person(S, ALEX, { ...wp, back: true, armR: tie ? { sh: 160, el: 165, hand: "fist" } : keys ? { sh: 28, el: 12, hand: "fist" } : wp.armR, headTilt: fr > 152 && fr < 162 ? -4 : 0, lean: fr > 154 && fr < 160 ? 1.5 : wp.lean }, [tr.p[0], Math.max(up, tr.p[1]) + wp.bob, tr.p[2]], 1, { front: (J) => <><Briefcase x={J.armL.w[0]} y={J.armL.w[1] + 7} /><Coat x={J.armL.w[0]} y={J.armL.w[1] - 4} />{keys && <g transform={`translate(${J.armR.w[0]} ${J.armR.w[1]})`}><circle r={3} fill="none" stroke={INK} strokeWidth={0.8} /><path d="M2 2 L8 8" stroke={INK} strokeWidth={1} /></g>}</> });
  return <Frame W={c.W} H={c.H} S={S} />;
};
// ---- S2–S4 in the flat
const shotFlat = (camKey: string, push = (f: number) => 0) => (c: Ctx) => {
  const S = flatShot(c, camKey, { push: push(c.f) });
  const fr = onTwos(c.f);
  const mP = track(fr, MARTIN_KEYS).p, aP = track(fr, ALEX_KEYS).p;
  if (c.f >= 180) { alexInFlat(S, c.f, mP); if (c.f >= 205) martinInFlat(S, c.f, aP); }
  // the briefcase and coat, dropped by the door
  if (c.f >= 236) { S.box([0.35, 0, 1.75], [0.7, 0.3, 1.87], { s: 170, tone: { front: 2 } }); S.push(depth(S.cam, [0.6, 0, 2.1]), <g key={S.key()}>{S.face([[0.4, 0.004, 1.95], [0.85, 0.004, 1.9], [0.9, 0.004, 2.3], [0.42, 0.004, 2.28]], { s: 171, w: 1.4, wash: 1 })}</g>); }
  return <Frame W={c.W} H={c.H} S={S} />;
};
const insertBg = (c: Ctx, camKey: string) => { const S = flatShot(c, camKey); return <g opacity={0.28}>{S.render()}</g>; };
const shotClipInsert = (c: Ctx) => <Frame W={c.W} H={c.H} bg={insertBg(c, "med")}><ClipInsert W={c.W} H={c.H} t={seg(c.f, B.insertClip, B.insertClip + 6)} check={c.f < B.check ? 0 : c.f < B.check + 2 ? 0.5 : 1} /></Frame>;
const shotChartInsert = (c: Ctx) => <Frame W={c.W} H={c.H} bg={insertBg(c, "chart")}><ChartInsert W={c.W} H={c.H} t={seg(c.f, B.chartInsert, B.chartInsert + 6)} names={seg(c.f, B.chartNames, B.chartNames + 24) * 1.01} /></Frame>;
// ---- S5 at the reception desk
const shotDesk = (camKey: string) => (c: Ctx) => {
  const f = c.f, fr = onTwos(f); const S = flatShot(c, camKey);
  const aAt: V3 = [2.32, 0.46, 1.5], mAt: V3 = [2.2, 0.6, 2.95];
  const aM = speaking(["a4", "a5"], f), mM = speaking(["m6", "m7"], f);
  const stare = fr >= B.stare;
  const open = fr >= B.envelopeOpen && fr < B.insertPayEnd + 20;
  person(S, MARTIN, { sit: true, armL: { sh: 30, el: 100 }, armR: fr >= B.envelopePlace - 10 && fr < B.envelopePlace + 6 ? { sh: 45, el: 60, hand: "hold" } : fr >= B.point && fr < B.stare ? { sh: 55, el: 40, hand: "point" } : { sh: 30, el: 104 }, turn: -0.05, eyes: stare ? [0, 0] : [0, 0.8], mouth: mM ?? "rest", blink: blinkAt(f, MARTIN_BLINKS), brow: -0.25 }, mAt, 2, { dBias: 0.5, shadow: false });
  S.box([2.05, 0, 3.0], [2.5, 0.46, 3.4], { s: 180, w: 1.6 });
  person(S, ALEX, { sit: true, back: camKey !== "alexCU", armL: { sh: 30, el: 96 }, armR: open ? { sh: 35, el: 95, hand: "hold" } : { sh: 30, el: 100 }, turn: 0, eyes: open ? [0, 1.6] : [0, 0], mouth: aM ?? (stare ? "flat" : "closed"), blink: blinkAt(f, ALEX_BLINKS), brow: stare ? 0.2 : 0.6, browAsym: stare ? 0.6 : 0 }, aAt, 1, { dBias: -0.1, shadow: false });
  chairAt(S, 2.1, 1.35);
  // contract and envelope on the counter
  papers(S, 1.75, 1.0, 2.1, 46, 181, { w: 0.34, dpt: 0.26, rot: 0.05 });
  if (fr >= B.envelopePlace) wallDoc(S, [2.2, 1.002, 2.35], [0.34, 0, 0], [0, 0, -0.2], 170, 100, open || camKey === "alexCU" ? null : <><text x={85} y={44} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={14} fill={INK}>DEPT. OF FINANCIAL</text><text x={85} y={64} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={14} fill={INK}>ADMINISTRATION</text></>, 182, { d: depth(S.cam, [2.3, 1.0, 2.25]) - 0.9 });
  // the desk printer keeps printing; its strip reaches Alex's shoulder and drapes over it
  const grow = clamp((f - 1040) / 190);
  S.box([2.62, 1.0, 2.1], [2.95, 1.16, 2.38], { s: 183, tone: { front: 1, right: 1 } });
  if (grow > 0) { const n = 30; const pts: V3[] = []; const end: V3 = [2.5, 1.33, 1.5]; for (let i = 0; i <= n; i++) { const t = (i / n) * grow; const mid: V3 = [2.7, 1.45, 1.85]; const a = lv([2.78, 1.1, 2.08], mid, Math.min(1, t * 2)); const p2 = t > 0.5 ? lv(mid, end, (t - 0.5) * 2) : a; pts.push([p2[0], p2[1] + Math.sin(t * 9 + f / 10) * 0.005, p2[2]]); } if (grow > 0.98) for (let i = 0; i < 8; i++) pts.push([2.46, 1.3 - i * 0.05, 1.5 + Math.sin(i) * 0.01]); S.push(depth(S.cam, [2.55, 1.35, 1.6]) - 0.25, ribbon(S, pts, 0.06, 184)); }
  return <Frame W={c.W} H={c.H} S={S} />;
};
const chairAt = (S: Sketch, x: number, z: number) => { S.box([x, 0.42, z], [x + 0.44, 0.46, z + 0.42], { s: 190, w: 1.5 }); S.box([x, 0.46, z - 0.04], [x + 0.44, 0.95, z], { s: 191, w: 1.5 }); };
const shotPayInsert = (c: Ctx) => <Frame W={c.W} H={c.H} bg={insertBg(c, "desk2")}><PayInsert W={c.W} H={c.H} t={seg(c.f, B.insertPay, B.insertPay + 8)} point={0} zero={seg(c.f, B.insertPay + 10, B.insertPay + 14)} /></Frame>;
// ---- S6 the evening
const shotNight = (camKey: string) => (c: Ctx) => {
  const f = c.f, fr = onTwos(f); const S = flatShot(c, camKey);
  const k = [1280, 1302, 1324, 99999].findIndex((b) => fr < b);
  const at: V3 = [2.3, 0.78, 2.9];
  const lift = seg(fr, B.raiseHead, B.raiseHead + 8), look = fr >= B.lookCam;
  const poses: Pose[] = [
    { sit: true, armR: { sh: 20, el: 150, hand: "hold" }, armL: { sh: 30, el: 100 }, eyes: [0.8, -0.6], brow: 0.5, turn: 0.15, mouth: "closed" },                     // 7 PM: examines a bill
    { sit: true, armL: { sh: 20, el: 150, hand: "hold" }, armR: { sh: 40, el: 100 }, eyes: [-0.6, 1], brow: 0.3, turn: -0.2, headTilt: -8, mouth: Math.floor(f / 5) % 2 ? "E" : "M" }, // 8 PM: on hold, payment schedules
    { sit: true, armR: { sh: 32, el: 95, hand: "hold" }, armL: { sh: 34, el: 100 }, eyes: [0, 1.6], brow: -0.3, turn: 0, slump: 1, mouth: "flat" },                   // 9 PM: records
    { sit: true, slump: 2 - lift * 1.6, armR: { sh: 34, el: 104 }, armL: { sh: 34, el: 108, hand: "hold" }, headTilt: 7 * (1 - lift), turn: look ? 0 : 0.1, eyes: look ? [0, 0] : [0.3, 1.6], blink: look ? blinkAt(f, [1516]) : 0.45, brow: look ? 0.35 : -0.9, browAsym: look ? 0.7 : 0.4, mouth: "flat" }, // 10 PM
  ];
  person(S, ALEX, { ...poses[k], blink: poses[k].blink ?? blinkAt(f, ALEX_BLINKS) }, at, 1, { dBias: 0.55, shadow: false, front: (J) => (k === 0 ? <Bill J={J} /> : k === 1 ? <g transform={`translate(${J.armL.w[0]} ${J.armL.w[1]}) rotate(-60)`}><path d="M-3 -14 Q0 -16 3 -14 L3 14 Q0 16 -3 14 Z" fill={INK2} /></g> : null) });
  // paperwork mountains grow with every hour
  const h = [4, 7, 10, 13][k];
  for (let i = 0; i < 6; i++) { const px = i < 3 ? 1.5 + i * 0.2 : 2.62 + (i - 3) * 0.16; papers(S, px, 1.0, 2.05 + (i % 2) * 0.18, h + ((i * 13) % 6), 700 + i, { d: depth(S.cam, [px, 1.1, 2.0]) - 0.8, w: 0.18 }); }
  // Martin with the performance review
  if (fr >= B.martinEnter) {
    const mp = lv([4.2, 0, 3.0], [3.1, 0, 2.95], seg(fr, B.martinEnter, B.martinEnter + 14)); const wk = fr < B.martinEnter + 14;
    const wp = walkPose(((fr - B.martinEnter) / 7) * Math.PI, wk ? 0.7 : 0, { L: { sh: 12, el: 96, hand: "hold" }, R: { sh: 14, el: fr >= B.review && fr < B.review + 8 ? 120 : 102, hand: "hold" } });
    person(S, MARTIN, { ...wp, turn: -0.5, eyes: [-1.1, 0.8], mouth: mouth("m8", f) ?? "rest", blink: blinkAt(f, MARTIN_BLINKS), brow: -0.2 }, [mp[0], wp.bob * 0.6, mp[2]], 2, { dBias: 0.3, front: (J) => <Clipboard x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] - 28} w={24} rot={-4} facing={false} /> });
  }
  return <Frame W={c.W} H={c.H} S={S} />;
};
const Bill: React.FC<{ J: Joints }> = ({ J }) => { const w = J.armR.w; return <g transform={`translate(${w[0] - 8} ${w[1] - 20}) rotate(-6)`}><rect x={-12} y={-16} width={24} height={32} fill={PAPER} /><path d={strokeD([[-12, -16], [12, -16], [12, 16], [-12, 16], [-12, -16]], { w: 0.8, seed: 51 })} fill={INK} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-8 ${-9 + i * 6} L${6 - i} ${-9 + i * 6}`} stroke={INK2} strokeWidth={0.6} />)}</g>; };
const shotReview = (c: Ctx) => <Frame W={c.W} H={c.H} bg={insertBg(c, "night")}><ReviewInsert W={c.W} H={c.H} t={seg(c.f, B.review - 6, B.review)} tick={c.f < B.review + 14 ? 0 : c.f < B.review + 16 ? 0.5 : 1} /></Frame>;
// ---- S7 / S8: the editorial panel, then the bureaucracy retracts
const shotFinal = (c: Ctx) => {
  const f = c.f; const push = 0.05 * seg(f, B.s7, B.retract);
  const S = flatShot(c, "final", { push });
  const fr = onTwos(f);
  const undraw = seg(f, B.undraw, B.brand);
  if (f < B.undraw) {
    person(S, ALEX, { sit: true, slump: 2, armR: { sh: 34, el: 104 }, armL: { sh: 34, el: 108 }, headTilt: 5, turn: -0.3, eyes: [-1.3, 0.2], blink: blinkAt(f, [1580, 1640]), brow: -0.5, mouth: "flat" }, [2.3, 0.78, 2.9], 1, { dBias: 0.55, shadow: false });
    person(S, MARTIN, { armL: { sh: 12, el: 96, hand: "hold" }, armR: { sh: 14, el: 102, hand: "hold" }, turn: -0.4, eyes: [-1, 0.6], mouth: "rest", blink: blinkAt(f, [1600]) }, [3.2, 0, 2.95], 2, { dBias: 0.3, front: (J) => <Clipboard x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] - 28} w={24} rot={-4} facing={false} /> });
  }
  // reverse-drawing: every remaining line is taken back off the page in a seeded order, the home stays
  const items = S.items.slice().sort((a, b) => b.d - a.d);
  const keepFloor = items.length ? items[0] : null;
  const rendered = items.map((it, i) => { const h = hash(i * 7 + 3); const t = clamp((undraw - h * 0.7) / 0.3); return <g key={i} opacity={it === keepFloor ? 1 - undraw * 0.6 : 1 - t}>{it.el}</g>; });
  // the calm room that remains: sofa, lamp on, Alex sitting back (lavender for the first time)
  let calm: React.ReactNode = null;
  if (undraw > 0) {
    const K = new Sketch(S.cam, c.b);
    sofa(K, 3.55, 1.6, 4.45, 3.95, 300, true);
    person(K, ALEX, { sit: true, armL: { sh: 40, el: 30 }, armR: { sh: 45, el: 20 }, turn: -0.3, eyes: [-1, 0], mouth: "smile", brow: 0.2, blink: blinkAt(f, [1740]), lean: 4 }, [3.95, 0.44, 2.75], 1, { shadow: false });
    const lp = P2(S.cam, [3.9, 1.3, 4.42]); const sc = scaleAt(S.cam, [3.9, 1.3, 4.42]);
    calm = <g opacity={seg(f, B.undraw + 6, B.brand)}><ellipse cx={lp[0]} cy={lp[1] + sc * 0.9} rx={sc * 1.6} ry={sc * 1.0} fill={LAV} opacity={0.22} />{K.render()}</g>;
  }
  void fr;
  return (
    <svg viewBox={`0 0 ${c.W} ${c.H}`} width={c.W} height={c.H} style={{ position: "absolute", inset: 0 }}>
      <InkDefs /><defs><clipPath id="doorway"><path d={polyD(doorwayPoly(S))} /></clipPath></defs>
      <Paper W={c.W} H={c.H} />{rendered}{calm}<Grain W={c.W} H={c.H} />
    </svg>
  );
};

type Shot = { from: number; to: number; r: (c: Ctx) => React.ReactNode };
export const SHOTS: Shot[] = [
  { from: 0, to: 30, r: shotClock },
  { from: 30, to: 120, r: shotWork },
  { from: 120, to: 180, r: shotExterior },
  { from: 180, to: B.mediumCut, r: shotFlat("wide") },
  { from: B.mediumCut, to: B.insertClip, r: shotFlat("med") },
  { from: B.insertClip, to: B.insertEnd, r: shotClipInsert },
  { from: B.insertEnd, to: B.letterCut, r: shotFlat("walk", (f) => 0.08 * seg(f, B.insertEnd, B.letterCut)) },
  { from: B.letterCut, to: B.s4, r: shotFlat("door") },
  { from: B.s4, to: B.chartWide, r: shotFlat("chart") },
  { from: B.chartWide, to: B.chartInsert, r: shotFlat("wide") },
  { from: B.chartInsert, to: B.s4Medium, r: shotChartInsert },
  { from: B.s4Medium, to: B.exodus, r: shotFlat("chart", (f) => 0.12 * seg(f, B.s4Medium, B.exodus)) },
  { from: B.exodus, to: B.s5, r: shotFlat("wide") },
  { from: B.s5, to: B.envelopePlace + 17, r: shotDesk("desk2") },
  { from: B.envelopePlace + 17, to: B.insertPay, r: shotDesk("martinCU") },
  { from: B.insertPay, to: B.insertPayEnd, r: shotPayInsert },
  { from: B.insertPayEnd, to: LINES.a5 - 4, r: shotDesk("martinCU") },
  { from: LINES.a5 - 4, to: LINES.m7 - 2, r: shotDesk("alexCU") },
  { from: LINES.m7 - 2, to: B.stare + 8, r: shotDesk("martinCU") },
  { from: B.stare + 8, to: B.stare + 20, r: shotDesk("alexCU") },
  { from: B.stare + 20, to: B.s5End, r: shotDesk("desk2") },
  { from: B.s6, to: B.review - 6, r: shotNight("night") },
  { from: B.review - 6, to: B.review + 26, r: shotReview },
  { from: B.review + 26, to: B.raiseHead - 6, r: shotNight("night") },
  { from: B.raiseHead - 6, to: B.s6End, r: shotNight("nightCU") },
  { from: B.s7, to: LEN, r: shotFinal },
];

// ================================================================== captions, brand, composition
const CAPTION_IDS = Object.keys(LINES);
export const captionAt = (f: number) => { for (const id of CAPTION_IDS) { const s = LINES[id]; if (f >= s && f < lineEnd(id, s) + 10) return LIP[id]?.text; } return undefined; };
const wrap = (t: string, n: number) => { const w = t.split(" "); const out: string[] = []; let cur = ""; for (const x of w) { if ((cur + " " + x).trim().length > n) { out.push(cur.trim()); cur = x; } else cur += " " + x; } out.push(cur.trim()); return out; };
const Captions: React.FC<{ f: number; W: number; H: number; o: Orient }> = ({ f, W, H, o }) => {
  const t = captionAt(f); if (!t || f >= B.brand) return null;
  const lines = wrap(t, o === "v" ? 32 : 56); const fs = o === "v" ? 46 : 42; const y0 = o === "v" ? (f >= B.s6 && f < B.s6End ? H - 600 : H - 330) : H - 70 - (lines.length - 1) * fs * 1.25;
  return <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>{lines.map((l, i) => <g key={i}><text x={W / 2} y={y0 + i * fs * 1.28} textAnchor="middle" fontFamily={FONT_HAND} fontSize={fs} fill={PAPER} stroke={PAPER} strokeWidth={13} strokeLinejoin="round">{l}</text><text x={W / 2} y={y0 + i * fs * 1.28} textAnchor="middle" fontFamily={FONT_HAND} fontSize={fs} fill={INK}>{l}</text></g>)}</svg>;
};
const BrandReveal: React.FC<{ f: number; W: number; H: number; o: Orient }> = ({ f, W, H, o }) => {
  if (f < B.brand - 4) return null;
  const a = seg(f, B.brand - 4, B.brand + 14), tg = seg(f, B.tagline, B.tagline + 16), t2 = seg(f, B.tagline + 14, B.tagline + 30), u = seg(f, B.url, B.url + 14);
  const v = o === "v"; const serif = "'Instrument Serif', Georgia, serif";
  return (
    <AbsoluteFill style={{ background: `rgba(248,247,251,${0.86 * a})`, alignItems: "center", justifyContent: v ? "flex-end" : "center", paddingBottom: v ? 250 : 0, paddingLeft: v ? 0 : 860 }}>
      <div style={{ textAlign: "center", color: CHAR, fontFamily: serif }}>
        <div style={{ fontSize: v ? 76 : 70, lineHeight: 1.08, opacity: tg, transform: `translateY(${(1 - tg) * 18}px)` }}>Let your money work for you.</div>
        <div style={{ fontSize: v ? 76 : 70, lineHeight: 1.08, opacity: t2, fontStyle: "italic", color: LAV, transform: `translateY(${(1 - t2) * 18}px)` }}>Not the other way around.</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: v ? 70 : 56, opacity: a }}><Wordmark size={v ? 84 : 72} color={CHAR} markBg={LAV} markFg={PORC} mark={a} /></div>
        <div style={{ marginTop: 26, fontFamily: "'Finium UI', Inter, sans-serif", fontSize: v ? 30 : 28, letterSpacing: "0.04em", color: CHAR, opacity: u }}>finium.si · Join the waitlist</div>
      </div>
    </AbsoluteFill>
  );
};
export const EpisodeFrame: React.FC<{ f: number; o: Orient; captions: boolean }> = ({ f, o, captions }) => {
  const W = o === "v" ? 1080 : 1920, H = o === "v" ? 1920 : 1080;
  const shot = SHOTS.find((s) => f >= s.from && f < s.to) ?? SHOTS[SHOTS.length - 1];
  const c: Ctx = { f, o, W, H, b: boilOf(f) };
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {shot.r(c)}
      {captions && <Captions f={f} W={W} H={H} o={o} />}
      <BrandReveal f={f} W={W} H={H} o={o} />
    </AbsoluteFill>
  );
};
export const FiniumYourSecondJobEpisode01: React.FC<{ orient?: Orient; captions?: boolean; audio?: boolean; from?: number }> = ({ orient = "v", captions = true, audio = true, from = 0 }) => {
  const f = useCurrentFrame() + from;
  return (
    <AbsoluteFill>
      <EpisodeFrame f={f} o={orient} captions={captions} />
      {audio && <Audio src={staticFile("audio/ep01/mix.wav")} startFrom={from} />}
    </AbsoluteFill>
  );
};
export { CHAR, LAV, PORC, INK, Figure, MARTIN, sofa, GREY_L };
