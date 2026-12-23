import React from "react";
import { ALEX, MIA, Person, SAM, SEAT, STAND_HIP, STRIDE, blend, kneel, run, sit, stand, walk, type Pose } from "./rig";
import { Glow, Layer, Tree, camPath, useFmt, type Cam } from "./kit";
import { ClutterField } from "./finance";
import { Room } from "./home";
import { P, mixHex, shade } from "./theme";
import { clamp01, ease, hash, lerp, win } from "./timeline";

/** Scene 8 — life comes first (51–57.6): laptop closes, Alex joins his family in the evening garden. */
export const CUT = 53.55; // hidden behind the passing wall

const Interior: React.FC<{ t: number; v: boolean }> = ({ t, v }) => {
  const lid = 1 - ease((t - 51.6) / 0.5);
  const up = ease((t - 52.2) / 0.7);
  const walkK = clamp01((t - 52.9) / 0.8);
  const ax = lerp(-150, 60, walkK);
  let pose: Pose;
  const seated = sit({ lean: 4 - 6 * win(t, 51.6, 52.0), head: 6, armN: [lerp(62, 80, win(t, 51.6, 51.9)), lerp(38, 20, win(t, 51.6, 51.9))], armF: [50, 40], mouth: 0.8, brow: 0.3 });
  if (t < 52.9) pose = blend(seated, stand(t, 1, { mouth: 0.9 }), up);
  else pose = walk((walkK * 210 / STRIDE) * Math.PI * 2, 1, { mouth: 0.9 });
  const seat = t < 52.9 ? lerp(SEAT, STAND_HIP, up) : undefined;
  return (
    <g>
      <Room t={t} night={0.85} lamp={1} door={0} lid={lid} tab={0} wash={0} glassDoor={1} />
      <ClutterField t={t} v={v} cx={-30} cy={-440} rx={600} ry={300} organisedOnly faint={0.38} />
      <Person spec={ALEX} pose={pose} x={ax} y={0} s={1} seat={seat} tint={0.2} />
    </g>
  );
};

