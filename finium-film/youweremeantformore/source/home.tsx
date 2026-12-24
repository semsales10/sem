import React from "react";
import { ALEX, MIA, Person, SAM, SEAT, STAND_HIP, STRIDE, blend, sit, stand, walk, type Pose } from "../flagship/rig";
import { Glow, Layer, camPath, useFmt, type Cam } from "../flagship/kit";
import { Room } from "../flagship/home";
import { ClutterField } from "../flagship/finance";
import { P, shade } from "../flagship/theme";
import { clamp01, ease, lerp, win } from "../flagship/timeline";
import { Bubble } from "./dreams";
import { YOUNG } from "./young";

/** Scenes 3–5 (14–34): the second responsibility, the question, a different relationship. */
// map film time to the ClutterField's internal clock (spawn 9.4–14.6, freeze 15–15.8, reorganise 17–20.4)
const MAP: [number, number][] = [[0, 0], [15.8, 9.4], [21.0, 14.6], [22.6, 15.8], [27.2, 16.9], [30.8, 20.4], [40, 23.0]];
export const tc = (t: number) => {
  for (let i = 0; i < MAP.length - 1; i++) {
    const [a, A] = MAP[i], [b, B] = MAP[i + 1];
    if (t <= b) return A + ((t - a) / (b - a)) * (B - A);
  }
  return MAP[MAP.length - 1][1];
};
/** Room clock: runs fast while he works, stops when the room becomes still. */
const roomT = (t: number) => (t < 16 ? t : t < 22.4 ? 16 + (t - 16) * 3.2 : 16 + 6.4 * 3.2 + (t - 22.4) * 0.02);
export const APPROVE = 32.1;
const WINDOW = { x: 100, y: -525 }; // centre of the Room window

