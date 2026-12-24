import React from "react";
import { ALEX, CROWD, MIA, Person, SAM, SEAT, STRIDE, run, sit, stand, walk, type Pose } from "../flagship/rig";
import { Glow, Layer, Tree, camPath, useFmt, type Cam } from "../flagship/kit";
import { P, mixHex, shade } from "../flagship/theme";
import { clamp01, ease, hash, lerp, win } from "../flagship/timeline";

/** Scene 6 (33.6–41.4): one continuous golden-hour landscape; the camera travels through six human moments. */
const GAP = 1600;
export const OPEN_T = [34.2, 35.4, 36.55, 37.7, 38.85, 40.0, 41.2]; // section centres in time
const PAINTER = CROWD[0], MAKER = CROWD[5], TRAV_A = CROWD[1], TRAV_B = CROWD[2], RUNNER = CROWD[4], ELDER = CROWD[9];

const sky = (k: number) => ({ top: mixHex("#B9A6DE", "#6E5A9E", k), mid: mixHex("#F6CFC0", "#E7A6A0", k), bot: mixHex("#FBE3B4", "#F4B987", k) });

const Hills: React.FC<{ y: number; c: string; amp: number; seed: number; x0?: number; len?: number }> = ({ y, c, amp, seed, x0 = -2000, len = 13000 }) => {
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const x = x0 + (len * i) / 80;
    pts.push(`L ${x.toFixed(0)} ${(y - amp * (0.5 + 0.5 * Math.sin(i * 0.55 + seed) * Math.cos(i * 0.21 + seed * 2))).toFixed(0)}`);
  }
  return <path d={`M ${x0} 2000 ${pts.join(" ")} L ${x0 + len} 2000 Z`} fill={c} />;
};

