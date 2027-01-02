import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GREY_L, INK, INK2, InkDefs, PAPER, Paper, Grain, boilOf, strokeD } from "./ink";
import { Sketch, V3, makeCam, P2, depth } from "./persp";
import { ALEX, CLERKS, MARTIN, Figure } from "./figures";
import { FONT_DOC, buildRoom, person, papers, wallDoc } from "./room";

/** Clipboard carried in Martin's hands, readable document (EVENING SHIFT). */
export const Clipboard: React.FC<{ x: number; y: number; w: number; rot?: number; check?: number; seed?: number; facing?: boolean }> = ({ x, y, w, rot = 0, check = 1, seed = 1, facing = true }) => {
  const k = w / 300;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <path d={`M-150 0 L150 0 L150 414 L-150 414 Z`} fill="#E2E0D8" />
      <path d={strokeD([[-150, 0], [150, 0], [150, 414], [-150, 414], [-150, 0]], { w: 4, seed, overshoot: 3 })} fill={INK} />
      <rect x={-130} y={30} width={260} height={370} fill={PAPER} />
      <path d={strokeD([[-130, 30], [130, 30], [130, 400], [-130, 400], [-130, 30]], { w: 2.4, seed: seed + 1 })} fill={INK} />
      <path d="M-55 -14 L55 -14 L48 36 L-48 36 Z" fill={INK2} />
      {facing && <>
        <text x={0} y={80} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={33} fill={INK}>EVENING SHIFT</text>
        <path d={strokeD([[-110, 92], [110, 92]], { w: 2, seed: seed + 2 })} fill={INK} />
        <text x={0} y={124} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={17} fill={INK}>HOUSEHOLD FINANCIAL</text>
        <text x={0} y={146} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={17} fill={INK}>ADMINISTRATION</text>
        <text x={-112} y={200} fontFamily={FONT_DOC} fontSize={22} fill={INK}>EMPLOYEE:</text>
        <text x={30} y={200} fontFamily={FONT_DOC} fontWeight={700} fontSize={24} fill={INK}>ALEX</text>
        <path d={strokeD([[88, 180], [110, 180], [110, 202], [88, 202], [88, 180]], { w: 2.2, seed: seed + 3 })} fill={INK} />
        {check > 0 && <path d={strokeD([[90, 190], [98, 200], [116, 172]].slice(0, check >= 1 ? 3 : 2) as [number, number][], { w: 4, seed: seed + 4, taper: 0.3 })} fill={INK} />}
        <text x={-112} y={246} fontFamily={FONT_DOC} fontSize={22} fill={INK}>START TIME:</text>
        <text x={50} y={246} fontFamily={FONT_DOC} fontWeight={700} fontSize={24} fill={INK}>6:00 PM</text>
        <text x={-112} y={292} fontFamily={FONT_DOC} fontSize={22} fill={INK}>END TIME:</text>
        <text x={50} y={292} fontFamily={FONT_DOC} fontSize={24} fill={INK2}>—</text>
        {[0, 1, 2].map((i) => <path key={i} d={strokeD([[-112, 330 + i * 22], [60 + i * 20, 330 + i * 22]], { w: 1.2, seed: seed + 10 + i })} fill={INK2} />)}
      </>}
    </g>
  );
};

const Frame: React.FC<{ W: number; H: number; children: React.ReactNode }> = ({ W, H, children }) => (
  <AbsoluteFill><svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}><InkDefs /><Paper W={W} H={H} />{children}<Grain W={W} H={H} /></svg></AbsoluteFill>
);

