import React from "react";
import { ALEX, CROWD, Person, SEAT, STAND_HIP, STRIDE, blend, sit, stand, walk, type Pose, type Spec } from "../flagship/rig";
import { Car, Glow, Lamp, Layer, Tree, camPath, useFmt, type Cam } from "../flagship/kit";
import { P, mixHex, shade } from "../flagship/theme";
import { clamp01, ease, hash, lerp, win } from "../flagship/timeline";
import { NightSky, WIN, winCenter } from "./young";

/** Scene 2 (7–14): one continuous day. Segments joined by foreground wipes that pass the lens. */
export const SEG = [7.0, 8.5, 9.9, 11.3, 12.6, 14.05] as const;
const ALEX_SHIRT: Spec = { ...ALEX, jacket: false, top: "#F2EFF6" };

/** daylight 0 = dawn, 0.5 = noon, 1 = dusk */
const day = (t: number) => clamp01((t - 7) / 6.8);
const skyTop = (d: number) => (d < 0.5 ? mixHex("#C9B6E4", "#DCE6F2", d * 2) : mixHex("#DCE6F2", "#7F6AA8", (d - 0.5) * 2));
const skyBot = (d: number) => (d < 0.5 ? mixHex("#F8D9A8", "#F3F1F8", d * 2) : mixHex("#F3F1F8", "#F0B486", (d - 0.5) * 2));
// muted routine palette
const MUTE = { wall: "#DAD5E0", wallDk: "#C9C3D1", floor: "#BDB4C3", desk: "#A7A0AE" };

const Sky: React.FC<{ t: number }> = ({ t }) => {
  const d = day(t);
  return (
    <g>
      <defs>
        <linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop(d)} /><stop offset="1" stopColor={skyBot(d)} /></linearGradient>
      </defs>
      <rect x={-6000} y={-4000} width={14000} height={4200} fill="url(#rsky)" />
    </g>
  );
};
/** Identical, repeating facades — the city as routine. */
const Facades: React.FC<{ x0: number; n: number; t: number; lit: number; seed?: number }> = ({ x0, n, lit, seed = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = x0 + i * 420, h = 900 + (i % 2) * 120;
      return (
        <g key={i}>
          <rect x={x} y={-h} width={400} height={h} fill={i % 2 ? "#CFC8D8" : "#C4BCCF"} />
          {Array.from({ length: 6 }).map((_, r) => [0, 1, 2, 3].map((c) => (
            <rect key={`${r}${c}`} x={x + 34 + c * 88} y={-h + 60 + r * 130} width={54} height={80} fill={hash(i * 31 + r * 7 + c + seed) < lit ? "#F7D9A8" : "#E7E3EC"} opacity={0.9} />
          )))}
        </g>
      );
    })}
  </g>
);

const Wipe: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const { W, H } = useFmt();
  const k = (t - (at - 0.2)) / 0.4;
  if (k <= 0 || k >= 1) return null;
  const x = lerp(W * 1.05, -W * 1.75, k);
  return (
    <g transform={`translate(${x},0)`}>
      <rect x={0} y={-50} width={W * 0.7} height={H + 100} fill="#3B344B" />
      <rect x={W * 0.02} y={-50} width={W * 0.05} height={H + 100} fill="#4A4260" />
      <rect x={W * 0.6} y={-50} width={W * 0.04} height={H + 100} fill="#2E2840" />
    </g>
  );
};