const Garden: React.FC<{ t: number; v: boolean }> = ({ t, v }) => {
  const g = (k: number) => k;
  void g;
  // Alex steps out and walks right, kneels, hugs Mia; Sam joins
  const aw = clamp01((t - CUT) / 1.0);
  const ax = lerp(-30, 250, aw);
  const kneelK = ease((t - 54.55) / 0.45);
  const hug = win(t, 54.85, 55.15);
  const aPose: Pose = t < 54.55 ? walk((aw * 280 / STRIDE) * Math.PI * 2, 1, { mouth: 1 }) : blend(stand(t, 1, { mouth: 1 }), kneel({ armN: [lerp(70, 84, hug), lerp(30, 70, hug)], armF: [lerp(66, 80, hug), lerp(34, 74, hug)], head: 10, mouth: 1, eyes: hug > 0.5 ? 0.15 : 1, brow: 0.6 }), kneelK);
  // Mia runs from the right
  const mk = clamp01((t - 53.6) / 1.15);
  const mx = lerp(980, 400, ease(mk));
  const mPose: Pose = mk < 1 ? run(mk * 9, { mouth: 1 }) : stand(t, 4, { armN: [150, 30], armF: [146, 34], lean: -4, mouth: 1, eyes: 0.15 });
  // Sam walks over and rests a hand on Alex's shoulder
  const sk = clamp01((t - 54.6) / 1.3);
  const sx = lerp(900, 520, ease(sk));
  const sPose: Pose = sk < 1 ? walk((sk * 380 / STRIDE) * Math.PI * 2, 1, { mouth: 1 }) : stand(t, 3, { armN: [lerp(10, 78, win(t, 55.9, 56.4)), 8], mouth: 1, head: 10 });
  const tw = (i: number) => 0.7 + 0.3 * Math.sin(t * 3 + i * 1.7);
  const bulbs = Array.from({ length: 16 }).map((_, i) => {
    const u = i / 15;
    const x = lerp(-40, 1180, u), y = lerp(-560, -470, u) + Math.sin(Math.PI * u) * 110;
    return [x, y, i] as const;
  });
  const bulbs2 = Array.from({ length: 12 }).map((_, i) => {
    const u = i / 11;
    const x = lerp(-40, 900, u), y = lerp(-640, -700, u) + Math.sin(Math.PI * u) * 90;
    return [x, y, i + 20] as const;
  });
  return (
    <g>
      <defs>
        <linearGradient id="eve" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E3566" />
          <stop offset="0.55" stopColor="#8C6FA8" />
          <stop offset="1" stopColor="#F3B98A" />
        </linearGradient>
      </defs>
      <rect x={-2000} y={-2400} width={5000} height={2400} fill="url(#eve)" />
      {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={-1500 + hash(i) * 4000} cy={-2300 + hash(i + 7) * 1200} r={2 + hash(i + 2) * 2.5} fill={P.white} opacity={0.4 + 0.5 * Math.sin(t * 2 + i)} />)}
      {/* neighbour roofs */}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} opacity={0.9}>
          <rect x={-900 + i * 420} y={-560 - hash(i) * 120} width={300} height={600} fill="#5D4F86" />
          <path d={`M ${-920 + i * 420} ${-560 - hash(i) * 120} L ${-750 + i * 420} ${-700 - hash(i) * 120} L ${-580 + i * 420} ${-560 - hash(i) * 120} Z`} fill="#4C4174" />
          <rect x={-850 + i * 420} y={-480 - hash(i) * 120} width={40} height={50} fill={P.warm} opacity={hash(i + 3) > 0.4 ? 0.85 : 0.2} />
          <rect x={-760 + i * 420} y={-480 - hash(i) * 120} width={40} height={50} fill={P.warm} opacity={hash(i + 5) > 0.5 ? 0.85 : 0.2} />
        </g>
      ))}
      {/* fence */}
      <rect x={-2000} y={-200} width={5000} height={200} fill="#7C6A88" />
      {Array.from({ length: 60 }).map((_, i) => <rect key={i} x={-2000 + i * 80} y={-230} width={60} height={230} rx={6} fill="#8E7B98" />)}
      <rect x={-2000} y={-160} width={5000} height={12} fill="#6E5D7B" />
      <Tree x={1250} y={-10} s={2.6} t={t} seed={3} c="#6F8F7A" tint={0.4} />
      <Tree x={-760} y={-10} s={2.0} t={t} seed={5} c="#6F8F7A" tint={0.4} />
      {/* lawn */}
      <rect x={-2000} y={0} width={5000} height={1000} fill="#8FA88C" />
      <rect x={-2000} y={0} width={5000} height={1000} fill="#3E3566" opacity={0.25} />
      {/* house back wall with glass door (left) */}
      <g>
        <rect x={-1100} y={-900} width={1000} height={900} fill="#D9CDE3" />
        <rect x={-1100} y={-900} width={1000} height={900} fill="#3E3566" opacity={0.2} />
        <rect x={-440} y={-640} width={290} height={640} fill="#F7DDB4" />
        <Glow x={-295} y={-300} r={420} c="warm" a={0.7} />
        {/* the organised plan, small and calm, inside */}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-410} y={-580 + i * 34} width={110} height={24} rx={8} fill={P.white} opacity={0.75} />)}
        {[0, 1].map((i) => <rect key={i} x={-280} y={-580 + i * 56} width={92} height={44} rx={10} fill={P.white} opacity={0.75} />)}
        <path d="M -295 -640 L -295 0" stroke="#CDBFDA" strokeWidth={10} />
        <rect x={-460} y={-660} width={330} height={20} fill="#CDBFDA" />
        <rect x={-900} y={-660} width={300} height={260} fill="#F7DDB4" />
        <path d="M -750 -660 L -750 -400 M -900 -530 L -600 -530" stroke="#CDBFDA" strokeWidth={10} />
      </g>
      {/* deck */}
      <path d="M -1100 0 L 760 0 L 800 70 L -1100 70 Z" fill="#B9906D" />
      {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M ${-1100 + i * 90} 0 L ${-1100 + i * 90 + 6} 70`} stroke="#9C7558" strokeWidth={3} />)}
      {/* table with lantern */}
      <g transform="translate(720,0)">
        <rect x={-110} y={-150} width={220} height={16} rx={5} fill={P.woodDark} />
        <path d="M -90 0 L -90 -134 M 90 0 L 90 -134" stroke={P.woodDark} strokeWidth={10} />
        <rect x={-18} y={-210} width={36} height={60} rx={8} fill={P.charcoal} />
        <rect x={-12} y={-200} width={24} height={42} rx={5} fill={P.warm} opacity={0.6 + 0.3 * tw(1)} />
        <Glow x={0} y={-180} r={130} c="warm" a={0.7} />
      </g>
      {/* string lights */}
      <path d={`M ${bulbs[0][0]} ${bulbs[0][1]} ${bulbs.map(([x, y]) => `L ${x} ${y - 10}`).join(" ")}`} stroke={P.charcoal} strokeWidth={2.5} fill="none" opacity={0.7} />
      <path d={`M ${bulbs2[0][0]} ${bulbs2[0][1]} ${bulbs2.map(([x, y]) => `L ${x} ${y - 10}`).join(" ")}`} stroke={P.charcoal} strokeWidth={2.5} fill="none" opacity={0.7} />
      <rect x={1176} y={-560} width={14} height={560} rx={5} fill={P.woodDark} />
      {[...bulbs, ...bulbs2].map(([x, y, i]) => (
        <g key={i}>
          <Glow x={x} y={y} r={54} c="warm" a={0.55 * tw(i)} />
          <ellipse cx={x} cy={y} rx={8} ry={11} fill="#FFE6B8" opacity={0.85 + 0.15 * tw(i)} />
        </g>
      ))}
      {/* family */}
      <Person spec={SAM} pose={sPose} x={sx} y={30} s={1} face={-1} tint={0.25} />
      <Person spec={ALEX} pose={aPose} x={ax} y={34} s={1} face={1} tint={0.2} />
      <Person spec={MIA} pose={mPose} x={mx} y={36} s={1} face={-1} tint={0.2} />
      {/* fireflies */}
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={-400 + hash(i) * 1800 + Math.sin(t * 0.7 + i) * 30} cy={-380 + hash(i + 5) * 300 + Math.cos(t * 0.9 + i) * 20} r={4} fill="#FFE6B8" opacity={0.3 + 0.6 * Math.max(0, Math.sin(t * 2.5 + i * 2))} />
      ))}
    </g>
  );
};

export const LifeScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const garden = t >= CUT;
  // interior camera pans right with Alex, accelerating into the wall wipe
  const Ri: Cam = v ? { x: -60, y: -470, z: 1.45 } : { x: 0, y: -360, z: 1.3 };
  const camI = camPath([{ t: 51, c: v ? { x: -80, y: -420, z: 1.5 } : { x: -20, y: -360, z: 1.35 } }, { t: 52.8, c: Ri }, { t: CUT, c: { ...Ri, x: Ri.x + 520 } }], t);
  const Rg: Cam = v ? { x: 220, y: -440, z: 1.3 } : { x: 280, y: -330, z: 1.05 };
  const camG = camPath([{ t: CUT - 0.3, c: { ...Rg, x: Rg.x - 380 } }, { t: 54.6, c: Rg }, { t: 57.6, c: { x: 330, y: v ? -330 : -280, z: Rg.z * 1.22 } }], t);
  const wipe = (t - (CUT - 0.25)) / 0.5; // foreground wall passes
  const { W, H } = useFmt();
  const bloom = win(t, 56.9, 57.6);
  return (
    <g>
      {!garden ? (
        <Layer cam={camI} r={Ri} d={1}><Interior t={t} v={v} /></Layer>
      ) : (
        <Layer cam={camG} r={Rg} d={1}><Garden t={t} v={v} /></Layer>
      )}
      {wipe > 0 && wipe < 1 ? (
        <g transform={`translate(${lerp(W * 1.1, -W * 1.6, wipe)},0)`}>
          <rect x={0} y={-100} width={W * 1.3} height={H + 200} fill={mixHex("#CDBFDA", "#8C7BA3", 0.4)} />
          <rect x={W * 0.08} y={-100} width={W * 0.06} height={H + 200} fill={shade("#CDBFDA", 0.85)} />
          <rect x={W * 1.16} y={-100} width={W * 0.06} height={H + 200} fill={shade("#CDBFDA", 0.85)} />
        </g>
      ) : null}
      {bloom > 0 ? <rect x={0} y={0} width={W} height={H} fill={P.porcelain} opacity={bloom} /> : null}
      {bloom > 0 ? <Glow x={W / 2} y={H * 0.45} r={Math.max(W, H) * (0.4 + bloom)} c="white" a={bloom} /> : null}
    </g>
  );
};
