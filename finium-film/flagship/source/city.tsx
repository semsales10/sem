import React from "react";
import { ALEX, CROWD, Person, STRIDE, stand, walk, type Spec } from "./rig";
import { Bicycle, Car, Chip, Glow, Lamp, Layer, Tree, camPath, rnd, useFmt, type Cam } from "./kit";
import { P, mixHex, shade } from "./theme";
import { clamp01, hash, life, win } from "./timeline";

/** Scene 1 — the city wakes up (0–7.2 s). World: sidewalk walking line y = 0, facades from y = -30 upward. */

// ---------------------------------------------------------------- time of day
const dusk = (t: number) => win(t, 4.3, 6.5);
export const skyColors = (k: number) => ({
  top: mixHex("#E4DCF3", "#7E6BB5", k),
  mid: mixHex("#EFE8F6", "#C7A4C8", k),
  hor: mixHex("#FAF0EA", "#F4C38E", k),
});

// ---------------------------------------------------------------- building pieces
const Win: React.FC<{ x: number; y: number; w: number; h: number; lit: number; curtain?: boolean; plant?: boolean; tint: number }> = ({ x, y, w, h, lit, curtain, plant, tint }) => (
  <g>
    <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={3} fill={shade("#F4F1F8", 1 - tint * 0.3)} />
    <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#glass)" />
    {lit > 0 ? <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#glassWarm)" opacity={lit} /> : null}
    <path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h * 0.38} L ${x + w} ${y + h * 0.38}`} stroke={shade("#F4F1F8", 1 - tint * 0.3)} strokeWidth={4} />
    <path d={`M ${x + 4} ${y + h - 6} L ${x + w * 0.45} ${y + 6}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.25 * (1 - lit)} />
    {curtain ? <rect x={x + 2} y={y + 2} width={w * 0.22} height={h - 4} fill={P.lavLight} opacity={0.8} /> : null}
    <rect x={x - 8} y={y + h + 3} width={w + 16} height={7} rx={2} fill={shade(P.stone, 1 - tint * 0.3)} />
    {plant ? (
      <g transform={`translate(${x + w - 18},${y + h + 3})`}>
        <rect x={-10} y={-12} width={20} height={12} rx={2} fill={P.brick} />
        <circle cx={-6} cy={-16} r={8} fill={P.sageDeep} /><circle cx={4} cy={-19} r={9} fill={P.sage} />
      </g>
    ) : null}
  </g>
);

type Bld = { x0: number; x1: number; h: number; c: string; kind: "grocery" | "bakery" | "cafe" | "office" | "apt" | "plain" | "aptAlex" };
const STREET: Bld[] = [
  { x0: -1400, x1: -900, h: 980, c: "#E7DCE6", kind: "plain" },
  { x0: -900, x1: -480, h: 760, c: "#DCE6DA", kind: "grocery" },
  { x0: -480, x1: -120, h: 880, c: "#F3EEE7", kind: "bakery" },
  { x0: -120, x1: 330, h: 820, c: "#E9E3F6", kind: "cafe" },
  { x0: 330, x1: 900, h: 1320, c: "#D9D3E0", kind: "office" },
  { x0: 900, x1: 1380, h: 1040, c: "#EADCCF", kind: "aptAlex" },
  { x0: 1380, x1: 1820, h: 900, c: "#E2DDEB", kind: "apt" },
  { x0: 1820, x1: 2300, h: 1120, c: "#ECE5DA", kind: "plain" },
];
export const ALEX_WINDOW = { x: 1140, y: -690, w: 150, h: 190 };