// ---------------------------------------------------------------- A: bedroom, alarm, dressing (7.0–8.5)
const Bedroom: React.FC<{ t: number; v: boolean }> = ({ t, v }) => {
  const alarm = t < 7.55 ? Math.sin(t * 90) * 4 : 0;
  const reach = win(t, 7.15, 7.4) * (1 - win(t, 7.55, 7.75));
  const up = ease((t - 7.75) / 0.35);
  const wk = clamp01((t - 8.05) / 0.45);
  const ax = lerp(60, 640, wk);
  let pose: Pose;
  if (t < 8.05) pose = blend(sit({ lean: 14 - 12 * reach, head: 10, armN: [lerp(20, 96, reach), lerp(20, 4, reach)], armF: [10, 20], eyes: t < 7.4 ? 0.2 : 0.8, brow: 0.1, mouth: 0 }), stand(t, 1, {}), up);
  else pose = walk(((wk * 580) / STRIDE) * Math.PI * 2, 1);
  const seat = t < 8.05 ? lerp(SEAT + 30, STAND_HIP, up) : undefined;
  const R: Cam = v ? { x: 230, y: -600, z: 1.1 } : { x: 280, y: -520, z: 0.95 };
  const cam = camPath([{ t: 7.0, c: { x: winCenter.x, y: winCenter.y, z: v ? 2.6 : 2.2 } }, { t: 7.9, c: R }, { t: 8.5, c: { ...R, x: R.x + 140 } }], t);
  return (
    <Layer cam={cam} r={R} d={1}>
      <rect x={-2000} y={-2000} width={4000} height={2000} fill={MUTE.wall} />
      <rect x={WIN.x - 30} y={WIN.y - 30} width={WIN.w + 60} height={WIN.h + 60} rx={10} fill="#B6AFC0" />
      <NightSky t={t} x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} dawn={0.85 + 0.15 * win(t, 7, 8)} />
      <path d={`M ${WIN.x + WIN.w / 2} ${WIN.y} L ${WIN.x + WIN.w / 2} ${WIN.y + WIN.h} M ${WIN.x} ${WIN.y + WIN.h * 0.45} L ${WIN.x + WIN.w} ${WIN.y + WIN.h * 0.45}`} stroke="#B6AFC0" strokeWidth={18} />
      {/* blinds */}
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={WIN.x} y={WIN.y + i * 30} width={WIN.w} height={14} fill="#CEC8D6" />)}
      {/* sunlight on the wall */}
      <path d={`M ${WIN.x + 60} ${WIN.y + WIN.h} L ${WIN.x + WIN.w + 40} ${WIN.y + WIN.h} L ${WIN.x + WIN.w + 420} 0 L ${WIN.x + 380} 0 Z`} fill="#F7D9A8" opacity={0.25} />
      <rect x={-2000} y={0} width={4000} height={900} fill={MUTE.floor} />
      {/* bed under the window */}
      <rect x={-260} y={-210} width={760} height={150} rx={20} fill="#A9A0BA" />
      <rect x={-280} y={-420} width={36} height={420} rx={8} fill="#8A8199" />
      <path d="M -220 -220 Q 80 -260 500 -220 L 500 -100 L -220 -100 Z" fill="#E4DEEC" />
      <rect x={-260} y={-60} width={760} height={60} fill="#8A8199" />
      {/* nightstand + alarm */}
      <rect x={-470} y={-190} width={160} height={190} rx={8} fill="#A7A0AE" />
      <g transform={`translate(-390,-190) rotate(${alarm})`}>
        <rect x={-38} y={-60} width={76} height={60} rx={14} fill={P.charcoal} />
        <text x={0} y={-22} textAnchor="middle" fontFamily="monospace" fontSize={22} fontWeight={700} fill={t < 7.55 ? "#F3C892" : P.lavLight}>6:30</text>
      </g>
      {t < 7.55 ? [0, 1].map((i) => <path key={i} d={`M ${-450 - i * 14} ${-270 - i * 10} q -14 -16 0 -32 M ${-330 + i * 14} ${-270 - i * 10} q 14 -16 0 -32`} stroke={P.slate} strokeWidth={4} fill="none" opacity={0.6} />) : null}
      <Person spec={ax > 470 ? ALEX : ALEX_SHIRT} pose={pose} x={ax} y={0} s={1} face={1} seat={seat} />
      {/* wardrobe (he passes behind its open door and comes out in his jacket) */}
      <rect x={720} y={-860} width={340} height={860} rx={8} fill="#A7A0AE" />
      <path d="M 720 -860 L 470 -820 L 470 -40 L 720 0 Z" fill="#B9B2C1" />
      <rect x={490} y={-460} width={10} height={60} rx={5} fill={P.charcoal} opacity={0.5} />
    </Layer>
  );
};

