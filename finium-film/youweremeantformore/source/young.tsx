import React from "react";
import { ALEX, Person, sit, type Spec } from "../flagship/rig";
import { Glow, Layer, camPath, useFmt, type Cam } from "../flagship/kit";
import { P, mixHex, shade } from "../flagship/theme";
import { clamp01, ease, hash, lerp, out, win } from "../flagship/timeline";
import { Bubble, Sheet } from "./dreams";

/** Young Alex: same hair and colouring, pyjamas. */
export const YOUNG: Spec = { ...ALEX, name: "Young Alex", child: true, jacket: false, top: "#C9BCEB", inner: undefined, pants: "#6F7FA6", shoes: "#F8F7FB" };
/** Bedroom window — shared with the adult window for the match cut. World coords. */
export const WIN = { x: -40, y: -1180, w: 640, h: 820 };
export const winCenter = { x: WIN.x + WIN.w / 2, y: WIN.y + WIN.h / 2 };
const DESK_Y = -126;

/** dream i: draw [s, s+0.85], lift [s+0.8, s+1.7], alive from s+1.25 */
export const dreamStart = (i: number) => 0.35 + i * 1.12;
const skyPos = (v: boolean, i: number): [number, number, number] =>
  v
    ? ([[-80, -1180, 0.85], [560, -1060, 0.8], [250, -1500, 0.85], [-60, -1790, 0.75], [560, -1840, 0.75]] as [number, number, number][])[i]
    : ([[-500, -700, 0.95], [-80, -1080, 0.85], [620, -1110, 0.9], [1020, -700, 0.9], [1290, -1120, 0.75]] as [number, number, number][])[i];

export const NightSky: React.FC<{ t: number; x: number; y: number; w: number; h: number; dawn?: number }> = ({ t, x, y, w, h, dawn = 0 }) => {
  const top = mixHex("#2F2A55", "#B7A6DB", dawn), mid = mixHex("#4E3F7C", "#E9C9D8", dawn), bot = mixHex("#8C6FA8", "#F8D9A8", dawn);
  return (
    <g>
      <defs>
        <linearGradient id={`ns${Math.round(dawn * 100)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} /><stop offset="0.6" stopColor={mid} /><stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#ns${Math.round(dawn * 100)})`} />
      {Array.from({ length: 34 }).map((_, i) => (
        <circle key={i} cx={x + hash(i) * w} cy={y + hash(i + 50) * h * 0.65} r={1.6 + hash(i + 9) * 2.4} fill={P.white} opacity={(1 - dawn) * (0.35 + 0.55 * Math.abs(Math.sin(t * 1.3 + i)))} />
      ))}
      <circle cx={x + w * 0.74} cy={y + h * 0.2} r={44} fill="#FFF3D9" opacity={1 - dawn} />
      <circle cx={x + w * 0.74} cy={y + h * 0.2} r={120} fill="url(#gl-white)" opacity={0.4 * (1 - dawn)} />
      {/* far rooftops */}
      {Array.from({ length: 9 }).map((_, i) => {
        const bx = x + i * (w / 8) - 30, bh = 90 + hash(i + 3) * 170;
        return (
          <g key={i}>
            <rect x={bx} y={y + h - bh} width={w / 8 + 10} height={bh} fill={mixHex("#3E3566", "#B8A5CF", dawn)} />
            {[0, 1, 2].map((j) => <rect key={j} x={bx + 14 + j * 22} y={y + h - bh + 22} width={10} height={14} fill={P.warm} opacity={hash(i * 3 + j) > 0.45 ? 0.85 * (1 - dawn * 0.8) : 0.1} />)}
          </g>
        );
      })}
    </g>
  );
};