const Facade: React.FC<{ b: Bld; t: number; tint: number }> = ({ b, t, tint }) => {
  const w = b.x1 - b.x0;
  const col = shade(b.c, 1 - tint * 0.25);
  const top = -30 - b.h;
  const floors = Math.floor((b.h - 260) / 190);
  const cols = Math.max(2, Math.floor(w / 140));
  const els: React.ReactNode[] = [];
  if (b.kind !== "office") {
    for (let f = 0; f < floors; f++) {
      for (let c = 0; c < cols; c++) {
        const ww = 74, wh = 112;
        const gx = b.x0 + (w - cols * ww) / (cols + 1) * (c + 1) + c * ww;
        const gy = -30 - 300 - f * 190 - wh;
        const id = b.x0 * 7 + f * 13 + c;
        const isAlex = b.kind === "aptAlex" && f === 1 && c === 1;
        const lit = isAlex ? win(t, 4.6, 5.6) : clamp01((tint - hash(id) * 0.8) * 3) * (hash(id + 1) > 0.35 ? 1 : 0);
        if (isAlex) continue;
        els.push(<Win key={`${f}-${c}`} x={gx} y={gy} w={ww} h={wh} lit={lit} tint={tint} curtain={hash(id + 2) > 0.6} plant={hash(id + 3) > 0.7} />);
        if (b.kind === "apt" || b.kind === "aptAlex") {
          els.push(<g key={`b${f}-${c}`}><rect x={gx - 14} y={gy + wh + 10} width={ww + 28} height={10} fill={shade(P.stoneDark, 1 - tint * 0.3)} /><path d={`M ${gx - 12} ${gy + wh + 10} L ${gx - 12} ${gy + wh - 30} L ${gx + ww + 12} ${gy + wh - 30} L ${gx + ww + 12} ${gy + wh + 10}`} stroke={shade(P.charcoal, 1)} strokeWidth={2.5} fill="none" opacity={0.55} />{[0.2, 0.4, 0.6, 0.8].map((k) => <path key={k} d={`M ${gx - 12 + (ww + 24) * k} ${gy + wh - 30} L ${gx - 12 + (ww + 24) * k} ${gy + wh + 10}`} stroke={P.charcoal} strokeWidth={1.5} opacity={0.4} />)}</g>);
        }
      }
    }
  }
  return (
    <g>
      <rect x={b.x0} y={top} width={w} height={b.h} fill={col} />
      <rect x={b.x0} y={top} width={w * 0.08} height={b.h} fill={shade(b.c, 0.9 - tint * 0.2)} />
      <rect x={b.x0 - 6} y={top - 14} width={w + 12} height={18} rx={3} fill={shade(b.c, 0.88 - tint * 0.2)} />
      <rect x={b.x0} y={-292} width={w} height={14} fill={shade(b.c, 0.9 - tint * 0.2)} />
      {els}
      {b.kind === "aptAlex" ? <AlexWindow t={t} tint={tint} /> : null}
    </g>
  );
};

const AlexWindow: React.FC<{ t: number; tint: number }> = ({ t, tint }) => {
  const { x, y, w, h } = ALEX_WINDOW;
  const lit = win(t, 4.6, 5.6);
  return (
    <g>
      <rect x={x - w / 2 - 6} y={y - h / 2 - 6} width={w + 12} height={h + 12} rx={3} fill={shade("#F4F1F8", 1 - tint * 0.3)} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="url(#glass)" />
      <g opacity={lit}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#F7DDB4" />
        {/* hint of the dining room: pendant lamp, table, figure */}
        <path d={`M ${x} ${y - h / 2} L ${x} ${y - 40}`} stroke={P.charcoal} strokeWidth={2} />
        <path d={`M ${x - 22} ${y - 26} L ${x - 12} ${y - 42} L ${x + 12} ${y - 42} L ${x + 22} ${y - 26} Z`} fill={P.charcoal} />
        <ellipse cx={x} cy={y - 10} rx={70} ry={40} fill="url(#gl-warm)" />
        <rect x={x - 60} y={y + 46} width={120} height={8} fill={P.woodDark} />
        <rect x={x + 22} y={y + 6} width={18} height={30} rx={7} fill={P.charcoal} opacity={0.18} />
        <circle cx={x + 31} cy={y - 4} r={8} fill={P.charcoal} opacity={0.18} />
      </g>
      <path d={`M ${x} ${y - h / 2} L ${x} ${y + h / 2} M ${x - w / 2} ${y - h * 0.12} L ${x + w / 2} ${y - h * 0.12}`} stroke="#F4F1F8" strokeWidth={5} />
      <rect x={x - w / 2 - 10} y={y + h / 2 + 4} width={w + 20} height={8} rx={2} fill={P.stone} />
    </g>
  );
};