// ---------------------------------------------------------------- B: commute (8.5–9.9)
const Commute: React.FC<{ t: number; v: boolean }> = ({ t, v }) => {
  const u = t - 8.5;
  const ax = 200 + u * 330;
  const R: Cam = v ? { x: ax + 60, y: -440, z: 1.05 } : { x: ax + 120, y: -420, z: 0.9 };
  const cam = { ...R };
  const crowd = [0, 1, 5, 6];
  return (
    <g>
      <Layer cam={cam} r={R} d={0.4}><Sky t={t} /><Facades x0={-1800} n={12} t={t} lit={0.08} /></Layer>
      <Layer cam={cam} r={R} d={1}>
        <rect x={-3000} y={0} width={8000} height={260} fill="#CFC9D4" />
        <rect x={-3000} y={240} width={8000} height={600} fill="#9C95A4" />
        {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={-3000 + i * 400} y={500} width={160} height={10} fill="#E9E6EE" />)}
        {Array.from({ length: 6 }).map((_, i) => <Lamp key={i} x={-1200 + i * 700} y={0} s={1.2} />)}
        {[0, 1, 2].map((i) => <Tree key={i} x={-600 + i * 900} y={0} t={t} seed={i} c="#9DAE98" tint={0.3} />)}
        {/* commuters: same pace, same direction */}
        {crowd.map((c, i) => {
          const x = ax - 520 + i * 300 + (i % 2) * 40;
          return <Person key={i} spec={CROWD[c]} pose={walk(((x + 200) / STRIDE) * Math.PI * 2, 1)} x={x === ax ? x + 1 : x} y={20 + (i % 2) * 30} s={0.94} face={1} tint={0.2} />;
        })}
        <Person spec={ALEX} pose={walk(((ax - 200) / STRIDE) * Math.PI * 2 + 1, 1, { head: 6, mouth: 0 })} x={ax} y={60} s={1} face={1}
          holdF={<rect x={-18} y={-4} width={36} height={48} rx={8} fill={shade(P.charcoal, 1.4)} />} />
        <Car x={ax + 1300 - u * 1700} y={560} s={1.4} c="#B8B0C6" face={-1} spin={-t * 900} />
        <Car x={ax - 900 + u * 2300} y={760} s={1.5} c="#9DB4C8" spin={t * 900} />
      </Layer>
      <Layer cam={cam} r={R} d={1.5}>
        {[0, 1, 2].map((i) => <rect key={i} x={ax - 1400 + i * 1100} y={-1400} width={70} height={2600} fill="#4A4260" opacity={0.85} />)}
      </Layer>
    </g>
  );
};

// ---------------------------------------------------------------- C: office (9.9–11.3)
const Office: React.FC<{ t: number; v: boolean }> = ({ t, v }) => {
  const d = day(t);
  const typing = Math.sin(t * 17) * 6;
  const R: Cam = v ? { x: 0, y: -380, z: 1.25 } : { x: 0, y: -380, z: 1.0 };
  const cam = camPath([{ t: 9.9, c: { ...R, x: R.x - 120, z: R.z * 0.96 } }, { t: 11.3, c: { ...R, x: R.x + 120, z: R.z * 1.06 } }], t);
  const sweep = (t - 9.9) / 1.4;
  const desks = [-900, -450, 0, 450, 900];
  return (
    <Layer cam={cam} r={R} d={1}>
      <rect x={-2400} y={-1600} width={4800} height={1600} fill={MUTE.wall} />
      {/* long window band */}
      <rect x={-2400} y={-1100} width={4800} height={460} fill={skyTop(d)} />
      <Facades x0={-2300} n={12} t={t} lit={0.1} seed={9} />
      <rect x={-2400} y={-640} width={4800} height={640} fill={MUTE.wall} />
      {Array.from({ length: 13 }).map((_, i) => <rect key={i} x={-2400 + i * 400} y={-1110} width={24} height={480} fill={MUTE.wallDk} />)}
      <rect x={-2400} y={0} width={4800} height={800} fill={MUTE.floor} />
      {/* moving sunlight — time passes */}
      <path d={`M ${-1800 + sweep * 2400} -640 L ${-1400 + sweep * 2400} -640 L ${-900 + sweep * 3000} 0 L ${-1500 + sweep * 3000} 0 Z`} fill="#F7E3BF" opacity={0.4} />
      <path d={`M ${-1800 + sweep * 2400} 0 L ${-1400 + sweep * 2400} 0 L ${-700 + sweep * 3400} 300 L ${-1300 + sweep * 3400} 300 Z`} fill="#F7E3BF" opacity={0.35} />
      {/* clock */}
      <g transform="translate(0,-760)">
        <circle r={60} fill={P.white} stroke={P.slate} strokeWidth={6} />
        <rect x={-3} y={-36} width={6} height={38} rx={3} fill={P.charcoal} transform={`rotate(${120 + (t - 9.9) * 70})`} />
        <rect x={-2} y={-48} width={4} height={50} rx={2} fill={P.slate} transform={`rotate(${(t - 9.9) * 840})`} />
      </g>
      {desks.map((x, i) => {
        const me = x === 0;
        const spec = me ? ALEX : CROWD[[1, 5, 0, 6, 9][i]];
        return (
          <g key={i}>
            <rect x={x - 24} y={-190} width={150} height={16} rx={6} fill="#8A8199" />
            <rect x={x - 24} y={-500} width={14} height={500} rx={6} fill="#8A8199" />
            <Person spec={spec} pose={sit({ lean: 10, head: 12, armN: [66 + (i % 2 ? -typing : typing), 38], armF: [62 - typing, 44], mouth: 0, brow: me ? -0.2 : 0 })} x={x + 50} y={0} s={0.95} seat={SEAT} face={1} tint={me ? 0 : 0.15} />
            <rect x={x + 120} y={-140} width={280} height={18} rx={4} fill={MUTE.desk} />
            <rect x={x + 140} y={-122} width={14} height={122} fill={MUTE.desk} />
            <rect x={x + 370} y={-122} width={14} height={122} fill={MUTE.desk} />
            <rect x={x + 230} y={-330} width={150} height={100} rx={8} fill={P.charcoal} />
            <rect x={x + 238} y={-322} width={134} height={84} rx={4} fill={me ? "#CFC6E6" : "#D9D5E0"} />
            <rect x={x + 296} y={-230} width={14} height={90} fill={P.charcoal} />
          </g>
        );
      })}
    </Layer>
  );
};