export const YoungScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  // which dream is being drawn now
  const cur = Math.max(0, Math.min(4, Math.floor((t - 0.35) / 1.12)));
  const ds = dreamStart(cur);
  const drawK = clamp01((t - ds) / 0.85);
  const drawing = t > 0.3 && t < 5.95 && drawK < 1;
  const scribble = drawing ? Math.sin(t * 22) * 7 : 0;
  const lookUp = win(t, 5.9, 6.4);
  const pose = sit({ lean: 16 - 14 * lookUp, head: 20 - 30 * lookUp, armN: [lerp(74 + scribble, 40, lookUp), lerp(26, 40, lookUp)], armF: [58, 30], legN: [88, -40 + 10 * Math.sin(t * 2.2)], legF: [84, -48 - 10 * Math.sin(t * 2.2)], mouth: 0.5 + 0.4 * lookUp, eyes: 1 });
  const R: Cam = v ? { x: 230, y: -1100, z: 0.95 } : { x: 260, y: -880, z: 0.82 };
  const cam = camPath(
    v
      ? [
          { t: 0, c: { x: 80, y: -380, z: 1.7 } },
          { t: 2.4, c: { x: 200, y: -900, z: 1.0 } },
          { t: 5.6, c: { x: 240, y: -1180, z: 0.9 } },
          { t: 7.2, c: { x: winCenter.x, y: winCenter.y, z: 2.6 } },
        ]
      : [
          { t: 0, c: { x: 40, y: -320, z: 1.55 } },
          { t: 2.4, c: { x: 200, y: -640, z: 0.9 } },
          { t: 5.6, c: { x: 280, y: -760, z: 0.72 } },
          { t: 7.2, c: { x: winCenter.x, y: winCenter.y, z: 2.2 } },
        ],
    t,
  );
  const lamp = 0.85 + 0.05 * Math.sin(t * 3);
  return (
    <g>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill="#2A2440" />
      <Layer cam={cam} r={R} d={0.55}>
        <NightSky t={t} x={WIN.x - 2600} y={-3400} w={6000} h={3000} />
      </Layer>
      <Layer cam={cam} r={R} d={1}>
        {/* walls (open upper wall dissolves into sky as dreams grow) */}
        <g opacity={1 - 0.65 * win(t, 2.6, 5.4)}>
          <rect x={-1400} y={-1500} width={3000} height={1500} fill="#5B4E82" />
          <rect x={-1400} y={-380} width={3000} height={380} fill="#4F4374" />
        </g>
        <rect x={-1400} y={-380} width={3000} height={8} fill="#433867" />
        {/* window */}
        <rect x={WIN.x - 30} y={WIN.y - 30} width={WIN.w + 60} height={WIN.h + 60} rx={10} fill="#463A6C" />
        <NightSky t={t} x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} />
        <path d={`M ${WIN.x + WIN.w / 2} ${WIN.y} L ${WIN.x + WIN.w / 2} ${WIN.y + WIN.h} M ${WIN.x} ${WIN.y + WIN.h * 0.45} L ${WIN.x + WIN.w} ${WIN.y + WIN.h * 0.45}`} stroke="#463A6C" strokeWidth={18} />
        <rect x={WIN.x - 50} y={WIN.y + WIN.h + 20} width={WIN.w + 100} height={26} rx={6} fill="#6E6096" />
        {/* curtains */}
        <path d={`M ${WIN.x - 120} ${WIN.y - 60} Q ${WIN.x - 40 + 8 * Math.sin(t)} ${WIN.y + 300} ${WIN.x - 110} ${WIN.y + WIN.h + 40} L ${WIN.x - 190} ${WIN.y + WIN.h + 40} L ${WIN.x - 190} ${WIN.y - 60} Z`} fill="#8F7CC0" />
        <path d={`M ${WIN.x + WIN.w + 120} ${WIN.y - 60} Q ${WIN.x + WIN.w + 40 + 8 * Math.sin(t + 1)} ${WIN.y + 300} ${WIN.x + WIN.w + 110} ${WIN.y + WIN.h + 40} L ${WIN.x + WIN.w + 190} ${WIN.y + WIN.h + 40} L ${WIN.x + WIN.w + 190} ${WIN.y - 60} Z`} fill="#8F7CC0" />
        <rect x={WIN.x - 220} y={WIN.y - 80} width={WIN.w + 440} height={14} rx={7} fill="#3A3058" />
        {/* drawings pinned on the wall */}
        {[[-520, -900, -4], [-360, -760, 5], [-560, -620, 2], [820, -880, -6], [880, -660, 4]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
            <rect x={-60} y={-46} width={120} height={92} fill="#F3EEE6" opacity={0.85} />
            <path d={["M -40 26 L -10 -20 L 10 6 L 36 -26", "M -30 30 L -30 -20 L 30 -20 L 30 30", "M -40 0 Q 0 -40 40 0", "M -36 20 L 0 -24 L 36 20 Z", "M -30 24 L -30 -4 L 0 -24 L 30 -4 L 30 24"][i]} stroke={["#9179CB", "#E39A5B", "#7E9C7A", "#6F7FA6", "#E98CA0"][i]} strokeWidth={5} fill="none" />
            <circle cx={0} cy={-40} r={5} fill="#E39A5B" />
          </g>
        ))}
        {/* bed */}
        <g>
          <rect x={-1220} y={-300} width={620} height={220} rx={24} fill="#7D6EAE" />
          <rect x={-1240} y={-460} width={40} height={460} rx={10} fill="#3E3366" />
          <rect x={-1220} y={-330} width={180} height={70} rx={30} fill="#EDE6F6" />
          <path d="M -1040 -300 Q -820 -350 -600 -300 L -600 -120 L -1040 -120 Z" fill="#B3A3DE" />
          <path d="M -1000 -260 L -660 -270" stroke="#9A89CC" strokeWidth={6} />
          <rect x={-1220} y={-90} width={620} height={90} fill="#3E3366" />
        </g>
        {/* rug */}
        <ellipse cx={180} cy={20} rx={640} ry={36} fill="#6A5B98" />
        {/* desk + chair */}
        <g>
          <rect x={-60} y={DESK_Y - 6} width={640} height={22} rx={6} fill="#A88566" />
          <rect x={-40} y={DESK_Y + 14} width={18} height={-DESK_Y - 14} fill="#7A5E49" />
          <rect x={540} y={DESK_Y + 14} width={18} height={-DESK_Y - 14} fill="#7A5E49" />
          <rect x={360} y={DESK_Y + 14} width={200} height={70} rx={4} fill="#93735A" />
          {/* crayons cup */}
          <rect x={480} y={DESK_Y - 70} width={40} height={64} rx={8} fill="#E98CA0" />
          {["#9179CB", "#F2C55C", "#7E9C7A", "#6F7FA6"].map((c, i) => <rect key={i} x={484 + i * 9} y={DESK_Y - 100 - (i % 2) * 10} width={7} height={40} rx={3} fill={c} />)}
          {/* stack of finished drawings */}
          {[0, 1, 2].map((i) => <rect key={i} x={340 + i * 4} y={DESK_Y - 12 - i * 4} width={110} height={6} fill="#F3EEE6" />)}
          {/* the sheet being drawn (perspective-squashed) */}
          {t < 5.95 ? (
            <g transform={`translate(190,${DESK_Y - 8}) scale(0.3,0.1)`}>
              <Sheet i={cur} k={drawK} t={t} />
            </g>
          ) : null}
          {/* desk lamp */}
          <g transform={`translate(${-10},${DESK_Y - 6})`}>
            <rect x={-20} y={-8} width={40} height={8} rx={3} fill={P.charcoal} />
            <path d="M 0 -8 L 30 -120 L 110 -150" stroke={P.charcoal} strokeWidth={8} fill="none" />
            <path d="M 96 -168 L 150 -150 L 130 -118 Z" fill={P.charcoal} />
          </g>
          <Glow x={170} y={DESK_Y - 40} r={460} c="warm" a={lamp} />
          {/* chair */}
          <rect x={-250} y={-200} width={150} height={16} rx={6} fill="#7A5E49" />
          <rect x={-250} y={-520} width={16} height={520} rx={6} fill="#7A5E49" />
          <rect x={-120} y={-190} width={14} height={190} fill="#7A5E49" />
        </g>
        <Person spec={YOUNG} pose={pose} x={-150} y={-2} s={1} face={1} seat={250} tint={0.1} />
        {/* dreams: lift off the paper, fly to the sky, come alive */}
        {[0, 1, 2, 3, 4].map((i) => {
          const s0 = dreamStart(i);
          if (t < s0 + 0.8) return null;
          const lift = ease((t - s0 - 0.8) / 0.9);
          const [sx, sy, ss_] = skyPos(v, i);
          const alive = out((t - s0 - 1.25) / 1.0);
          const x = lerp(190, sx, lift), y = lerp(DESK_Y - 30, sy, lift) - Math.sin(Math.PI * lift) * 120;
          const bob = Math.sin(t * 1.1 + i * 1.7) * 10 * alive;
          return <Bubble key={i} i={i} x={x} y={y + bob} s={lerp(0.12, ss_, lift)} k={1} alive={alive} t={t} a={1} />;
        })}
        {/* drifting sparkles */}
        {Array.from({ length: 22 }).map((_, i) => {
          const ph = (t * 0.12 + hash(i)) % 1;
          return <circle key={i} cx={-600 + hash(i + 4) * 1700} cy={-200 - ph * 1900} r={3 + hash(i) * 4} fill="#FFE6B8" opacity={win(t, 1.6, 2.6) * Math.sin(Math.PI * ph) * 0.8} />;
        })}
      </Layer>
      {/* soft warm vignette */}
      <Layer cam={cam} r={R} d={1.3}>
        <rect x={-1600} y={-120} width={240} height={900} rx={30} fill={shade("#2A2440", 0.9)} opacity={0.9} />
      </Layer>
    </g>
  );
};
