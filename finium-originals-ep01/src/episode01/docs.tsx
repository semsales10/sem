import React from "react";
import { GREY_L, INK, INK2, PAPER, Pt, rng, smooth, strokeD } from "./ink";
import { Sketch, V3, P2, makeCam } from "./persp";
import { FONT_DOC, OrgChartArt, cabinet, chair, clockOnWall, computer, lamp, papers, person, table, wallDoc } from "./room";
import { ALEX, CLERKS, Spec } from "./figures";
import { Clipboard } from "./StyleFrames";

/** AnimatedDocument / CompensationStatement / OrganizationalChart inserts: readable, hand-inked, fictional. */
const Sheet: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; seed?: number; children?: React.ReactNode }> = ({ x, y, w, h, rot = 0, seed = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 14} y={-h / 2 + 16} width={w} height={h} fill={GREY_L} opacity={0.6} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={PAPER} />
    <path d={strokeD([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2]], { w: 3, seed, overshoot: 4 })} fill={INK} />
    <g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g>
  </g>
);
/** A long thin hand (Martin's) holding or pointing at a document edge. */
export const Hand: React.FC<{ x: number; y: number; rot?: number; s?: number; point?: boolean; seed?: number; cuff?: boolean }> = ({ x, y, rot = 0, s = 1, point, seed = 1, cuff = true }) => {
  const pts: Pt[] = point
    ? [[0, -14], [40, -16], [62, -12], [128, -8], [132, 0], [64, 4], [70, 12], [40, 18], [0, 16]]
    : [[0, -16], [46, -20], [78, -26], [96, -20], [84, -10], [92, -2], [88, 8], [70, 12], [40, 18], [0, 16]];
  const sm = smooth(pts, 3);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {cuff && <><rect x={-160} y={-24} width={150} height={48} fill={GREY_L} /><path d={strokeD([[-160, -24], [-10, -24], [-10, 24], [-160, 24]], { w: 3, seed: seed + 1 })} fill={INK} /><rect x={-14} y={-19} width={22} height={38} fill={PAPER} /><path d={strokeD([[-14, -19], [8, -19], [8, 19], [-14, 19]], { w: 2.5, seed: seed + 2 })} fill={INK} /></>}
      <path d={`M${sm.map((p) => p.join(" ")).join("L")}Z`} fill={PAPER} />
      <path d={strokeD(sm, { w: 3, seed })} fill={INK} />
      {!point && [0, 1].map((i) => <path key={i} d={strokeD([[52, -8 + i * 9], [82, -6 + i * 8]], { w: 1.6, seed: seed + 5 + i })} fill={INK2} />)}
      <path d={strokeD([[10, 2], [30, 4]], { w: 1.4, seed: seed + 9 })} fill={INK2} />
    </g>
  );
};