// ---------------------------------------------------------------- D: groceries (11.3–12.6)
const Grocery: React.FC<{ t: number; v: boolean }> = ({ t, v }) => {
  const tap = win(t, 11.7, 11.85) * (1 - win(t, 12.0, 12.15));
  const take = win(t, 12.1, 12.3);
  const wk = clamp01((t - 12.25) / 0.4);
  const ax = lerp(40, 260, wk);
  const pose: Pose = t < 12.25 ? stand(t, 2, { armN: [lerp(20, 80, tap), lerp(20, 10, tap)], armF: [lerp(10, 60, take), 30], head: 10 }) : walk(((wk * 220) / STRIDE) * Math.PI * 2, 1);
  const R: Cam = v ? { x: 80, y: -420, z: 1.3 } : { x: 60, y: -420, z: 1.05 };
  const cam = camPath([{ t: 11.3, c: { ...R, x: R.x - 100 } }, { t: 12.6, c: { ...R, x: R.x + 80 } }], t);
  const shelfColors = ["#E39A5B", "#7E9C7A", "#F2C55C", "#9179CB", "#E98CA0", "#6F7FA6"];
  return (
    <Layer cam={cam} r={R} d={1}>
      <rect x={-2400} y={-1600} width={4800} height={1600} fill="#E3DEE8" />
      {[-1500, -700, 100, 900].map((x, i) => (
        <g key={i}>
          <rect x={x} y={-900} width={680} height={620} fill="#CBC4D3" />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <rect x={x} y={-900 + r * 155 + 130} width={680} height={14} fill="#A9A1B3" />
              {Array.from({ length: 10 }).map((_, j) => <rect key={j} x={x + 14 + j * 66} y={-900 + r * 155 + 60} width={50} height={70} rx={6} fill={shelfColors[(i + r + j) % 6]} opacity={0.55} />)}
            </g>
          ))}
        </g>
      ))}
      <rect x={-2400} y={0} width={4800} height={800} fill="#CFC8D6" />
      {/* checkout */}
      <rect x={-560} y={-170} width={420} height={170} rx={10} fill="#8A8199" />
      <rect x={-580} y={-190} width={460} height={26} rx={8} fill="#A9A1B3" />
      <rect x={-210} y={-260} width={60} height={70} rx={8} fill={P.charcoal} />
      <rect x={-204} y={-254} width={48} height={30} rx={4} fill={tap > 0.5 ? P.lavLight : "#D9D5E0"} />
      <Person spec={CROWD[3]} pose={stand(t, 5, { armN: [60, 40], armF: [40, 50], turn: 0.3 })} x={-420} y={-6} s={0.95} face={1} />
      {take < 1 ? <rect x={-330} y={-250} width={80} height={60} rx={8} fill="#F3EEE6" opacity={1 - take} /> : null}
      <Person spec={ALEX} pose={pose} x={ax} y={10} s={1} face={t < 12.25 ? -1 : 1}
        holdN={tap > 0.2 ? <g><rect x={-9} y={-6} width={18} height={30} rx={4} fill={P.charcoal} /></g> : null}
        holdF={take > 0.5 ? <g><rect x={-30} y={-6} width={60} height={64} rx={8} fill="#F3EEE6" /><rect x={-22} y={-20} width={14} height={18} fill="#7E9C7A" /></g> : null} />
    </Layer>
  );
};

