import React from "react";
import { ALEX, MIA, Person, SAM, SEAT, STAND_HIP, STRIDE, blend, sit, stand, walk, type Pose } from "./rig";
import { Glow, Layer, camPath, useFmt, type Cam } from "./kit";
import { ClutterField } from "./finance";
import { P, mixHex, shade } from "./theme";
import { clamp01, ease, hash, lerp, win } from "./timeline";

/** Dining room. Floor y = 0. Alex's chair at x = -150 (faces right), table x -90..300, kitchen 430..960. */
export const CEIL = -1250;
const TABLE_Y = -126;

/** time warp for scene 3: motion slows to ~8% between 15.0 and 16.0 and stays slow until 20.8. */
export const warp = (t: number) => {
  if (t < 15) return t;
  const slow = 0.08;
  const a = Math.min(t, 16) - 15; // easing region
  const eased = a - (1 - slow) * (a * a) / 2; // speed 1 → slow
  const b = Math.max(0, t - 16);
  return 15 + eased + b * slow;
};

export const Room: React.FC<{ t: number; night: number; lamp: number; door: number; lid: number; tab: number; wash: number; glassDoor?: number }> = ({ t, night, lamp, door, lid, tab, wash, glassDoor = 0 }) => {
  const wall = mixHex("#EEE9F4", "#D9CFE6", night * 0.7);
  const wallLow = mixHex("#E4DDEE", "#CCC0DC", night * 0.7);
  const floor = mixHex("#D9C3AA", "#B79C83", night * 0.6);
  const outsideTop = mixHex("#9C86CC", "#3D3566", night);
  const outsideHor = mixHex("#F3C892", "#8A6FA8", night);
  const tabs = [
    { name: "Checking", c: "#6F7FA6" },
    { name: "Credit card", c: P.charcoal },
    { name: "Savings", c: P.sageDeep },
    { name: "Loan", c: P.warmDeep },
    { name: "Utilities", c: P.lav },
  ];
  const tb = tabs[tab % tabs.length];
  return (
    <g>
      <defs>
        <linearGradient id="outside" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={outsideTop} />
          <stop offset="1" stopColor={outsideHor} />
        </linearGradient>
      </defs>
      {/* walls */}
      <rect x={-1400} y={CEIL - 400} width={3200} height={-CEIL + 400} fill={wall} />
      <rect x={-1400} y={-190} width={3200} height={190} fill={wallLow} />
      <rect x={-1400} y={-196} width={3200} height={8} fill={shade(wall, 0.9)} />
      {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-1400 + i * 110} y={-180} width={2} height={170} fill={shade(wallLow, 0.92)} />)}
      <rect x={-1400} y={CEIL - 30} width={3200} height={40} fill={shade(wall, 0.92)} />
      <rect x={-1400} y={-14} width={3200} height={14} fill={shade(wallLow, 0.8)} />
      {/* tall window behind the table */}
      <g>
        <rect x={-110} y={-820} width={420} height={590} rx={6} fill={shade(wall, 0.88)} />
        <rect x={-92} y={-802} width={384} height={554} fill="url(#outside)" />
        {Array.from({ length: 9 }).map((_, i) => {
          const x = -92 + i * 44, h = 120 + hash(i + 4) * 220;
          return (
            <g key={i}>
              <rect x={x} y={-248 - h} width={40} height={h} fill={mixHex("#8C77B6", "#2C2649", night)} opacity={0.85} />
              {Array.from({ length: Math.floor(h / 30) }).map((_, j) => <rect key={j} x={x + 8 + (j % 2) * 14} y={-248 - h + 12 + j * 30} width={8} height={10} fill={P.warm} opacity={hash(i * 9 + j) > 0.45 ? 0.85 : 0.15} />)}
            </g>
          );
        })}
        <path d="M 100 -802 L 100 -248 M -92 -560 L 292 -560" stroke={shade(wall, 0.95)} strokeWidth={10} />
        <rect x={-130} y={-236} width={460} height={14} rx={4} fill={shade(wall, 0.85)} />
        <rect x={-150} y={-830} width={36} height={600} rx={8} fill={P.lavLight} opacity={0.9} />
        <rect x={286} y={-830} width={36} height={600} rx={8} fill={P.lavLight} opacity={0.9} />
      </g>
      {/* door (entrance) */}
      <g>
        <rect x={-660} y={-460} width={180} height={460} fill={shade(wall, 0.8)} />
        <rect x={-648} y={-450} width={156} height={450} fill="#F2D9B0" opacity={0.85} />
        <g transform={`translate(-648,0) scale(${1 - 0.82 * door},1)`}>
          <rect x={0} y={-450} width={156} height={450} fill={P.wood} />
          <rect x={18} y={-420} width={120} height={170} rx={4} fill={shade(P.wood, 0.9)} />
          <rect x={18} y={-220} width={120} height={190} rx={4} fill={shade(P.wood, 0.9)} />
          <circle cx={136} cy={-220} r={7} fill={P.charcoal} />
        </g>
        <rect x={-672} y={-472} width={204} height={16} rx={3} fill={shade(wall, 0.85)} />
      </g>
      {/* coat hooks, shelves, frames, clock */}
      <g>
        <rect x={-430} y={-640} width={250} height={10} rx={3} fill={P.wood} />
        <rect x={-430} y={-500} width={250} height={10} rx={3} fill={P.wood} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-420 + i * 20} y={-700 + (i % 3) * 6} width={16} height={60 - (i % 3) * 6} rx={2} fill={[P.lav, P.sage, P.warm, P.slate, P.lavLight, P.brick][i]} />)}
        <circle cx={-260} cy={-668} r={28} fill={P.sage} /><rect x={-278} y={-650} width={36} height={12} fill={P.brick} />
        <rect x={-410} y={-570} width={60} height={70} rx={3} fill={P.white} stroke={P.wood} strokeWidth={5} />
        <rect x={-330} y={-580} width={80} height={80} rx={3} fill={P.lavSoft} stroke={P.woodDark} strokeWidth={5} />
        <circle cx={-290} cy={-546} r={16} fill={P.warm} opacity={0.8} />
        {/* clock */}
        <g transform="translate(-520,-1040)">
          <circle r={54} fill={P.white} stroke={P.charcoal} strokeWidth={6} />
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-2} y={-46} width={4} height={9} fill={P.slate} transform={`rotate(${i * 30})`} />)}
          <rect x={-3} y={-32} width={6} height={34} rx={3} fill={P.charcoal} transform={`rotate(${180 + t * 4})`} />
          <rect x={-2} y={-42} width={4} height={44} rx={2} fill={P.lavDeep} transform={`rotate(${t * 48})`} />
        </g>
      </g>
      {/* kitchen */}
      <g>
        <rect x={430} y={-1000} width={540} height={230} rx={6} fill={mixHex("#DCD3E8", "#C1B3D3", night)} />
        {[0, 1, 2].map((i) => <rect key={i} x={446 + i * 176} y={-986} width={160} height={200} rx={4} fill={mixHex("#E6DFF0", "#CABBDC", night)} />)}
        {[0, 1, 2].map((i) => <rect key={i} x={516 + i * 176} y={-800} width={22} height={6} rx={3} fill={P.slate} />)}
        <rect x={420} y={-176} width={560} height={176} fill={mixHex("#DCD3E8", "#C1B3D3", night)} />
        <rect x={410} y={-194} width={580} height={22} rx={4} fill={P.porcelain} />
        {[0, 1, 2].map((i) => <rect key={i} x={436 + i * 182} y={-160} width={166} height={146} rx={4} fill={mixHex("#E6DFF0", "#CABBDC", night)} />)}
        <rect x={430} y={-760} width={540} height={560} fill={shade(wall, 0.96)} />
        {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M 430 ${-760 + i * 94} L 970 ${-760 + i * 94}`} stroke={shade(wall, 0.9)} strokeWidth={2} />)}
        {/* stove + pot */}
        <rect x={610} y={-204} width={170} height={12} rx={4} fill={P.charcoal} />
        <rect x={642} y={-262} width={100} height={58} rx={10} fill={P.slate} />
        <rect x={632} y={-268} width={120} height={12} rx={5} fill={shade(P.slate, 0.8)} />
        {[0, 1, 2].map((i) => {
          const ph = (t * 0.45 + i / 3) % 1;
          return <path key={i} d={`M ${672 + i * 22} -272 q ${12 * Math.sin(t * 2 + i)} -40 0 -80 q ${-12 * Math.sin(t * 2 + i)} -40 0 -80`} stroke={P.white} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.5 * Math.sin(Math.PI * ph)} transform={`translate(0,${-ph * 70})`} />;
        })}
        <rect x={820} y={-262} width={70} height={60} rx={6} fill={P.sage} opacity={0.9} />
        <rect x={980} y={-760} width={180} height={760} rx={8} fill={mixHex("#E9E4F1", "#C9BDD9", night)} />
        <rect x={1000} y={-560} width={8} height={90} rx={4} fill={P.slate} />
        <rect x={980} y={-600} width={180} height={6} fill={shade(wall, 0.85)} />
      </g>
      {/* glass garden door (right) */}
      <g>
        <rect x={1200} y={-640} width={260} height={640} fill={shade(wall, 0.82)} />
        <rect x={1214} y={-626} width={232} height={626} fill="url(#outside)" />
        <rect x={1214} y={-626} width={232} height={626} fill={P.warm} opacity={0.1 + 0.15 * glassDoor} />
        <path d="M 1330 -626 L 1330 0" stroke={shade(wall, 0.9)} strokeWidth={10} />
      </g>
      {/* pendant lamp */}
      <g>
        <path d={`M 100 ${CEIL} L 100 -520`} stroke={P.charcoal} strokeWidth={3} />
        <path d="M 46 -462 L 70 -524 L 130 -524 L 154 -462 Z" fill={P.charcoal} />
        <ellipse cx={100} cy={-462} rx={54} ry={9} fill={P.warm} opacity={0.6 + 0.4 * lamp} />
        <Glow x={100} y={-330} r={520} ry={380} c="warm" a={0.35 + 0.45 * lamp} />
      </g>
      {/* rug */}
      <path d="M -330 6 L 520 6 L 560 40 L -370 40 Z" fill={P.lavLight} opacity={0.55} />
      {/* table */}
      <g>
        <rect x={-104} y={TABLE_Y - 6} width={420} height={20} rx={5} fill={P.wood} />
        <rect x={-104} y={TABLE_Y + 8} width={420} height={6} fill={P.woodDark} />
        <rect x={-80} y={TABLE_Y + 14} width={16} height={-TABLE_Y - 14} fill={P.woodDark} />
        <rect x={276} y={TABLE_Y + 14} width={16} height={-TABLE_Y - 14} fill={P.woodDark} />
        {/* vase */}
        <rect x={200} y={TABLE_Y - 52} width={26} height={46} rx={9} fill={P.lavSoft} />
        <circle cx={206} cy={TABLE_Y - 70} r={10} fill={P.warm} /><circle cx={222} cy={TABLE_Y - 78} r={8} fill={P.lav} />
        {/* laptop: lid (cheated 3/4 so the screen reads) */}
        <g transform={`translate(-30,${TABLE_Y - 6})`}>
          <path d="M -6 0 L 138 0 L 150 -8 L 4 -8 Z" fill={P.slate} />
          <g transform={`skewX(${-14 * lid}) scale(1,${lid})`}>
            <rect x={6} y={-112} width={130} height={104} rx={6} fill={P.charcoal} />
            <rect x={13} y={-105} width={116} height={88} rx={3} fill={P.porcelain} />
            <rect x={13} y={-105} width={116} height={20} fill={tb.c} />
            <text x={20} y={-91} fontFamily='"Finium UI", sans-serif' fontSize={10} fontWeight={700} fill={P.white}>{tb.name}</text>
            {[0, 1, 2, 3].map((r) => <rect key={r} x={20} y={-76 + r * 14} width={70 - (r % 2) * 18} height={6} rx={3} fill={P.stone} />)}
            {[0, 1, 2, 3].map((r) => <rect key={r} x={100} y={-76 + r * 14} width={22} height={6} rx={3} fill={r === 1 ? P.lavLight : P.stone} />)}
            {wash > 0 ? <rect x={13} y={-105} width={116} height={88} rx={3} fill={P.lav} opacity={0.35 * wash} /> : null}
          </g>
        </g>
        {/* papers on the table */}
        <rect x={150} y={TABLE_Y - 9} width={80} height={4} fill={P.white} />
        <rect x={156} y={TABLE_Y - 13} width={70} height={4} fill={P.porcelain} />
        <rect x={110} y={TABLE_Y - 10} width={22} height={4} rx={2} fill={P.charcoal} />
      </g>
      {/* chairs */}
      <g>
        <rect x={-196} y={-82} width={110} height={12} rx={4} fill={P.woodDark} />
        <rect x={-204} y={-330} width={14} height={330} rx={5} fill={P.woodDark} />
        <rect x={-200} y={-300} width={14} height={110} rx={4} fill={P.wood} />
        <rect x={-100} y={-74} width={10} height={74} fill={P.woodDark} />
        <rect x={300} y={-152} width={110} height={12} rx={4} fill={P.woodDark} />
        <rect x={398} y={-400} width={14} height={400} rx={5} fill={P.woodDark} />
        <rect x={306} y={-144} width={10} height={144} fill={P.woodDark} />
        <rect x={330} y={-70} width={60} height={8} fill={P.woodDark} />
      </g>
      {/* floor plant */}
      <g transform="translate(-820,0)">
        <rect x={-40} y={-80} width={80} height={80} rx={10} fill={P.stoneDark} />
        {[-40, -15, 10, 35].map((a, i) => <path key={i} d={`M 0 -80 Q ${a} -200 ${a * 2.2} ${-260 - (i % 2) * 40}`} stroke={P.sageDeep} strokeWidth={14} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 0.8 + i) * 2} 0 -80)`} />)}
      </g>
      <rect x={-1400} y={0} width={3200} height={900} fill={floor} />
      {Array.from({ length: 26 }).map((_, i) => <path key={i} d={`M ${-1400 + i * 130} 0 L ${-1460 + i * 130} 900`} stroke={shade(floor, 0.9)} strokeWidth={3} />)}
      {/* lavender light wash */}
      {wash > 0 ? <rect x={-1400} y={CEIL - 400} width={3200} height={-CEIL + 1300} fill={P.lav} opacity={0.1 * wash} /> : null}
    </g>
  );
};