/** Ground floors: shopfronts with life. */
const Shopfronts: React.FC<{ t: number; tint: number }> = ({ t, tint }) => {
  const shutter = 1 - win(t, 0.1, 1.5); // bakery shutter rolls up
  return (
    <g>
      {/* grocery */}
      <rect x={-880} y={-270} width={380} height={240} fill={shade("#C7DCC4", 1 - tint * 0.25)} />
      <rect x={-860} y={-250} width={200} height={190} fill="url(#glass)" />
      {[0, 1, 2].map((r) => <rect key={r} x={-850} y={-230 + r * 55} width={180} height={8} fill={P.wood} opacity={0.6} />)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={-840 + i * 22} cy={-238 + (i % 3) * 55} r={8} fill={[P.warmDeep, P.sage, P.warm, P.brick][i % 4]} opacity={0.85} />)}
      <rect x={-640} y={-250} width={110} height={220} fill={shade(P.sageDeep, 0.9)} />
      <rect x={-630} y={-240} width={90} height={200} fill="url(#glass)" opacity={0.85} />
      <path d="M -900 -300 L -480 -300 L -500 -262 L -880 -262 Z" fill={P.sageDeep} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${-860 + i * 70},-30)`}>
          <path d="M -26 0 L -30 -36 L 30 -36 L 26 0 Z" fill={P.wood} />
          {[0, 1, 2, 3].map((j) => <circle key={j} cx={-20 + j * 13} cy={-40} r={8} fill={[P.warmDeep, P.sage, "#E9C46A", P.brick][(i + j) % 4]} />)}
        </g>
      ))}
      {/* bakery */}
      <rect x={-470} y={-276} width={340} height={246} fill={shade("#EAD9C5", 1 - tint * 0.25)} />
      <rect x={-450} y={-250} width={300} height={200} fill="#F6E2C4" />
      {[0, 1].map((r) => <rect key={r} x={-440} y={-190 + r * 60} width={280} height={8} fill={P.woodDark} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={-420 + i * 46} cy={-200} rx={18} ry={10} fill={P.wood} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={-420 + i * 46} cy={-140} rx={14} ry={12} fill={shade(P.wood, 1.15)} />)}
      <g>
        <rect x={-450} y={-250} width={300} height={200 * shutter} fill={P.stoneDark} />
        {Array.from({ length: Math.ceil(14 * shutter) }).map((_, i) => <path key={i} d={`M -450 ${-250 + i * 14} L -150 ${-250 + i * 14}`} stroke={P.slate} strokeWidth={1.5} opacity={0.5} />)}
        <rect x={-452} y={-252 + 200 * shutter - 6} width={304} height={10} rx={3} fill={P.slate} />
      </g>
      <rect x={-480} y={-312} width={360} height={36} rx={4} fill={P.charcoal} />
      <text x={-300} y={-287} textAnchor="middle" fontFamily='"Finium Serif", serif' fontSize={26} fill={P.porcelain} fontStyle="italic">Bakery</text>
      {/* café */}
      <rect x={-110} y={-276} width={430} height={246} fill={shade("#D9CDEF", 1 - tint * 0.25)} />
      <rect x={-90} y={-250} width={240} height={220} fill="url(#glass)" />
      <ellipse cx={30} cy={-150} rx={140} ry={90} fill="url(#gl-warm)" opacity={0.5} />
      {[0, 1, 2].map((i) => <rect key={i} x={-70 + i * 70} y={-150} width={40} height={6} fill={P.woodDark} opacity={0.7} />)}
      <rect x={180} y={-230} width={130} height={110} fill="#F6E2C4" />
      {/* awning */}
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M ${-120 + i * 50} -316 L ${-70 + i * 50} -316 L ${-62 + i * 50} -266 L ${-112 + i * 50} -266 Z`} fill={i % 2 ? P.porcelain : P.lav} />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M ${-112 + i * 50} -266 L ${-62 + i * 50} -266 Q ${-87 + i * 50} -248 ${-112 + i * 50} -266 Z`} fill={i % 2 ? P.porcelain : P.lav} />
      ))}
      <text x={100} y={-330} textAnchor="middle" fontFamily='"Finium Serif", serif' fontSize={30} fill={P.charcoal} fontStyle="italic">Café Lumen</text>
      {/* outdoor tables */}
      {[-40, 90].map((tx, i) => (
        <g key={i} transform={`translate(${tx},-30)`}>
          <rect x={-3} y={-92} width={6} height={92} fill={P.charcoal} />
          <ellipse cx={0} cy={-94} rx={36} ry={7} fill={P.porcelain} stroke={P.stoneDark} />
          <path d="M -30 0 L -26 -60 M 30 0 L 26 -60" stroke={P.charcoal} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Office: glass curtain wall with people working (salary moment). */
const Office: React.FC<{ t: number; tint: number }> = ({ t, tint }) => {
  const x0 = 360, x1 = 870, top = -1310;
  const floors = 5;
  return (
    <g>
      <rect x={x0} y={top} width={x1 - x0} height={1280} fill="url(#glass)" opacity={0.95} />
      {Array.from({ length: floors }).map((_, f) => {
        const fy = -40 - (f + 1) * 240;
        return (
          <g key={f}>
            <rect x={x0} y={fy + 236} width={x1 - x0} height={14} fill={shade(P.stoneDark, 1 - tint * 0.3)} />
            {f > 0 ? (
              <g>
                <rect x={x0} y={fy + 40} width={x1 - x0} height={196} fill={mixHex("#E7E2F1", "#F5D7A9", tint)} opacity={0.55} />
                {[0, 1, 2].map((d) => {
                  const dx = x0 + 70 + d * 160;
                  const seed = f * 5 + d;
                  if (hash(seed) < 0.25) return null;
                  const typ = Math.sin(t * 14 + seed) * 6;
                  return (
                    <g key={d}>
                      <rect x={dx - 40} y={fy + 172} width={110} height={8} fill={P.slate} />
                      <rect x={dx - 14} y={fy + 195} width={30} height={6} rx={3} fill={P.charcoal} opacity={0.7} /><rect x={dx - 2} y={fy + 200} width={5} height={32} fill={P.charcoal} opacity={0.7} />
                      <rect x={dx + 26} y={fy + 132} width={40} height={30} rx={3} fill={P.charcoal} />
                      <rect x={dx + 29} y={fy + 135} width={34} height={22} rx={2} fill={P.lavLight} opacity={0.9} />
                      <Person spec={CROWD[(seed % 6) + 1] as Spec} pose={{ lean: 6, legN: [86, -84], legF: [82, -78], armN: [60 + typ, 50], armF: [55 - typ, 54], eyes: 1, head: 6 }} x={dx} y={fy + 232} s={0.42} seat={88} shadow={0} tint={tint * 0.5} />
                    </g>
                  );
                })}
              </g>
            ) : null}
          </g>
        );
      })}
      {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={x0 + i * ((x1 - x0) / 6) - 3} y={top} width={6} height={1280} fill={shade(P.charcoal, 1.4)} opacity={0.5} />)}
      <rect x={x0 - 10} y={top - 20} width={x1 - x0 + 20} height={24} fill={P.charcoal} opacity={0.8} />
      {/* lobby */}
      <rect x={x0 + 160} y={-200} width={180} height={170} fill={shade(P.charcoal, 1.25)} opacity={0.75} />
      <rect x={x0 + 170} y={-190} width={75} height={160} fill="url(#glass)" opacity={0.8} />
      <rect x={x0 + 255} y={-190} width={75} height={160} fill="url(#glass)" opacity={0.8} />
    </g>
  );
};

// ---------------------------------------------------------------- traffic & foreground
const Bus: React.FC<{ x: number; y: number; tint: number }> = ({ x, y, tint }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={4} rx={330} ry={14} fill={P.charcoal} opacity={0.15} />
    <rect x={-320} y={-250} width={640} height={220} rx={26} fill={shade(P.lav, 1 - tint * 0.2)} />
    <rect x={-320} y={-80} width={640} height={50} rx={8} fill={shade(P.lavDeep, 1 - tint * 0.2)} />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={-290 + i * 96} y={-226} width={80} height={96} rx={10} fill={P.lavSoft} opacity={0.92} />
    ))}
    {[-210, 210].map((cx) => <g key={cx}><circle cx={cx} cy={-26} r={34} fill={P.charcoal} /><circle cx={cx} cy={-26} r={15} fill={P.stone} /></g>)}
  </g>
);

export const CityScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const tint = dusk(t);
  const sky = skyColors(tint);
  // Alex: walk → café stop → walk
  const SPD = 262; // units/s ≈ 1 cycle/s
  const ax = t < 1.45 ? -230 + SPD * t : t < 2.95 ? -230 + SPD * 1.45 : -230 + SPD * 1.45 + SPD * (t - 2.95);
  const walking = t < 1.45 || t >= 2.95;
  const ph = (ax / STRIDE) * Math.PI * 2;
  const settle = walking ? 1 : 0;
  const reach = win(t, 1.62, 1.85) * (1 - win(t, 2.25, 2.5));
  const take = win(t, 2.45, 2.7);
  const alexPose = walking
    ? walk(ph, 1, { mouth: 0.4, armN: t > 2.9 ? [30, 70] : walk(ph).armN })
    : stand(t, 1, { armN: [58 + 30 * reach - 10 * take, 50 - 25 * reach + 30 * take], look: 1, mouth: 0.6 });
  void settle;

  // camera
  const R: Cam = v ? { x: 120, y: -560, z: 1.0, ay: 0.5 } : { x: 0, y: -330, z: 0.92 };
  const keys = v
    ? [
        { t: 0, c: { x: -150, y: -560, z: 1.0 } },
        { t: 1.6, c: { x: 140, y: -540, z: 1.06 } },
        { t: 2.9, c: { x: 190, y: -540, z: 1.06 } },
        { t: 4.4, c: { x: 600, y: -620, z: 0.98 } },
        { t: 5.7, c: { x: 1060, y: -760, z: 1.1 } },
        { t: 6.4, c: { x: ALEX_WINDOW.x, y: ALEX_WINDOW.y, z: 2.2 } },
        { t: 7.2, c: { x: ALEX_WINDOW.x, y: ALEX_WINDOW.y + 5, z: 6.6 } },
      ]
    : [
        { t: 0, c: { x: -120, y: -330, z: 0.92 } },
        { t: 1.6, c: { x: 160, y: -320, z: 1.02 } },
        { t: 2.9, c: { x: 210, y: -320, z: 1.02 } },
        { t: 4.4, c: { x: 640, y: -380, z: 0.92 } },
        { t: 5.7, c: { x: 1040, y: -620, z: 1.0 } },
        { t: 6.4, c: { x: ALEX_WINDOW.x, y: ALEX_WINDOW.y, z: 1.9 } },
        { t: 7.2, c: { x: ALEX_WINDOW.x, y: ALEX_WINDOW.y + 5, z: 5.8 } },
      ];
  const cam = camPath(keys, t);

  // pedestrians: [spec, x0, speed, y, face]
  const walkers: [Spec, number, number, number][] = [
    [CROWD[1], -1000, 240, 20],
    [CROWD[5], 2100, -230, 34],
    [CROWD[9], -100, -150, -8],
    [CROWD[0], 1300, -250, 26],
    [CROWD[1], -1500, 255, 40],
  ];
  const parentX = 300 - 205 * t;

  const ripple = (t - 1.88) / 0.7;
  const busX = 2600 - 900 * t;
  const carA = -1600 + 700 * t;
  const carB = 2300 - 820 * (t - 1.2);
  const bikeX = -1200 + 520 * t;

  const SKYW = 9000;
  return (
    <g>
      {/* sky */}
      <defs>
        <linearGradient id="citySky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="0.55" stopColor={sky.mid} />
          <stop offset="1" stopColor={sky.hor} />
        </linearGradient>
      </defs>
      <Layer cam={cam} r={R} d={0.05}>
        <rect x={-SKYW} y={-4200} width={SKYW * 2} height={4400} fill="url(#citySky)" />
        <Glow x={600 - 400 * tint} y={-900 + 500 * tint} r={520} c={tint > 0.5 ? "peach" : "white"} a={0.9} />
        <circle cx={600 - 400 * tint} cy={-900 + 500 * tint} r={60} fill={mixHex("#FFFFFF", "#F8D2A2", tint)} opacity={0.85} />
      </Layer>
      {/* far skyline */}
      <Layer cam={cam} r={R} d={0.3}>
        {Array.from({ length: 22 }).map((_, i) => {
          const x = -2200 + i * 230 + rnd(i, -40, 40), h = rnd(i + 50, 600, 1500), w = rnd(i + 90, 150, 240);
          return (
            <g key={i}>
              <rect x={x} y={-30 - h} width={w} height={h} fill={mixHex("#DCD3EE", "#8F7BB8", tint * 0.8)} opacity={0.75} />
              {Array.from({ length: Math.floor(h / 70) }).map((_, j) => (
                <rect key={j} x={x + 16} y={-30 - h + 30 + j * 70} width={w - 32} height={10} fill={tint > 0.4 && hash(i * 31 + j) > 0.6 ? P.warm : "#FFFFFF"} opacity={0.35} />
              ))}
            </g>
          );
        })}
      </Layer>
      <Layer cam={cam} r={R} d={0.55}>
        {Array.from({ length: 18 }).map((_, i) => {
          const x = -1900 + i * 260 + rnd(i + 7, -30, 30), h = rnd(i + 20, 500, 1050), w = rnd(i + 40, 180, 260);
          return (
            <g key={i}>
              <rect x={x} y={-30 - h} width={w} height={h} fill={mixHex("#E6DFEF", "#A48FC4", tint * 0.8)} />
              <rect x={x} y={-30 - h} width={w * 0.15} height={h} fill={mixHex("#D8CFE6", "#8C78B0", tint * 0.8)} />
              {Array.from({ length: Math.floor(h / 90) }).map((_, j) => Array.from({ length: Math.floor(w / 60) }).map((__, k) => (
                <rect key={`${j}-${k}`} x={x + 20 + k * 60} y={-30 - h + 40 + j * 90} width={30} height={44} rx={2} fill={tint > 0.35 && hash(i * 17 + j * 5 + k) > 0.55 ? P.warm : "#F8F7FB"} opacity={0.6} />
              )))}
            </g>
          );
        })}
      </Layer>
      {/* street level */}
      <Layer cam={cam} r={R} d={1}>
        {STREET.map((b, i) => <Facade key={i} b={b} t={t} tint={tint} />)}
        <Office t={t} tint={tint} />
        <Shopfronts t={t} tint={tint} />
        {/* bakery owner raising the shutter */}
        <Person spec={CROWD[3]} pose={stand(t, 4, { armN: [170 - 50 * win(t, 0.1, 1.5), 10], armF: [165 - 50 * win(t, 0.1, 1.5), 14], turn: 0.3, mouth: 0.5 })} x={-250} y={-6} s={0.95} face={-1} tint={tint} />
        {/* barista in the service window */}
        <g>
          <rect x={180} y={-230} width={130} height={110} fill="#EBD2AE" />
          <Person spec={CROWD[2]} pose={stand(t, 2, { armN: [30 + 60 * win(t, 2.2, 2.45) * (1 - win(t, 2.7, 2.95)), 40], turn: 0.4, mouth: 0.8 })} x={268} y={-30} s={0.95} face={-1} shadow={0} tint={tint}
            holdN={t < 2.7 && t > 2.15 ? <g><rect x={-9} y={-6} width={18} height={24} rx={3} fill={P.porcelain} /><rect x={-10} y={-9} width={20} height={6} rx={2} fill={P.charcoal} /></g> : null} />
          <rect x={170} y={-128} width={150} height={98} fill={shade("#D9CDEF", 1 - tint * 0.25)} />
          <rect x={170} y={-136} width={150} height={12} rx={3} fill={P.porcelain} />
          {/* payment terminal */}
          <rect x={196} y={-162} width={26} height={30} rx={5} fill={P.charcoal} />
          <rect x={200} y={-158} width={18} height={10} rx={2} fill={P.lavLight} />
          {ripple > 0 && ripple < 1 ? [0, 0.3].map((o) => { const r = clamp01(ripple - o); return r > 0 ? <circle key={o} cx={209} cy={-150} r={10 + 60 * r} fill="none" stroke={P.lav} strokeWidth={4 * (1 - r)} opacity={1 - r} /> : null; }) : null}
        </g>
        <Chip x={-690} y={-330} k="bag" label="Groceries · paid" a={life(t, 0.5, 2.6, 0.35, 0.5)} s={1.35} />
        <Chip x={215} y={-380} k="cup" label="Coffee · paid" a={life(t, 2.0, 3.8, 0.3, 0.5)} s={1.35} />
        <Chip x={620} y={-700} k="bank" label="Salary · received" a={life(t, 3.5, 5.4, 0.35, 0.5)} s={1.35} />
        <Chip x={ALEX_WINDOW.x - 10} y={ALEX_WINDOW.y - 160} k="home" label="Rent · recurring" a={life(t, 4.9, 6.5, 0.35, 0.5)} s={1.35} />
        <Chip x={1600} y={-520} k="repeat" label="Phone plan · renewed" a={life(t, 5.2, 6.6, 0.35, 0.5)} s={1.2} />
        {/* sidewalk */}
        <rect x={-3000} y={-30} width={7000} height={110} fill={mixHex("#E9E5EE", "#B9AFC6", tint * 0.6)} />
        {Array.from({ length: 70 }).map((_, i) => <path key={i} d={`M ${-3000 + i * 100} -30 L ${-3000 + i * 100 - 20} 80`} stroke={P.stoneDark} strokeWidth={1.5} opacity={0.5} />)}
        <rect x={-3000} y={78} width={7000} height={14} fill={mixHex("#D5CFDD", "#9D93AE", tint * 0.6)} />
        <rect x={-3000} y={92} width={7000} height={300} fill={mixHex("#8A8496", "#5E5672", tint * 0.7)} />
        {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={-3000 + i * 180} y={236} width={90} height={8} rx={4} fill={P.porcelain} opacity={0.6} />)}
        {/* sidewalk trees + lamps (behind walkers) */}
        {[-760, -40, 820, 1500].map((x, i) => <Tree key={i} x={x} y={-24} s={1.25} t={t} seed={i} tint={tint} />)}
        {[-1100, -380, 380, 1150, 1900].map((x, i) => <Lamp key={i} x={x} y={-22} s={1.1} on={tint} />)}
        {/* walkers by depth */}
        {walkers.map(([sp, x0, vx, y], i) => {
          const x = x0 + vx * t;
          const ph2 = ((Math.abs(vx) * t + i * 97) / STRIDE) * Math.PI * 2;
          return <Person key={i} spec={sp} pose={walk(ph2, 1, { mouth: 0.3, eyes: 1 })} x={x} y={y} s={0.95} face={vx > 0 ? 1 : -1} tint={tint} holdN={i === 0 ? <rect x={-7} y={-2} width={14} height={22} rx={3} fill={P.charcoal} /> : null} />;
        })}
        {/* grocery shopper with bag */}
        <Person spec={CROWD[5]} pose={walk(((150 * t) / (STRIDE * 0.9)) * 6.283, 0.9)} x={-560 - 150 * t} y={10} s={0.95} face={-1} tint={tint}
          holdN={<g><path d="M -14 0 L 14 0 L 18 40 L -18 40 Z" fill="#E4D3B8" /><circle cx={-6} cy={-4} r={9} fill={P.sage} /><circle cx={6} cy={-6} r={8} fill={P.warmDeep} /></g>} />
        {/* parent + child to school, holding hands */}
        <Person spec={CROWD[6]} pose={walk(((300 - parentX) / STRIDE) * 6.283, 0.95, { armF: [28, 20] })} x={parentX} y={24} s={0.95} face={-1} tint={tint} />
        <Person spec={CROWD[7]} pose={walk(((300 - parentX) / (STRIDE * 0.62)) * 6.283, 1, { armF: [70, 0], mouth: 0.9 })} x={parentX - 70} y={44} s={0.95} face={-1} tint={tint} />
        {/* Alex */}
        <Person spec={ALEX} pose={alexPose} x={ax} y={30} s={1} face={1} tint={tint}
          holdN={t > 1.6 && t < 2.35 ? <rect x={-8} y={-4} width={16} height={26} rx={3} fill={P.charcoal} /> : t >= 2.62 ? <g><rect x={-9} y={-8} width={18} height={24} rx={3} fill={P.porcelain} /><rect x={-10} y={-11} width={20} height={6} rx={2} fill={P.charcoal} /><rect x={-9} y={0} width={18} height={6} fill={P.lav} /></g> : null} />
        {/* traffic */}
        <Car x={carA} y={196} c="#9DB4C8" spin={carA * 0.8} s={1.05} />
        <Bicycle x={bikeX} y={150} s={0.9} spin={bikeX * 1.4} c={P.lavDeep} />
        <Person spec={CROWD[4]} pose={{ lean: 24, head: -14, legN: [48 + 22 * Math.sin(bikeX * 0.02), -52 - 26 * Math.cos(bikeX * 0.02)], legF: [48 - 22 * Math.sin(bikeX * 0.02), -52 + 26 * Math.cos(bikeX * 0.02)], armN: [62, 12], armF: [58, 16] }} x={bikeX - 26} y={150 - 104 * 0.9 + 165 * 0.9} s={0.9} float shadow={0} tint={tint} />
        <Car x={carB} y={300} c="#E9C9A3" face={-1} spin={-carB * 0.8} s={1.1} />
        <Bus x={busX} y={330} tint={tint} />
      </Layer>
      {/* foreground: near sidewalk furniture, passes faster */}
      <Layer cam={cam} r={R} d={1.4}>
        <rect x={-4000} y={392} width={9000} height={900} fill={mixHex("#E3DEEA", "#A99EB9", tint * 0.6)} />
        <rect x={-4000} y={392} width={9000} height={16} fill={mixHex("#D2CBDC", "#958AA8", tint * 0.6)} />
        {[-900, 300, 1400].map((x, i) => (
          <g key={i} transform={`translate(${x},560)`}>
            <rect x={-70} y={-60} width={140} height={60} rx={8} fill={P.stoneDark} />
            <circle cx={-30} cy={-72} r={34} fill={P.sageDeep} /><circle cx={20} cy={-86} r={40} fill={P.sage} /><circle cx={50} cy={-64} r={26} fill={P.sageDeep} />
          </g>
        ))}
        {[-300, 900].map((x, i) => (
          <g key={i} transform={`translate(${x},620)`}>
            <rect x={-90} y={-70} width={180} height={14} rx={5} fill={P.wood} />
            <rect x={-90} y={-110} width={180} height={12} rx={5} fill={P.wood} />
            <path d="M -76 0 L -76 -70 M 76 0 L 76 -70" stroke={P.charcoal} strokeWidth={8} />
          </g>
        ))}
      </Layer>
      {/* soft vignette at the zoom into the window */}
      <rect x={-5000} y={-5000} width={10000} height={10000} fill={P.charcoal} opacity={0.0} />
    </g>
  );
};