export const ClipInsert: React.FC<{ W: number; H: number; t: number; check: number }> = ({ W, H, t, check }) => {
  const k = Math.min(W * 0.72, H * 0.45) / 330; const y = H / 2 + (1 - t) * 40;
  return (
    <g>
      <Clipboard x={W / 2} y={y - 207 * k * 1.3} w={300 * k * 1.3} rot={-2} check={check} />
      <Hand x={W / 2 - 200 * k * 1.3} y={y - 40 * k} s={k * 0.9} rot={-4} />
      <Hand x={W / 2 + 200 * k * 1.3} y={y - 60 * k} s={k * 0.9} rot={184} seed={5} />
    </g>
  );
};
export const ChartInsert: React.FC<{ W: number; H: number; names: number; t: number }> = ({ W, H, names, t }) => {
  const w = Math.min(W * 0.86, H * 0.62 * 0.64), h = w * 1.56;
  return <Sheet x={W / 2} y={H / 2 - (1 - t) * 30} w={w} h={h} rot={-1}><OrgChartArt w={w} h={h} names={names} /></Sheet>;
};
export const PayInsert: React.FC<{ W: number; H: number; t: number; point: number; zero: number }> = ({ W, H, t, point, zero }) => {
  const w = Math.min(W * 0.84, H * 0.6 * 0.72), h = w * 1.36; const u = w / 600;
  const T = (y: number, s: number, txt: string, b = false, c = INK, a: "middle" | "start" = "middle", x = 300) => <text x={x * u} y={y * u} textAnchor={a} fontFamily={FONT_DOC} fontWeight={b ? 700 : 400} fontSize={s * u} fill={c}>{txt}</text>;
  return (
    <g>
      <Sheet x={W / 2} y={H / 2 + (1 - t) * 60} w={w} h={h} rot={1} seed={3}>
        {T(62, 22, "DEPARTMENT OF FINANCIAL ADMINISTRATION", true)}
        {T(92, 15, "Household division", false, INK2)}
        <path d={strokeD([[40 * u, 112 * u], [560 * u, 112 * u]], { w: 2.4, seed: 4 })} fill={INK} />
        {T(150, 24, "EMPLOYEE COMPENSATION STATEMENT", true)}
        {T(205, 19, "Employee ......................... ALEX", false, INK, "start", 50)}
        {T(238, 19, "Position ... Household Financial Admin.", false, INK, "start", 50)}
        {T(271, 19, "Hours ......... evenings, weekends, and", false, INK, "start", 50)}
        {T(298, 19, "                whenever necessary", false, INK, "start", 50)}
        {T(360, 24, "ANNUAL SALARY", true)}
        <g opacity={zero}>{T(500, 132, "$0.00", true)}</g>
        <path d={strokeD([[110 * u, 530 * u], [490 * u, 530 * u]], { w: 3, seed: 6 })} fill={INK} />
        <path d={strokeD([[110 * u, 542 * u], [490 * u, 542 * u]], { w: 2, seed: 7 })} fill={INK} />
        {T(620, 19, "Benefits ................... see note *", false, INK, "start", 50)}
        {T(652, 19, "Overtime ............... not applicable", false, INK, "start", 50)}
        {T(735, 17, "* It's your own money.", false, INK, "start", 50)}
        {T(790, 14, "Fictional document. Not a real agency.", false, INK2)}
      </Sheet>
      {point > 0.01 && <Hand x={W / 2 - w * 0.62 + point * w * 0.18} y={H / 2 + h * 0.34} s={u * 1.1} point rot={-6} seed={11} />}
    </g>
  );
};
export const ReviewInsert: React.FC<{ W: number; H: number; t: number; tick: number }> = ({ W, H, t, tick }) => {
  const w = Math.min(W * 0.8, H * 0.55 * 0.72), h = w * 1.3; const u = w / 600;
  const T = (y: number, s: number, txt: string, b = false, a: "middle" | "start" = "middle", x = 300) => <text x={x * u} y={y * u} textAnchor={a} fontFamily={FONT_DOC} fontWeight={b ? 700 : 400} fontSize={s * u} fill={INK}>{txt}</text>;
  return (
    <Sheet x={W / 2} y={H / 2 + (1 - t) * 50} w={w} h={h} rot={-1.5} seed={9}>
      {T(70, 26, "PERFORMANCE REVIEW", true)}
      {T(104, 15, "Evening shift · household finance")}
      {T(180, 20, "Employee ................... ALEX", false, "start", 50)}
      {T(215, 20, "Shift ......... 6:00 PM – 10:42 PM", false, "start", 50)}
      {T(250, 20, "Bills processed ................ 14", false, "start", 50)}
      {T(285, 20, "Subscriptions reviewed ......... 9", false, "start", 50)}
      {T(320, 20, "Savings moved to ..... NEXT MONTH", false, "start", 50)}
      {T(355, 20, "Hours of leisure ................ 0", false, "start", 50)}
      {T(440, 22, "OVERALL:", true, "start", 50)}
      {T(440, 22, "Excellent", false, "start", 220)}
      <path d={strokeD([[470 * u, 415 * u], [520 * u, 415 * u], [520 * u, 465 * u], [470 * u, 465 * u], [470 * u, 415 * u]], { w: 2.4, seed: 12 })} fill={INK} />
      {tick > 0 && <path d={strokeD(([[476, 440], [494, 458], [540, 390]] as Pt[]).slice(0, tick >= 1 ? 3 : 2).map((p) => [p[0] * u, p[1] * u] as Pt), { w: 6 * u, seed: 13, taper: 0.3 })} fill={INK} />}
      {T(560, 17, "Next shift begins: tomorrow, 6:00 PM", false, "start", 50)}
    </Sheet>
  );
};