export const HomeScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const enter = 14.0, reach = 15.4;
  const wk = clamp01((t - enter) / (reach - enter));
  const ax = lerp(-560, -150, wk);
  const sitK = ease((t - 15.45) / 0.55);
  const lid = ease((t - 15.9) / 0.45);
  const typing = Math.sin(t * 15) * 5;
  const glance = win(t, 18.3, 18.7) * (1 - win(t, 19.5, 19.9));
  const chin = win(t, 20.1, 20.6) * (1 - win(t, 22.2, 22.6));
  const lookUp = win(t, 22.6, 23.6) * (1 - win(t, 27.0, 27.8));
  const tapK = win(t, APPROVE - 0.35, APPROVE) * (1 - win(t, APPROVE + 0.25, APPROVE + 0.6));
  const relax = win(t, 32.8, 33.6);
  let pose: Pose;
  if (t < reach) pose = walk(((wk * 410) / STRIDE) * Math.PI * 2, 1, { armF: [12, 30], head: 6 });
  else {
    const seated = sit({
      lean: 10 - 12 * lookUp - 8 * relax + 4 * tapK,
      head: 12 - 6 * glance - 30 * lookUp - 8 * relax + 4 * chin,
      armN: [lerp(lerp(66 + typing * (1 - lookUp), 118, chin), 84, tapK), lerp(lerp(38, 120, chin), 20, tapK)],
      armF: [lerp(62 - typing * (1 - lookUp), 40, relax), lerp(44, 30, relax)],
      turn: 0.45 * glance,
      brow: -0.3 * win(t, 17, 19) + 0.6 * lookUp + 0.4 * relax,
      mouth: lerp(lerp(0.1, -0.15, win(t, 17, 20)), 0.7, relax),
      eyes: 1,
      look: 0.4 * glance,
    });
    pose = blend(stand(t, 1, { armF: [12, 30] }), seated, sitK);
  }
  const seat = t < reach ? undefined : lerp(STAND_HIP, SEAT, sitK);
  // family in the kitchen, beyond the doorway: Sam cooking, Mia helping
  const stir = Math.sin(t * 4.2);
  const samPose: Pose = stand(t, 3, { armN: [64 + 10 * stir, 40 - 10 * stir], armF: [50, 60], head: 10, turn: 0.5 * win(t, 18.6, 19.0) * (1 - win(t, 19.4, 19.8)), mouth: 0.7 });
  const wave = win(t, 18.7, 19.0) * (1 - win(t, 19.5, 19.8));
  const miaPose: Pose = stand(t, 4, { armN: [lerp(60, 160, wave) + 10 * Math.sin(t * 14) * wave, lerp(40, 20, wave)], armF: [30, 40], mouth: 0.9, turn: 0.7 * wave, head: 6 });
  const tab = Math.floor(Math.max(0, t - 16.2) / 0.8);
  const wash = win(t, 27.0, 28.6);
  const sweepX = lerp(-1400, 1600, ease((t - 27.0) / 2.6));
  const R: Cam = v ? { x: 40, y: -560, z: 1.4 } : { x: 20, y: -420, z: 1.22 };
  const win_ = { x: WINDOW.x, y: WINDOW.y };
  const keys = v
    ? [
        { t: 13.9, c: { x: -380, y: -380, z: 1.7 } },
        { t: 15.6, c: { x: -80, y: -460, z: 1.55 } },
        { t: 19, c: { x: 30, y: -540, z: 1.45 } },
        { t: 22.4, c: { x: 40, y: -600, z: 1.36 } },
        { t: 25.8, c: { x: win_.x - 20, y: win_.y, z: 2.15 } },
        { t: 27.4, c: { x: win_.x - 40, y: win_.y - 20, z: 2.05 } },
        { t: 29.2, c: { x: 40, y: -620, z: 1.3 } },
        { t: 33.4, c: { x: 40, y: -600, z: 1.36 } },
        { t: 34.4, c: { x: win_.x, y: win_.y, z: 2.4 } },
      ]
    : [
        { t: 13.9, c: { x: -400, y: -330, z: 1.5 } },
        { t: 15.6, c: { x: -80, y: -380, z: 1.32 } },
        { t: 19, c: { x: 10, y: -410, z: 1.24 } },
        { t: 22.4, c: { x: 30, y: -430, z: 1.18 } },
        { t: 25.8, c: { x: win_.x - 60, y: win_.y + 70, z: 1.6 } },
        { t: 27.4, c: { x: win_.x - 80, y: win_.y + 60, z: 1.55 } },
        { t: 29.2, c: { x: 30, y: -440, z: 1.12 } },
        { t: 33.4, c: { x: 30, y: -430, z: 1.16 } },
        { t: 34.4, c: { x: win_.x, y: win_.y, z: 2.0 } },
      ];
  const cam = camPath(keys, t);
  const clutter = win(t, 16.0, 21.0);
  const reflect = win(t, 23.2, 24.4) * (1 - win(t, 26.6, 27.6));
  const fieldFade = (1 - 0.8 * win(t, 22.8, 23.8) * (1 - win(t, 26.8, 27.6))) * (1 - 0.5 * win(t, 32.8, 33.8));
  const tension = 0.5 + 0.6 * clutter;
  const hole = t < 33.35 ? 0 : 1 + 14 * Math.pow(clamp01((t - 33.75) / 0.95), 2);
  return (
    <g>
      <Layer cam={cam} r={R} d={1}>
        <defs>
          <mask id="homehole" maskUnits="userSpaceOnUse" x={-6000} y={-6000} width={12000} height={12000}>
            <rect x={-6000} y={-6000} width={12000} height={12000} fill="#fff" />
            {hole > 0 ? <rect x={-110} y={-820} width={420} height={590} rx={6} fill="#000" transform={`translate(${WINDOW.x},${WINDOW.y}) scale(${hole}) translate(${-WINDOW.x},${-WINDOW.y})`} /> : null}
          </mask>
        </defs>
        <g mask={hole > 0 ? "url(#homehole)" : undefined}>
        <Room t={roomT(t)} night={0.55 + 0.25 * win(t, 16, 22)} lamp={0.7 + 0.3 * clutter} door={win(t, 13.8, 14.1) * (1 - win(t, 15.2, 15.8))} lid={lid} tab={tab} wash={wash} />
        {/* reflection of the younger self in the window glass */}
        {reflect > 0 ? (
          <g opacity={reflect}>
            <rect x={-110} y={-820} width={420} height={590} fill="#2F2A55" opacity={0.25} />
            <g opacity={0.55}>
              <Person spec={YOUNG} pose={sit({ lean: 14, head: 16, armN: [74 + Math.sin(t * 9) * 4, 26], armF: [58, 30], mouth: 0.5, legN: [88, -40], legF: [84, -48] })} x={210} y={-250} s={0.9} face={-1} seat={250} shadow={0} />
            </g>
            {[0, 2, 3].map((i, j) => (
              <g key={i} opacity={0.65}>
                <Bubble i={i} x={[-20, 150, 250][j]} y={[-700, -760, -560][j]} s={[0.27, 0.22, 0.2][j]} k={1} alive={win(t, 23.6 + j * 0.4, 24.6 + j * 0.4)} t={t} a={1} />
              </g>
            ))}
            <rect x={-110} y={-820} width={420} height={590} fill="url(#glass)" opacity={0.18} />
          </g>
        ) : null}
        {/* doorway separating the kitchen */}
        <rect x={392} y={-1260} width={34} height={1260} fill={shade("#D9CFE6", 0.86)} />
        <Person spec={SAM} pose={samPose} x={620} y={4} s={1} face={1} />
        <Person spec={MIA} pose={miaPose} x={780} y={4} s={1} face={-1} />
        {t > reach ? <rect x={-262} y={-64} width={52} height={64} rx={10} fill="#F3EEE6" /> : null}
        <Person spec={ALEX} pose={pose} x={ax} y={0} s={1} face={1} seat={seat}
          holdF={t < reach ? <g><rect x={-30} y={-6} width={60} height={64} rx={8} fill="#F3EEE6" /><rect x={-22} y={-20} width={14} height={18} fill="#7E9C7A" /></g> : null} />
        {t > 15.6 ? <ClutterField t={tc(t)} v={v} cx={-30} cy={v ? -640 : -450} rx={v ? 330 : 620} ry={v ? 460 : 290} tension={tension} faint={fieldFade} /> : null}
        {/* the lavender light moving through the objects */}
        {wash > 0 ? <Glow x={sweepX} y={-560} r={520} ry={900} c="lav" a={0.45 * (1 - win(t, 29.4, 30.6))} /> : null}
        <Glow x={0} y={-450} r={500 + 800 * wash} c="lavsoft" a={0.6 * wash * (1 - 0.5 * win(t, 31, 33))} />
        </g>
      </Layer>
      {/* stillness: the room dims slightly around the window */}
      <rect x={-200} y={-200} width={5000} height={5000} fill={P.charcoal} opacity={0.07 * clutter * (1 - wash) + 0.12 * win(t, 22.4, 23.4) * (1 - win(t, 26.8, 27.6))} />
    </g>
  );
};
export { WINDOW };