export const OpenScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const k = win(t, 34, 41);
  const S = sky(k);
  const zs = v ? 1.05 : 0.88;
  const yc = v ? -460 : -400;
  const keys = OPEN_T.map((tt, i) => ({ t: tt, c: { x: i * GAP + (v ? 60 : 120), y: yc - (i === 4 ? 60 : 0), z: zs * (i === 3 ? 0.9 : 1) } }));
  const cam: Cam = t < OPEN_T[0] ? { ...keys[0].c, z: keys[0].c.z * (1.25 - 0.25 * win(t, 33.4, 34.2)) } : camPath(keys, t);
  const R = keys[0].c;
  // ---- 0: Alex + Mia with a kite
  const ru = t - 33.4;
  const ax = -260 + ru * 200, mx = -60 + ru * 210;
  const kiteX = mx + 320 + Math.sin(t * 1.3) * 40, kiteY = -980 + Math.cos(t * 1.7) * 40;
  // ---- 1: painter
  const brush = Math.sin(t * 6) * 14;
  const paint = clamp01((t - 34.6) / 1.6);
  // ---- 2: maker
  const hammer = Math.max(0, Math.sin(t * 9)) ;
  const built = clamp01((t - 35.9) / 1.3);
  // ---- 4: runner keeps pace with the camera
  const rx = 4 * GAP - 300 + clamp01((t - 38.0) / 1.9) * 700;
  // ---- 5: dinner
  const pass = win(t, 39.7, 40.2);
  const tw = (i: number) => 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
  return (
    <g>
      <defs>
        <linearGradient id="osky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={S.top} /><stop offset="0.6" stopColor={S.mid} /><stop offset="1" stopColor={S.bot} /></linearGradient>
      </defs>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill={S.bot} />
      <Layer cam={cam} r={R} d={0.12}>
        <rect x={-6000} y={-6000} width={20000} height={6200} fill="url(#osky)" />
        <circle cx={1400} cy={-560} r={150} fill="#FFF0CF" />
        <Glow x={1400} y={-560} r={900} c="warm" a={0.8} />
      </Layer>
      <Layer cam={cam} r={R} d={0.3}><Hills y={-120} c={mixHex("#B7A3D3", "#8E78B5", k)} amp={260} seed={1} x0={-3000} len={9000} /></Layer>
      <Layer cam={cam} r={R} d={0.55}><Hills y={-40} c={mixHex("#A9B79F", "#8F9A8E", k)} amp={200} seed={4} x0={-3000} len={12000} /></Layer>
      <Layer cam={cam} r={R} d={1}>
        <rect x={-3000} y={0} width={16000} height={1600} fill={mixHex("#A9BE97", "#93A487", k)} />
        <rect x={-3000} y={0} width={16000} height={1600} fill="#F3C892" opacity={0.12} />
        {Array.from({ length: 60 }).map((_, i) => <path key={i} d={`M ${-2000 + i * 190 + hash(i) * 80} ${40 + hash(i + 3) * 500} q 6 -24 ${4 + Math.sin(t * 2 + i) * 4} -40`} stroke="#7E9C7A" strokeWidth={5} fill="none" opacity={0.6} />)}

        {/* 0 — kite */}
        <path d={`M ${mx + 40} -180 Q ${(mx + kiteX) / 2 + 60} -500 ${kiteX} ${kiteY + 60}`} stroke={P.charcoal} strokeWidth={2} fill="none" opacity={0.7} />
        <g transform={`translate(${kiteX},${kiteY}) rotate(${Math.sin(t * 2) * 10})`}>
          <path d="M 0 -70 L 50 0 L 0 70 L -50 0 Z" fill="#9179CB" /><path d="M 0 -70 L 0 70 M -50 0 L 50 0" stroke={P.white} strokeWidth={3} />
          <path d={`M 0 70 q 20 30 0 60 q -20 30 0 60`} stroke="#E39A5B" strokeWidth={4} fill="none" />
        </g>
        <Person spec={ALEX} pose={run(ru * 7.5, { mouth: 1, armN: [150, 20] })} x={ax} y={60} s={1} face={1} />
        <Person spec={MIA} pose={run(ru * 9 + 1, { mouth: 1, armN: [140, 10] })} x={mx} y={70} s={1} face={1} />
        <Tree x={-760} y={0} s={2.2} t={t} seed={1} c="#7E9C7A" />

        {/* 1 — painter's glass studio */}
        <g transform={`translate(${GAP},0)`}>
          <rect x={-520} y={-820} width={1040} height={820} fill="#F1E6DA" />
          <rect x={-480} y={-780} width={600} height={560} fill="#F9E2BE" />
          {[0, 1, 2].map((i) => <rect key={i} x={-480 + i * 200} y={-780} width={10} height={560} fill="#C8B8A8" />)}
          <path d="M -560 -820 L 560 -820 L 520 -880 L -520 -880 Z" fill="#9C8BC9" />
          <rect x={-520} y={-20} width={1040} height={20} fill="#D8C8B8" />
          {/* canvases on the wall */}
          <rect x={200} y={-700} width={180} height={140} fill="#9FB7CC" /><rect x={220} y={-520} width={120} height={160} fill="#E98CA0" opacity={0.7} />
          {/* easel + canvas being painted */}
          <path d="M 40 0 L 100 -520 L 160 0 M 100 -520 L 100 0" stroke="#8B6A52" strokeWidth={10} />
          <rect x={-40} y={-560} width={280} height={240} fill="#FBF8F2" />
          {["#9179CB", "#F3C892", "#7E9C7A", "#E39A5B"].map((c, i) => (
            <path key={i} d={`M -20 ${-530 + i * 52} Q 100 ${-560 + i * 52} 220 ${-520 + i * 52}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(paint * 1.6 - i * 0.2)} stroke={c} strokeWidth={34} strokeLinecap="round" fill="none" />
          ))}
          <Person spec={PAINTER} pose={stand(t, 6, { armN: [100 + brush, 60 - brush], armF: [40, 60], head: -4, mouth: 0.6 })} x={-170} y={0} s={1} face={1}
            holdN={<rect x={-3} y={-30} width={6} height={60} rx={3} fill="#5C4636" />} holdF={<ellipse cx={0} cy={10} rx={34} ry={22} fill="#E9DCCB" />} />
          <Glow x={-180} y={-500} r={500} c="warm" a={0.55} />
        </g>

        {/* 2 — maker's workshop */}
        <g transform={`translate(${2 * GAP},0)`}>
          <rect x={-560} y={-860} width={1120} height={860} fill="#D9CCBE" />
          <path d="M -600 -860 L 0 -1060 L 600 -860 Z" fill="#8D7AA8" />
          <rect x={-500} y={-760} width={420} height={260} rx={8} fill="#C8B49E" />
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-480 + i * 52} y={-740} width={8} height={70 + (i % 3) * 20} fill={["#6F7FA6", "#8B6A52", "#5E5869"][i % 3]} />)}
          <rect x={-300} y={-260} width={640} height={26} rx={6} fill="#8B6A52" />
          <rect x={-280} y={-234} width={20} height={234} fill="#6E5440" /><rect x={300} y={-234} width={20} height={234} fill="#6E5440" />
          {/* the prototype taking shape */}
          <g transform="translate(120,-260)">
            <rect x={-70} y={-24 - 70 * built} width={140} height={24 + 70 * built} rx={10} fill="#9179CB" />
            {built > 0.4 ? <rect x={-40} y={-120 * built - 30} width={80} height={50} rx={14} fill="#F2EFF6" stroke="#6F58AE" strokeWidth={4} opacity={win(built, 0.4, 0.7)} /> : null}
            {built > 0.7 ? <circle cx={0} cy={-150} r={10} fill="#F3C892" opacity={win(built, 0.7, 0.9)} /> : null}
            {[-60, 60].map((x, i) => <circle key={i} cx={x} cy={0} r={18} fill={P.charcoal} />)}
          </g>
          <Person spec={MAKER} pose={stand(t, 7, { armN: [80 + 40 * hammer, 70 - 30 * hammer], armF: [70, 40], lean: 8, head: 14, mouth: 0.5 })} x={-60} y={0} s={1} face={1}
            holdN={<g><rect x={-3} y={-10} width={6} height={44} fill="#6E5440" /><rect x={-14} y={30} width={28} height={14} rx={3} fill={P.slate} /></g>} />
          <Glow x={0} y={-500} r={420} c="warm" a={0.5} />
        </g>

        {/* 3 — travellers at a coastal viewpoint */}
        <g transform={`translate(${3 * GAP},0)`}>
          <path d="M -900 -60 Q 0 -120 900 -40 L 900 400 L -900 400 Z" fill="#9FB7CC" opacity={0.9} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${-700 + i * 500 + Math.sin(t + i) * 30} ${-20 + i * 30} q 40 -12 80 0`} stroke={P.white} strokeWidth={4} fill="none" opacity={0.7} />)}
          <rect x={-900} y={-40} width={1800} height={60} fill="#C7B79F" />
          <path d="M -700 -40 L -700 -180 M -400 -40 L -400 -180 M -100 -40 L -100 -180 M -760 -170 L 300 -170" stroke="#8B6A52" strokeWidth={10} />
          <Person spec={TRAV_A} pose={stand(t, 8, { armN: [lerp(10, 120, win(t, 37.3, 37.7)), 0], head: -10, mouth: 0.8 })} x={-120} y={0} s={1} face={1} />
          <Person spec={TRAV_B} pose={stand(t, 9, { armN: [30, 30], head: -6, mouth: 0.9, turn: 0.3 })} x={-280} y={6} s={0.97} face={1} />
          <rect x={-470} y={-120} width={90} height={120} rx={14} fill="#E39A5B" /><rect x={-440} y={-150} width={30} height={30} rx={6} fill="none" stroke={P.charcoal} strokeWidth={5} />
          <rect x={-90} y={-250} width={60} height={110} rx={18} fill="#7E9C7A" opacity={0.95} />
          {/* train on a far bridge */}
          <g transform={`translate(${lerp(-1200, 1200, (t - 36.6) / 2.2)},-260)`}>
            {[0, 1, 2].map((i) => <rect key={i} x={i * 150} y={-50} width={140} height={50} rx={12} fill={["#9179CB", "#C9BCEB", "#C9BCEB"][i]} />)}
          </g>
          <rect x={-1200} y={-210} width={2400} height={14} fill="#8E7B98" opacity={0.6} />
        </g>

        {/* 4 — runner through open hills */}
        <g>
          <Hills y={-10} c={mixHex("#9DB28F", "#8C9C84", k)} amp={90} seed={7} x0={4 * GAP - 1200} len={2400} />
          <Person spec={RUNNER} pose={run(t * 8.4, { mouth: 0.6, lean: 12 })} x={rx} y={40} s={1.05} face={1} />
          {[0, 1, 2, 3].map((i) => <Tree key={i} x={4 * GAP - 900 + i * 520} y={-20} s={1.4 + (i % 2) * 0.4} t={t} seed={i + 3} c="#7E9C7A" tint={0.1} />)}
        </g>

        {/* 5 — family dinner under string lights */}
        <g transform={`translate(${5 * GAP},0)`}>
          {Array.from({ length: 14 }).map((_, i) => {
            const u = i / 13, x = lerp(-640, 640, u), y = -700 + Math.sin(Math.PI * u) * 110;
            return <g key={i}><Glow x={x} y={y} r={60} c="warm" a={0.6 * tw(i)} /><ellipse cx={x} cy={y} rx={9} ry={12} fill="#FFE6B8" /></g>;
          })}
          <path d={`M -640 -700 Q 0 -480 640 -700`} stroke={P.charcoal} strokeWidth={2.5} fill="none" opacity={0.6} />
          <rect x={-660} y={-760} width={14} height={760} fill="#6E5440" /><rect x={646} y={-760} width={14} height={760} fill="#6E5440" />
          <Person spec={SAM} pose={sit({ head: 6, armN: [lerp(60, 84, pass), 40], armF: [60, 40], mouth: 1 })} x={-360} y={0} s={1} face={1} seat={SEAT} />
          <Person spec={ALEX} pose={sit({ head: 2, armN: [62, 40], armF: [lerp(50, 80, pass), 40], mouth: 1, turn: 0.2 })} x={-150} y={0} s={1} face={1} seat={SEAT} />
          <Person spec={ELDER} pose={sit({ head: 8, armN: [60, 40], armF: [50, 40], mouth: 0.9 })} x={420} y={0} s={1} face={-1} seat={SEAT} />
          <Person spec={MIA} pose={sit({ head: 10, armN: [120 + 10 * Math.sin(t * 6), 30], armF: [60, 34], mouth: 1, legN: [88, -40 + 14 * Math.sin(t * 3)], legF: [84, -50 - 14 * Math.sin(t * 3)] })} x={250} y={0} s={1} face={-1} seat={250} />
          <rect x={-260} y={-132} width={560} height={18} rx={6} fill="#B9906D" />
          <rect x={-240} y={-114} width={16} height={114} fill="#8B6A52" /><rect x={264} y={-114} width={16} height={114} fill="#8B6A52" />
          <rect x={-240} y={-150} width={520} height={18} rx={6} fill={P.white} opacity={0.9} />
          <ellipse cx={lerp(-100, 20, pass)} cy={-156} rx={50} ry={14} fill="#E39A5B" />
          {[-180, 120, 200].map((x, i) => <rect key={i} x={x} y={-190} width={16} height={36} rx={5} fill="#C9BCEB" opacity={0.8} />)}
          <rect x={60} y={-210} width={16} height={56} rx={6} fill={P.charcoal} /><Glow x={68} y={-220} r={70} c="warm" a={0.8 * tw(3)} />
        </g>
      </Layer>
      {/* foreground: passing trees and grasses join the moments */}
      <Layer cam={cam} r={R} d={1.6}>
        {Array.from({ length: 7 }).map((_, i) => (
          <g key={i} opacity={0.95}>
            <Tree x={1.6 * (i + 0.5) * GAP + (v ? 60 : 120)} y={v ? 760 : 620} s={4.2} t={t} seed={i + 10} c={shade("#6F8F6A", 0.85)} tint={0.4} />
          </g>
        ))}
      </Layer>
      <rect x={-200} y={-200} width={5000} height={5000} fill="#F3C892" opacity={0.08} />
    </g>
  );
};
export { walk, STRIDE, ease };
export type { Pose };