// ------------------------------------------------------------------ AnalogClock (opening close-up, 4:59 → 5:00)
export const BigClock: React.FC<{ W: number; H: number; f: number; tickAt: number; boil: number }> = ({ W, H, f, tickAt, boil }) => {
  const R = Math.min(W, H) * 0.36; const cx = W / 2, cy = H / 2;
  const mm = f >= tickAt ? 0 : 59; const jolt = f >= tickAt && f < tickAt + 3 ? (f - tickAt === 0 ? 1.6 : -0.6) : 0;
  const mA = ((mm + jolt / 6) / 60) * Math.PI * 2, hA = (((f >= tickAt ? 5 : 4) + mm / 60) / 12) * Math.PI * 2; const sA = ((f / 30) % 60 / 60) * Math.PI * 2 + 5.0;
  const sd = boil * 11;
  const ring = (r: number, w: number, s: number) => <path d={strokeD(Array.from({ length: 49 }, (_, i) => [cx + Math.cos((i / 48) * 6.283) * r, cy + Math.sin((i / 48) * 6.283) * r] as Pt), { w, seed: s + sd, closed: true, jitter: 1.2 })} fill={INK} />;
  const hand = (a: number, len: number, w: number, s: number, tail = 0.12) => <path d={strokeD([[cx - Math.sin(a) * R * tail, cy + Math.cos(a) * R * tail], [cx + Math.sin(a) * R * len, cy - Math.cos(a) * R * len]], { w, seed: s + sd, taper: 0.1 })} fill={INK} />;
  return (
    <g>
      <rect width={W} height={H} fill={PAPER} />
      {/* wall behind: a few hand-ruled lines */}
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={strokeD([[0, H * (0.1 + i * 0.1)], [W, H * (0.1 + i * 0.1) + 6]], { w: 0.9, seed: 400 + i + sd })} fill={GREY_L} />)}
      <circle cx={cx + 18} cy={cy + 22} r={R * 1.06} fill={GREY_L} opacity={0.5} />
      <circle cx={cx} cy={cy} r={R * 1.06} fill={PAPER} />
      {ring(R * 1.06, 7, 1)}{ring(R * 0.97, 3, 2)}
      {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; const big = i % 5 === 0; return <path key={i} d={strokeD([[cx + Math.sin(a) * R * (big ? 0.8 : 0.86), cy - Math.cos(a) * R * (big ? 0.8 : 0.86)], [cx + Math.sin(a) * R * 0.92, cy - Math.cos(a) * R * 0.92]], { w: big ? 5 : 1.8, seed: 20 + i + sd })} fill={INK} />; })}
      {[12, 3, 6, 9].map((n, i) => { const a = (i / 4) * Math.PI * 2; return <text key={n} x={cx + Math.sin(a) * R * 0.66} y={cy - Math.cos(a) * R * 0.66 + R * 0.06} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={R * 0.17} fill={INK}>{n}</text>; })}
      <text x={cx} y={cy + R * 0.36} textAnchor="middle" fontFamily={FONT_DOC} fontSize={R * 0.06} fill={INK2}>OFFICE STANDARD</text>
      {hand(hA, 0.48, 12, 60)}{hand(mA, 0.76, 7, 61)}{hand(sA, 0.82, 2, 62, 0.2)}
      <circle cx={cx} cy={cy} r={R * 0.035} fill={INK} />
    </g>
  );
};