// ------------------------------------------------------------------ STYLE FRAME 2: the office in the living room
export const SF2: React.FC<{ W?: number; H?: number }> = ({ W = 1080, H = 1920 }) => {
  const f = useCurrentFrame(); const b = boilOf(f);
  const cam = makeCam(W, H, [5.0, 13.4, -4.6], [2.55, 0.3, 4.8], 33, 20);
  const S = new Sketch(cam, b);
  buildRoom(S, { office: 1, frame: f, clock: "6:06", lampOn: false });
  // cast
  person(S, ALEX, { armL: { sh: 6, el: 6, hand: "hold" }, armR: { sh: 14, el: 30 }, turn: 0.5, eyes: [0.8, -0.3], brow: 0.9, mouth: "closed" }, [0.55, 0, 1.45], 1, { front: (J) => <Briefcase x={J.armL.w[0]} y={J.armL.w[1] + 7} /> });
  person(S, MARTIN, { armL: { sh: 10, el: 96, hand: "hold" }, armR: { sh: 8, el: 100, hand: "hold" }, turn: -0.35, mouth: "E", eyes: [-0.6, 0] }, [1.25, 0, 2.6], 2, { front: (J) => <Clipboard x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] - 30} w={24} rot={-4} facing={false} /> });
  person(S, CLERKS[0], { armL: { sh: 20, el: 70 }, armR: { sh: 20, el: 75 }, turn: -0.2, eyes: [0, 1], mouth: "closed" }, [2.0, 0, 2.95], 3, { dBias: 0.6 });
  person(S, CLERKS[1], { armL: { sh: 40, el: 140, hand: "hold" }, armR: { sh: 40, el: 140, hand: "hold" }, turn: 0.3, brow: 0.6, mouth: "sigh", lean: -4 }, [3.0, 0, 0.55], 4, { front: (J) => <PaperTower x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] + 2} h={95} seed={f} /> });
  person(S, CLERKS[2], { armL: { sh: 25, el: 60 }, armR: { sh: 80, el: 150, hand: "fist" }, turn: 0.2, eyes: [0, 1], mouth: "flat" }, [2.9, 0, 6.75], 5, { dBias: 0.5 });
  person(S, CLERKS[3], { armL: { sh: 20, el: 150, hand: "hold" }, armR: { sh: 12, el: 20 }, turn: -0.4, mouth: "E", eyes: [0.5, 0], headTilt: -8 }, [3.5, 0, 7.15], 6, { dBias: 0.5, front: (J) => <Receiver x={J.armL.w[0]} y={J.armL.w[1]} /> });
  person(S, CLERKS[4], { armL: { sh: 35, el: 70 }, armR: { sh: 35, el: 70 }, lean: 8, turn: 0.3, mouth: "closed", brow: -0.4 }, [4.55, 0, 2.35], 7, { dBias: 0.3 });
  cart(S, 4.2, 2.6, 8);
  return (
    <Frame W={W} H={H}>
      {S.render()}
      <text x={W - 40} y={H - 36} textAnchor="end" fontFamily={FONT_DOC} fontSize={22} fill={INK2}>style frame 2 · the second office</text>
    </Frame>
  );
};
export const Briefcase: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-20 4 L20 4 L21 34 L-21 34 Z" fill={INK2} opacity={0.85} />
    <path d={strokeD([[-20, 4], [20, 4], [21, 34], [-21, 34], [-20, 4]], { w: 0.9, seed: 3 })} fill={INK} />
    <path d={strokeD([[-6, 4], [-6, -2], [6, -2], [6, 4]], { w: 0.9, seed: 4 })} fill={INK} />
    <path d={strokeD([[-20, 12], [20, 12]], { w: 0.5, seed: 5 })} fill={PAPER} />
  </g>
);
export const PaperTower: React.FC<{ x: number; y: number; h: number; seed?: number }> = ({ x, y, h, seed = 0 }) => {
  const n = 22; const els: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const yy = y - (i * h) / n; const sway = Math.sin(i * 0.5 + seed / 20) * i * 0.18; const w = 30 + ((i * 7) % 5); els.push(<g key={i}><path d={`M${x - w / 2 + sway} ${yy} L${x + w / 2 + sway} ${yy} L${x + w / 2 + sway + 1} ${yy - h / n} L${x - w / 2 + sway + 1} ${yy - h / n} Z`} fill={PAPER} /><path d={strokeD([[x - w / 2 + sway, yy], [x + w / 2 + sway, yy]], { w: 0.6, seed: i })} fill={INK} /></g>); }
  els.push(<path key="e1" d={strokeD([[x - 15, y], [x - 15 + Math.sin(seed / 20) * 4, y - h]], { w: 0.9, seed: 99 })} fill={INK} />, <path key="e2" d={strokeD([[x + 15, y], [x + 15 + Math.sin(seed / 20) * 4, y - h]], { w: 0.9, seed: 98 })} fill={INK} />);
  return <g>{els}</g>;
};
export const Receiver: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-60)`}><path d="M-3 -14 Q0 -16 3 -14 L3 14 Q0 16 -3 14 Z" fill={INK2} /><path d={strokeD([[-3, -14], [3, -14], [3, 14], [-3, 14], [-3, -14]], { w: 0.8, seed: 2 })} fill={INK} /></g>
);
const cart = (S: Sketch, x: number, z: number, s: number) => {
  S.box([x - 0.35, 0.12, z], [x + 0.35, 0.62, z + 0.5], { s, tone: { front: 1, right: 2 }, extra: (K) => [K.line([[x - 0.33, 0.62, z + 0.05], [x + 0.33, 0.62, z + 0.05]], 1, s + 1)] });
  for (let i = 0; i < 7; i++) papers(S, x - 0.32 + i * 0.09, 0.62, z + 0.08, 8, s + 10 + i, { w: 0.07, dpt: 0.34, rot: 0 });
  for (const [wx, wz] of [[x - 0.3, z + 0.02], [x + 0.26, z + 0.02], [x - 0.3, z + 0.45], [x + 0.26, z + 0.45]]) S.box([wx, 0, wz], [wx + 0.05, 0.12, wz + 0.04], { s: s + wx * 3 + wz, w: 1.2 });
  S.box([x + 0.35, 0.6, z + 0.2], [x + 0.38, 1.0, z + 0.24], { s: s + 30, w: 1.4 });
};

// ------------------------------------------------------------------ STYLE FRAME 3: Martin with his clipboard
export const SF3: React.FC<{ W?: number; H?: number }> = ({ W = 1080, H = 1920 }) => {
  const f = useCurrentFrame(); const b = boilOf(f);
  const cam = makeCam(W, H, [3.8, 1.55, -1.4], [1.6, 1.0, 4.8], 52, 0);
  const S = new Sketch(cam, b);
  buildRoom(S, { office: 1, frame: f, clock: "6:06" });
  const bg = S.render();
  const s = 7.6; const x = W * 0.5, y = H * 0.92;
  return (
    <Frame W={W} H={H}>
      <g opacity={0.5}>{bg}</g>
      <rect width={W} height={H} fill={PAPER} opacity={0.35} />
      <ellipse cx={x} cy={y + 12} rx={230} ry={40} fill={GREY_L} opacity={0.6} />
      <Figure spec={MARTIN} pose={{ armL: { sh: 12, el: 98, hand: "hold" }, armR: { sh: 14, el: 104, hand: "hold" }, turn: -0.15, mouth: "rest", eyes: [0.2, 0.2], brow: -0.2, headTilt: 3 }} x={x} y={y} s={s} seed={2} boil={b} lw={3.2}
        front={(J) => <Clipboard x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] - 26} w={30} rot={-3} check={1} />} />
      <text x={W - 40} y={H - 36} textAnchor="end" fontFamily={FONT_DOC} fontSize={22} fill={INK2}>style frame 3 · Martin</text>
    </Frame>
  );
};

// ------------------------------------------------------------------ STYLE FRAME 4: 10 PM
export const SF4: React.FC<{ W?: number; H?: number }> = ({ W = 1080, H = 1920 }) => {
  const f = useCurrentFrame(); const b = boilOf(f);
  const cam = makeCam(W, H, [2.45, 2.05, 0.75], [2.3, 1.15, 3.2], 42, -40);
  const S = new Sketch(cam, b);
  buildRoom(S, { office: 1, frame: f, clock: "10:00", lampOn: true, dinner: true });
  // Alex behind the reception desk, elbow on the counter, head in hand
  const at: V3 = [2.3, 0.78, 2.9];
  const sc = 0; void sc;
  person(S, ALEX, { sit: true, armR: { sh: 34, el: 104, hand: "open" }, armL: { sh: 34, el: 108, hand: "hold" }, slump: 2, headTilt: 7, turn: 0.1, eyes: [0.3, 1.6], blink: 0.45, brow: -0.9, browAsym: 0.4, mouth: "flat" }, at, 1, { dBias: 0.55, shadow: false });
  // paperwork mountains on the counter and floor
  for (let i = 0; i < 6; i++) { const px = i < 3 ? 1.5 + i * 0.2 : 2.62 + (i - 3) * 0.16; papers(S, px, 1.0, 2.05 + (i % 2) * 0.18, 14 + ((i * 13) % 34), 700 + i, { d: depth(cam, [px, 1.1, 2.0]) - 0.8, w: 0.18 }); }
  for (let i = 0; i < 8; i++) papers(S, (i % 2 ? 3.2 : 1.05) + (i % 4 > 1 ? 0.3 : 0), 0, 1.55 + Math.floor(i / 4) * 0.3, 30 + ((i * 17) % 40), 720 + i);
  wallDoc(S, [2.15, 1.001, 2.5], [0.34, 0, 0], [0, 0, -0.24], 160, 110, <><text x={80} y={30} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={16} fill={INK}>PAYMENT SCHEDULE</text>{Array.from({ length: 6 }, (_, i) => <line key={i} x1={12} x2={148} y1={46 + i * 10} y2={46 + i * 10} stroke={INK2} strokeWidth={1.3} />)}</>, 740, { d: depth(cam, [1.7, 1.0, 2.3]) - 1 });
  return (
    <Frame W={W} H={H}>
      {S.render()}
      <text x={W - 40} y={H - 36} textAnchor="end" fontFamily={FONT_DOC} fontSize={22} fill={INK2}>style frame 4 · 10:00 PM</text>
    </Frame>
  );
};

// ------------------------------------------------------------------ STYLE FRAME 1: home, opening the front door
export const SF1: React.FC<{ W?: number; H?: number }> = ({ W = 1080, H = 1920 }) => {
  const f = useCurrentFrame(); const b = boilOf(f);
  const cam = makeCam(W, H, [2.2, 1.7, -5.0], [0.55, 1.55, 0], 44, -60);
  const S = new Sketch(cam, b);
  house(S, f);
  person(S, ALEX, { back: true, armL: { sh: 8, el: 6, hand: "hold" }, armR: { sh: 28, el: 12, hand: "fist" }, headTilt: -6, lean: 3 }, [0.62, 0.36, -0.55], 1, { front: (J) => <Briefcase x={J.armL.w[0]} y={J.armL.w[1] + 7} /> });
  return (
    <Frame W={W} H={H}>
      {S.render()}
      <text x={W - 40} y={H - 36} textAnchor="end" fontFamily={FONT_DOC} fontSize={22} fill={INK2}>style frame 1 · home</text>
    </Frame>
  );
};
/** HomeExterior: a modest two-storey terrace house, facade at z = 0 (door x 0–0.95), porch steps, letterbox, shrubs. */
export const house = (S: Sketch, f: number, doorOpen = 0.85) => {
  const FAR = 1e4; const els: React.ReactNode[] = [];
  const Wd = 5.2, Hh = 6.2;
  // ground + pavement lines
  els.push(...S.face([[-6, 0, -8], [8, 0, -8], [8, 0, 0], [-6, 0, 0]], { s: 1, edges: false }));
  for (let i = 0; i < 9; i++) els.push(S.line([[-6, 0, -1.2 - i * 0.9], [8, 0, -1.2 - i * 0.9]], 0.8, 2 + i, { color: INK2 }));
  for (let i = 0; i < 14; i++) els.push(S.line([[-6 + i * 1.1, 0, -1.2], [-6 + i * 1.1, 0, -8]], 0.6, 20 + i, { color: INK2 }));
  // facade with brick courses in a few patches, neighbouring houses at the sides
  els.push(...S.face([[-2.1, 0, 0], [Wd - 2.1, 0, 0], [Wd - 2.1, Hh, 0], [-2.1, Hh, 0]], { s: 40, w: 2.4 }));
  els.push(...S.face([[-2.1, Hh, 0], [Wd - 2.1, Hh, 0], [Wd - 2.1 - 0.3, Hh + 1.4, 1.6], [-2.1 + 0.3, Hh + 1.4, 1.6]], { s: 41, w: 2.2, wash: 1, hatch: { n: 14, axis: 0, w: 0.7 } }));
  els.push(...S.face([[Wd - 2.1, 0, 0], [Wd + 2, 0, 0], [Wd + 2, Hh - 0.3, 0], [Wd - 2.1, Hh - 0.3, 0]], { s: 42, w: 2, wash: 1 }));
  els.push(...S.face([[-6, 0, 0], [-2.1, 0, 0], [-2.1, Hh + 0.2, 0], [-6, Hh + 0.2, 0]], { s: 43, w: 2, wash: 1 }));
  // render courses: a few horizontal siding boards, drawn lightly
  for (let i = 1; i < 22; i++) if (i % 3) els.push(S.line([[-2.05, i * 0.27, -0.002], [-2.05 + 0.6 + (i * 37 % 11) * 0.12, i * 0.27, -0.002]], 0.6, 60 + i, { color: INK2 }));
  // windows: ground floor bay + upstairs
  const win = (x0: number, y0: number, w: number, h: number, s: number) => {
    els.push(...S.face([[x0, y0, -0.002], [x0 + w, y0, -0.002], [x0 + w, y0 + h, -0.002], [x0, y0 + h, -0.002]], { s, w: 2.2, wash: 1 }));
    for (let g = 0; g < 2; g++) els.push(S.line([[x0 + w * (0.12 + g * 0.1), y0 + h * 0.2, -0.003], [x0 + w * (0.28 + g * 0.1), y0 + h * 0.5, -0.003]], 0.8, s + 9 + g, { color: INK2 }));
    els.push(S.line([[x0 + w / 2, y0, -0.004], [x0 + w / 2, y0 + h, -0.004]], 2, s + 1)); els.push(S.line([[x0, y0 + h * 0.62, -0.004], [x0 + w, y0 + h * 0.62, -0.004]], 2, s + 2));
    els.push(...S.face([[x0 - 0.08, y0 - 0.1, -0.06], [x0 + w + 0.08, y0 - 0.1, -0.06], [x0 + w + 0.08, y0, -0.06], [x0 - 0.08, y0, -0.06]], { s: s + 3, w: 1.6 }));
  };
  win(1.35, 0.9, 1.5, 1.45, 80); win(-1.6, 3.6, 1.0, 1.3, 90); win(0.15, 3.6, 1.0, 1.3, 100); win(1.9, 3.6, 1.0, 1.3, 110);
  S.push(FAR, <g key={S.key()}>{els}</g>);
  // porch: two steps, canopy on brackets
  S.box([-0.35, 0, -0.7], [1.3, 0.18, 0], { s: 120, tone: { front: 1 } });
  S.box([-0.25, 0.18, -0.42], [1.2, 0.36, 0], { s: 121, tone: { front: 1 } });
  S.box([-0.45, 2.55, -0.75], [1.4, 2.65, 0], { s: 122, tone: { front: 1, top: 1 } });
  for (const bx of [-0.35, 1.25]) S.push(depth(S.cam, [bx, 2.4, -0.3]), <g key={S.key()}>{S.line([[bx, 2.55, -0.7], [bx, 2.2, -0.02], [bx, 2.55, -0.02]], 1.6, 123 + bx)}</g>);
  // door (ajar), frame, number, letterbox, doorbell, lamp
  const dEls: React.ReactNode[] = [];
  const dx0 = 0.02, dx1 = 0.95, dy0 = 0.36, dy1 = 2.4;
  S.push(depth(S.cam, [0.5, 1.4, 0]) + 0.6, <g key={S.key()}>{S.face([[dx0 - 0.08, dy0, -0.003], [dx1 + 0.08, dy0, -0.003], [dx1 + 0.08, dy1 + 0.08, -0.003], [dx0 - 0.08, dy1 + 0.08, -0.003]], { s: 130, w: 2 })}</g>);
  // dark gap where the door has swung in, with office light spilling out
  const dw = dx1 - dx0; const sw = doorOpen;
  const hingeX = dx1; const dp = (u: number, y: number): V3 => [hingeX - Math.cos(sw) * (1 - u) * dw, y, Math.sin(sw) * (1 - u) * dw];
  dEls.push(...S.face([dp(0, dy0), dp(1, dy0), dp(1, dy1), dp(0, dy1)], { s: 132, w: 2.4 }));
  for (const [u0, u1, y0, y1] of [[0.12, 0.88, 1.5, 2.25], [0.12, 0.88, 0.5, 1.35]]) dEls.push(...S.face([dp(u0, y0), dp(u1, y0), dp(u1, y1), dp(u0, y1)], { s: 133 + y0, w: 1.3 }));
  const lb = [dp(0.3, 1.38), dp(0.7, 1.38), dp(0.7, 1.45), dp(0.3, 1.45)] as V3[];
  dEls.push(...S.face(lb, { s: 140, w: 1.6, wash: 2 }));
  dEls.push(S.line([dp(0.1, 1.08), dp(0.1, 1.16)], 3.2, 141));
  dEls.push(S.text(dp(0.4, 2.2), [dw * 0.2 * Math.cos(sw), 0, -dw * 0.2 * Math.sin(sw)], [0, -0.14, 0], 60, 40, <text x={30} y={34} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={36} fill={INK}>14</text>));
  // glimpse through the doorway: filing cabinet edge, a clerk's silhouette, paper on the floor
  const ins: React.ReactNode[] = [];
  ins.push(...S.face([[dx0, dy0, -0.004], [dx1, dy0, -0.004], [dx1, dy1, -0.004], [dx0, dy1, -0.004]], { s: 135, w: 1.2, fill: "#FBFAF6" }));
  ins.push(...S.face([[0.08, dy0, 1.6], [0.55, dy0, 1.6], [0.55, dy0 + 1.3, 1.6], [0.08, dy0 + 1.3, 1.6]], { s: 136, w: 1.6, wash: 1 }));
  for (let i = 1; i < 4; i++) ins.push(S.line([[0.1, dy0 + i * 0.325, 1.598], [0.53, dy0 + i * 0.325, 1.598]], 1.1, 137 + i));
  for (let i = 0; i < 4; i++) ins.push(S.line([[0.26, dy0 + i * 0.325 + 0.2, 1.597], [0.37, dy0 + i * 0.325 + 0.2, 1.597]], 2, 141 + i));
  ins.push(S.line([[0.62, dy0 + 0.95, 2.6], [0.92, dy0 + 0.95, 2.6]], 1.4, 146)); ins.push(...S.face([[0.62, dy0 + 0.95, 2.6], [0.92, dy0 + 0.95, 2.6], [0.92, dy0 + 1.2, 2.6], [0.62, dy0 + 1.2, 2.6]], { s: 147, w: 1.2 }));
  ins.push(...S.face([[0.5, dy0 + 0.001, 0.4], [0.85, dy0 + 0.001, 0.35], [0.9, dy0 + 0.001, 0.62], [0.55, dy0 + 0.001, 0.66]], { s: 148, w: 1.1 }));
  S.push(depth(S.cam, [0.5, 1.4, 0]) + 0.5, <g key={S.key()}>{ins}</g>);
  S.push(depth(S.cam, [0.95, 1.4, 0.4]) - 0.02, <g key={S.key()}>{dEls.slice(0, 0)}</g>);
  S.push(depth(S.cam, [0.5, 1.4, 0]) + 0.05, <g key={S.key()}>{dEls}</g>);
  // a few sheets of paper already escaping over the threshold, and the ring of a telephone
  wallDoc(S, [0.05, 0.362, -0.25], [0.2, 0, -0.03], [0.03, 0, 0.16], 60, 50, null, 150, { d: depth(S.cam, [0.1, 0.36, -0.2]) - 0.1 });
  wallDoc(S, [0.2, 0.362, -0.38], [0.18, 0, 0.05], [-0.04, 0, 0.15], 60, 50, null, 151, { d: depth(S.cam, [0.2, 0.36, -0.3]) - 0.1 });
  const rp = P2(S.cam, [0.12, 1.9, -0.02]);
  S.push(1, <g key={S.key()}>{Math.floor(f / 9) % 3 !== 2 && [0, 1, 2].map((i) => <path key={i} d={strokeD([[rp[0] - 14 - i * 12, rp[1] - 10 - i * 8], [rp[0] - 24 - i * 14, rp[1] - 30 - i * 10]], { w: 2, seed: 9 + i })} fill={INK} />)}</g>);
  // letterbox post, doorbell, wall lamp
  S.box([-1.5, 0, -1.3], [-1.2, 1.05, -1.05], { s: 160, tone: { front: 1, right: 2 }, extra: (K) => [K.line([[-1.46, 0.85, -1.302], [-1.24, 0.85, -1.302]], 2.6, 161)] });
  S.box([1.07, 1.35, -0.03], [1.13, 1.43, 0], { s: 162, w: 1.4 });
  // shrubs (scalloped ink blobs) and a small tree
  for (const [sx, sz, sr] of [[-1.2, -0.4, 0.55], [2.0, -0.45, 0.65], [3.1, -0.4, 0.5]]) shrub(S, sx, sz, sr, 170 + sx * 10);
};
export const shrub = (S: Sketch, x: number, z: number, r: number, s: number) => {
  const C = S.cam; const p = P2(C, [x, r * 0.8, z]); const sc = (P2(C, [x + r, r * 0.8, z])[0] - p[0]);
  const pts: [number, number][] = []; const n = 14;
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; const bump = 1 + 0.12 * Math.sin(i * 2.7 + s); pts.push([p[0] + Math.cos(a) * sc * bump, p[1] + Math.sin(a) * sc * 0.85 * bump]); }
  pts.push([p[0] + sc, p[1] + sc * 0.55]); pts.push([p[0] - sc, p[1] + sc * 0.55]);
  const els: React.ReactNode[] = [<path key="f" d={`M${pts.map((q) => q.join(" ")).join("L")}Z`} fill={PAPER} />];
  els.push(<path key="o" d={strokeD(pts.slice(0, n + 1), { w: 2, seed: S.seed(s), jitter: 1.4 })} fill={INK} />);
  els.push(<path key="g" d={strokeD([pts[n + 1], pts[n + 2]], { w: 1.8, seed: S.seed(s + 1) })} fill={INK} />);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1.15 + i * 0.1); els.push(<path key={`l${i}`} d={strokeD([[p[0] + Math.cos(a) * sc * 0.6, p[1] + Math.sin(a) * sc * 0.5], [p[0] + Math.cos(a) * sc * 0.45, p[1] + Math.sin(a) * sc * 0.38 + 6]], { w: 1, seed: S.seed(s + 5 + i) })} fill={INK2} />); }
  S.push(depth(C, [x, 0.3, z]), <g key={S.key()}>{els}</g>);
};

export const StyleSheet: React.FC = () => {
  const f = useCurrentFrame();
  const F = [SF1, SF2, SF3, SF4][Math.min(3, Math.floor(f))];
  return <F />;
};
export { Figure, INK };