// ---------------------------------------------------------------- scenes 2 & 3
export const HomeScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const tw = warp(t);
  // Alex: enters 7.2, walks to chair by 8.7, sits 8.7–9.3, works, looks up in scene 3
  const enter = 7.2, reach = 8.7;
  const walkK = clamp01((t - enter) / (reach - enter));
  const ax = lerp(-560, -150, walkK);
  const sitK = ease((t - 8.75) / 0.6);
  const lid = ease((t - 9.25) / 0.45);
  const work = t > 9.4;
  const typing = Math.sin(tw * 17) * 6;
  const phoneUp = win(t, 10.5, 10.8) * (1 - win(t, 11.6, 11.9));
  const rub = win(t, 13.1, 13.5) * (1 - win(t, 15.4, 16.6));
  const lookUp = win(t, 16.2, 17.0);
  const relax = win(t, 18.6, 19.6);
  const glanceMia = win(t, 12.3, 12.5) * (1 - win(t, 12.9, 13.1));
  let pose: Pose;
  if (t < reach) pose = walk((walkK * 410 / STRIDE) * Math.PI * 2, 1, { armF: [12, 30], mouth: 0.1 });
  else {
    const seated = sit({
      lean: 10 - 12 * lookUp - 4 * relax,
      head: 14 - 22 * lookUp + 8 * rub - 6 * glanceMia,
      armN: work ? [lerp(lerp(66 + typing, 104, phoneUp), 112, rub), lerp(lerp(38, 96, phoneUp), 108, rub)] : [40, 40],
      armF: work ? [lerp(62 - typing, 50, lookUp), lerp(44, 40, lookUp)] : [30, 40],
      brow: -0.8 * win(t, 10, 11) - 0.4 * rub + 1.4 * lookUp - 0.5 * relax,
      mouth: lerp(lerp(0.1, -0.5, win(t, 11, 13)), 0.5, relax),
      eyes: rub > 0.6 ? 0.15 : 1,
      look: phoneUp > 0.5 ? 0.6 : 0,
    });
    pose = blend(stand(t, 1, { armF: [12, 30] }), seated, sitK);
  }
  const seat = t < reach ? undefined : lerp(STAND_HIP, SEAT, sitK);
  // Mia drawing at the far end (faces left), Sam cooking
  const draw = Math.sin(tw * 9) * 8;
  const showDrawing = win(t, 12.2, 12.5) * (1 - win(t, 13.0, 13.3));
  const miaPose: Pose = sit({ lean: 12 - 14 * showDrawing, head: 18 - 16 * showDrawing, armN: [lerp(70 + draw, 120, showDrawing), lerp(30, 10, showDrawing)], armF: [60, 34], legN: [88, -40 + 14 * Math.sin(tw * 3)], legF: [84, -50 - 14 * Math.sin(tw * 3)], mouth: 0.8, eyes: 1 });
  const stir = Math.sin(tw * 4.2);
  const samTurn = win(t, 10.9, 11.3) * (1 - win(t, 12.0, 12.4));
  const samPose: Pose = stand(tw, 3, { armN: [64 + 10 * stir, 40 - 10 * stir], armF: [50, 60], head: 10, turn: 0.8 * samTurn, mouth: 0.6 });

  const tab = Math.floor(Math.max(0, t - 9.6) / 0.75);
  const wash = win(t, 15.8, 17.2);
  const R: Cam = v ? { x: 40, y: -520, z: 1.45 } : { x: 0, y: -380, z: 1.3 };
  const keys = v
    ? [
        { t: 6.6, c: { x: -220, y: -380, z: 1.7 } },
        { t: 8.8, c: { x: -60, y: -440, z: 1.55 } },
        { t: 12, c: { x: 30, y: -520, z: 1.45 } },
        { t: 15, c: { x: 40, y: -560, z: 1.4 } },
        { t: 17, c: { x: 40, y: -620, z: 1.3 } },
        { t: 21.4, c: { x: 40, y: -690, z: 1.2 } },
      ]
    : [
        { t: 6.6, c: { x: -250, y: -330, z: 1.5 } },
        { t: 8.8, c: { x: -60, y: -360, z: 1.35 } },
        { t: 12, c: { x: 0, y: -380, z: 1.3 } },
        { t: 15, c: { x: 20, y: -400, z: 1.26 } },
        { t: 17, c: { x: 30, y: -420, z: 1.2 } },
        { t: 21.4, c: { x: 40, y: -440, z: 1.12 } },
      ];
  const cam = camPath(keys, t);
  const clutterLevel = win(t, 9.4, 14.8);
  return (
    <g>
      <Layer cam={cam} r={R} d={1}>
        <Room t={tw} night={0.25} lamp={0.6 + 0.4 * clutterLevel} door={win(t, 6.9, 7.3) * (1 - win(t, 8.6, 9.2))} lid={lid} tab={tab} wash={wash} />
        {/* Sam at the stove, Mia at the table */}
        <Person spec={SAM} pose={samPose} x={560} y={4} s={1} face={1} />
        <Person spec={MIA} pose={miaPose} x={352} y={-2} s={1} face={-1} seat={250}
          holdN={showDrawing > -1 ? <g opacity={1}><rect x={-26} y={-6} width={52} height={40} rx={3} fill={P.white} /><path d="M -16 22 L -6 6 L 4 18 L 14 2" stroke={P.lav} strokeWidth={3} fill="none" /><circle cx={12} cy={-0} r={5} fill={P.warm} /></g> : null} />
        {/* bag by the chair */}
        {t > reach ? <rect x={-262} y={-64} width={52} height={64} rx={10} fill={shade(P.charcoal, 1.4)} /> : null}
        <Person spec={ALEX} pose={pose} x={ax} y={0} s={1} face={1} seat={seat}
          holdN={phoneUp > 0.3 ? <g><rect x={-9} y={-6} width={18} height={30} rx={4} fill={P.charcoal} /><rect x={-6} y={-3} width={12} height={22} rx={2} fill={P.lavLight} /></g> : null}
          holdF={t < reach ? <rect x={-20} y={-4} width={40} height={52} rx={8} fill={shade(P.charcoal, 1.4)} /> : null} />
        {/* financial clutter around Alex */}
        <ClutterField t={t} v={v} cx={-30} cy={v ? -600 : -440} rx={v ? 340 : 640} ry={v ? 480 : 300} tension={0.6 + clutterLevel} />
        <Glow x={0} y={-330} r={400 + 900 * wash} c="lavsoft" a={0.7 * wash * (1 - 0.4 * win(t, 19, 21))} />
      </Layer>
      {/* foreground: chair back + plant, out of focus */}
      <Layer cam={cam} r={R} d={1.35}>
        <g opacity={0.95}>
          <path d={`M ${v ? -700 : -1150} 520 Q ${v ? -640 : -1080} 260 ${v ? -560 : -1000} 160`} stroke={P.sageDeep} strokeWidth={40} fill="none" strokeLinecap="round" />
          <path d={`M ${v ? -700 : -1150} 520 Q ${v ? -760 : -1220} 300 ${v ? -840 : -1300} 220`} stroke={P.sage} strokeWidth={34} fill="none" strokeLinecap="round" />
          <rect x={v ? 520 : 1000} y={80} width={46} height={600} rx={12} fill={P.woodDark} />
          <rect x={v ? 470 : 950} y={200} width={160} height={30} rx={10} fill={P.wood} />
        </g>
      </Layer>
      {/* vignette tightening with clutter */}
      <rect x={-200} y={-200} width={5000} height={5000} fill={P.charcoal} opacity={0.08 * clutterLevel * (1 - wash)} />
    </g>
  );
};