// ---------------------------------------------------------------- E: home at dusk (12.6–14.05)
const Dusk: React.FC<{ t: number; v: boolean }> = ({ t, v }) => {
  const u = clamp01((t - 12.6) / 1.1);
  const ax = lerp(-700, -20, u);
  const pose = u < 1 ? walk(((ax + 700) / STRIDE) * Math.PI * 2, 1, { head: 4 }) : stand(t, 1, { armN: [40, 50] });
  const R: Cam = v ? { x: 0, y: -520, z: 1.05 } : { x: 0, y: -460, z: 0.9 };
  const cam = camPath([{ t: 12.6, c: { ...R, x: -260 } }, { t: 13.5, c: R }, { t: 14.05, c: { x: 120, y: -260, z: R.z * 2.2 } }], t);
  return (
    <g>
      <Layer cam={cam} r={R} d={0.4}><Sky t={t} /><Facades x0={-2400} n={13} t={t} lit={0.55} seed={4} /></Layer>
      <Layer cam={cam} r={R} d={1}>
        {/* apartment block entrance */}
        <rect x={-300} y={-1400} width={900} height={1400} fill="#B8ADC8" />
        {Array.from({ length: 4 }).map((_, r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-240 + c * 280} y={-1340 + r * 260} width={180} height={150} fill={r === 1 && c === 1 ? "#F7D9A8" : (r + c) % 2 ? "#F7D9A8" : "#9D91B3"} opacity={0.9} />))}
        <rect x={40} y={-300} width={200} height={300} rx={8} fill="#5E5478" />
        <rect x={50} y={-290} width={180} height={290} rx={6} fill="#F7D9A8" opacity={win(t, 13.7, 13.9)} />
        <rect x={20} y={-330} width={240} height={30} rx={6} fill="#8D80A8" />
        <Glow x={140} y={-360} r={120} c="warm" a={0.7} />
        <rect x={-3000} y={0} width={6000} height={900} fill="#A69CB2" />
        {Array.from({ length: 4 }).map((_, i) => <Lamp key={i} x={-1500 + i * 900} y={0} s={1.2} on={1} />)}
        <Person spec={ALEX} pose={pose} x={ax} y={20} s={1} face={1}
          holdF={<g><rect x={-30} y={-6} width={60} height={64} rx={8} fill="#F3EEE6" /><rect x={-22} y={-20} width={14} height={18} fill="#7E9C7A" /></g>} />
        <Car x={900 - (t - 12.6) * 1400} y={420} s={1.4} c="#8C84A0" face={-1} spin={-t * 900} />
      </Layer>
    </g>
  );
};

export const RoutineScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const seg = t < SEG[1] ? 0 : t < SEG[2] ? 1 : t < SEG[3] ? 2 : t < SEG[4] ? 3 : 4;
  return (
    <g>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill={MUTE.wall} />
      {seg === 0 ? <Bedroom t={t} v={v} /> : seg === 1 ? <Commute t={t} v={v} /> : seg === 2 ? <Office t={t} v={v} /> : seg === 3 ? <Grocery t={t} v={v} /> : <Dusk t={t} v={v} />}
      {[SEG[1], SEG[2], SEG[3], SEG[4]].map((a) => <Wipe key={a} t={t} at={a} />)}
      {/* routine desaturation creeping in */}
      <rect x={-200} y={-200} width={5000} height={5000} fill="#8C8598" opacity={0.06 + 0.06 * win(t, 8, 13)} />
    </g>
  );
};
export { Glow };