// ------------------------------------------------------------------ AlexWorkplace
export const COLLEAGUE: Spec = { ...CLERKS[3], hair: "parted", glasses: undefined, tie: true, H: 176, shirtTone: 1 };
export const workplace = (S: Sketch, f: number) => {
  const FAR = 1e4; const W = 8, D = 7, H = 2.8; const els: React.ReactNode[] = [];
  els.push(...S.face([[0, 0, 0], [W, 0, 0], [W, 0, D], [0, 0, D]], { s: 1, w: 2.2 }));
  for (let i = 1; i < 16; i++) els.push(S.line([[0, 0.001, (D * i) / 16], [W, 0.001, (D * i) / 16]], 0.7, 10 + i, { color: INK2 }));   // carpet tiles
  for (let i = 1; i < 18; i++) els.push(S.line([[(W * i) / 18, 0.001, 0], [(W * i) / 18, 0.001, D]], 0.5, 40 + i, { color: GREY_L }));
  els.push(...S.face([[0, 0, D], [W, 0, D], [W, H, D], [0, H, D]], { s: 2, w: 2.2 }));
  els.push(...S.face([[0, 0, 0], [0, 0, D], [0, H, D], [0, H, 0]], { s: 3, w: 2.2, wash: 1 }));
  // windows on the back wall with evening sky and a distant skyline
  for (let k = 0; k < 4; k++) {
    const x0 = 0.6 + k * 1.9, x1 = x0 + 1.5;
    els.push(...S.face([[x0, 0.9, D - 0.003], [x1, 0.9, D - 0.003], [x1, 2.4, D - 0.003], [x0, 2.4, D - 0.003]], { s: 60 + k, w: 2 }));
    els.push(S.line([[(x0 + x1) / 2, 0.9, D - 0.005], [(x0 + x1) / 2, 2.4, D - 0.005]], 1.4, 70 + k));
    const r = rng(k + 5); let x = x0 + 0.05; while (x < x1 - 0.1) { const bw = 0.12 + r() * 0.2, bh = 0.15 + r() * 0.45; els.push(S.line([[x, 0.9, D - 0.004], [x, 0.9 + bh, D - 0.004], [Math.min(x1 - 0.05, x + bw), 0.9 + bh, D - 0.004], [Math.min(x1 - 0.05, x + bw), 0.9, D - 0.004]], 0.8, 80 + k * 10 + x * 9, { color: INK2, overshoot: 0 })); x += bw + 0.03; }
  }
  // the doorway on the left wall Alex leaves through
  els.push(...S.face([[0.004, 0, 1.0], [0.004, 0, 2.0], [0.004, 2.1, 2.0], [0.004, 2.1, 1.0]], { s: 5, w: 2.2, fill: "#FCFBF7" }));
  els.push(S.text([0.006, 2.45, 1.2], [0, 0, 0.6], [0, -0.2, 0], 120, 40, <text x={60} y={30} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={26} fill={INK}>EXIT</text>));
  els.push(clockOnWall(S, [4.0, 2.55, D - 0.004], 0.2, f < 15 ? "4:59" : "5:00", 90));
  S.push(FAR, <g key={S.key()}>{els}</g>);
  // desks in rows: each with a monitor, papers, a mug, a lamp
  const desks: [number, number][] = [[1.6, 1.4], [3.6, 1.4], [5.6, 1.4], [1.6, 3.6], [3.6, 3.6], [5.6, 3.6], [1.6, 5.6], [5.6, 5.6]];
  desks.forEach(([x, z], i) => {
    table(S, x, z, x + 1.4, z + 0.7, 0.74, 100 + i * 10);
    S.box([x + 1.4, 0, z], [x + 1.44, 1.2, z + 0.7], { s: 103 + i * 10, w: 1.4, tone: { right: 1 } }); // divider
    if (i !== 0) computer(S, x + 0.5, 0.74, z + 0.3, 104 + i * 10, true);
    papers(S, x + 0.1, 0.74, z + 0.12, 4 + (i % 3) * 4, 105 + i * 10, { w: 0.22, dpt: 0.16 });
    if (i % 2 === 0) S.box([x + 1.1, 0.74, z + 0.15], [x + 1.18, 0.84, z + 0.23], { s: 106 + i * 10, w: 1.2 }); // mug
    if (i === 2 || i === 4) lamp(S, x + 1.2, z + 0.5, 0.36 + 0.74, 107 + i * 10);
    chair(S, x + 0.5, z - 0.5, 108 + i * 10, false);
  });
  cabinet(S, 7.3, 2.4, 0.5, 0.55, 1.32, 190, { drawers: 4, face: "-z" });
  cabinet(S, 7.3, 4.6, 0.5, 0.55, 1.32, 191, { drawers: 4, face: "-z" });
};
/** Alex's own desk (front-left, desk 0): laptop with an animated lid. */
export const laptop = (S: Sketch, x: number, y: number, z: number, lid: number, s: number) => {
  // hinge on the camera-side edge: the screen faces the user sitting behind the desk (+z)
  S.box([x, y, z], [x + 0.36, y + 0.02, z + 0.25], { s, w: 1.4 });
  const a = Math.PI - lid * 1.75; // lid angle from the base plane
  const top = (u: number): V3 => [x + u * 0.36, y + 0.02 + Math.sin(a) * 0.24, z - Math.cos(a) * 0.24];
  const pts: V3[] = [[x, y + 0.02, z], [x + 0.36, y + 0.02, z], top(1), top(0)];
  const c = pts.reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4, m[2] + p[2] / 4] as V3, [0, 0, 0] as V3);
  S.push(Math.hypot(c[0] - S.cam.pos[0], c[1] - S.cam.pos[1], c[2] - S.cam.pos[2]) - 0.05, <g key={S.key()}>{S.face(pts, { s: s + 1, w: 1.6, wash: 1 })}</g>);
};
export { makeCam, P2, person, ALEX, wallDoc };
