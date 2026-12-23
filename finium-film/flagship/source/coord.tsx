import React from "react";
import { Glow, Glyph, Layer, Status, camPath, useFmt, type Cam, type GlyphKind } from "./kit";
import { EyebrowText, Landscape } from "./system";
import { F, P } from "./theme";
import { life, out, win } from "./timeline";

/** Scene 7 — intelligence with control (45–51.4). Responsibilities coordinated, each with a clear status. */
type Card = { g: GlyphKind; title: string; detail: string; status: "planned" | "reviewed" | "approval"; at: number; viz: "rows" | "subs" | "bar" | "chart" | "item" };
const CARDS: Card[] = [
  { g: "clock", title: "Upcoming bills", detail: "Rent, utilities and phone scheduled", status: "planned", at: 46.1, viz: "rows" },
  { g: "repeat", title: "Subscription review", detail: "2 unused subscriptions flagged for you", status: "reviewed", at: 46.7, viz: "subs" },
  { g: "sprout", title: "Savings allocation", detail: "Goals funded by your priorities", status: "planned", at: 47.3, viz: "bar" },
  { g: "doc", title: "Financial planning", detail: "Next three months mapped", status: "reviewed", at: 47.9, viz: "chart" },
  { g: "laptop", title: "Purchase preparation", detail: "New laptop · waiting for your decision", status: "approval", at: 48.5, viz: "item" },
];

const Viz: React.FC<{ c: Card; x: number; y: number; w: number; k: number }> = ({ c, x, y, w, k }) => {
  switch (c.viz) {
    case "rows":
      return (
        <g transform={`translate(${x},${y})`}>
          {["Rent · 1st", "Utilities · 14th", "Phone · 22nd"].map((s, i) => (
            <g key={i} transform={`translate(${i * (w / 3)},0)`} opacity={win(k, i * 0.2, i * 0.2 + 0.3)}>
              <rect x={0} y={-14} width={w / 3 - 10} height={28} rx={14} fill={P.porcelain} />
              <text x={14} y={5} fontFamily={F.ui} fontSize={13} fontWeight={600} fill={P.charcoal}>{s}</text>
            </g>
          ))}
        </g>
      );
    case "subs":
      return (
        <g transform={`translate(${x},${y})`}>
          {["Music", "Cloud", "Gym", "Streaming"].map((s, i) => (
            <g key={i} transform={`translate(${i * (w / 4)},0)`}>
              <rect x={0} y={-14} width={w / 4 - 10} height={28} rx={14} fill={i % 2 ? "#FBE9DD" : P.porcelain} stroke={i % 2 ? P.warmDeep : "none"} strokeWidth={1.5} opacity={i % 2 ? 0.4 + 0.6 * k : 1} />
              <text x={12} y={5} fontFamily={F.ui} fontSize={13} fontWeight={600} fill={P.charcoal}>{s}</text>
            </g>
          ))}
        </g>
      );
    case "bar":
      return (
        <g transform={`translate(${x},${y})`}>
          <rect x={0} y={-8} width={w} height={16} rx={8} fill={P.lavSoft} />
          <rect x={0} y={-8} width={w * (0.2 + 0.45 * out(k))} height={16} rx={8} fill={P.lav} />
          {[0.35, 0.65, 0.9].map((m, i) => <circle key={i} cx={w * m} cy={0} r={5} fill={P.white} stroke={P.lav} strokeWidth={2} />)}
        </g>
      );
    case "chart":
      return (
        <g transform={`translate(${x},${y})`}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * (w / 3)},0)`}>
              <rect x={0} y={-16} width={w / 3 - 12} height={32} rx={10} fill={P.porcelain} />
              <rect x={10} y={-4} width={(w / 3 - 32) * Math.min(1, k * 1.4 - i * 0.2)} height={8} rx={4} fill={P.lavLight} />
            </g>
          ))}
        </g>
      );
    default:
      return (
        <g transform={`translate(${x},${y})`}>
          <rect x={0} y={-18} width={w} height={36} rx={18} fill={P.porcelain} />
          <Glyph k="laptop" x={22} y={0} s={0.85} c={P.charcoal} />
          <text x={44} y={5} fontFamily={F.ui} fontSize={14} fontWeight={600} fill={P.charcoal}>Price watch ready · nothing bought</text>
        </g>
      );
  }
};

export const CoordScene: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const cw = v ? 860 : 520, ch = v ? 176 : 168;
  const pos = (i: number): [number, number] =>
    v ? [0, -650 + i * 236] : ([[-600, -230], [600, -230], [-600, 110], [600, 110], [0, 330]] as [number, number][])[i];
  const nucleus: [number, number] = v ? [0, -900] : [0, -110];
  const R: Cam = { x: 0, y: v ? -180 : 20, z: 1 };
  const cam = camPath([{ t: 45, c: { ...R, z: 1.08 } }, { t: 51.4, c: { ...R, z: 0.97 } }], t);
  const bgCam: Cam = { x: 60 + (t - 45) * 30, y: 0, z: 0.55 };
  return (
    <g>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill={P.porcelain} />
      <Layer cam={bgCam} d={1}>
        <g opacity={0.18}><Landscape t={t} v={v} lightAll /></g>
      </Layer>
      <Layer cam={cam} r={R} d={1}>
        <Glow x={nucleus[0]} y={nucleus[1]} r={420} c="lavsoft" a={0.8} />
        {/* connections */}
        {CARDS.map((c, i) => {
          const [x, y] = pos(i);
          const a = win(t, 45.2 + i * 0.15, 45.7 + i * 0.15);
          const sx = v ? x - cw / 2 + 40 : x + (x < 0 ? cw / 2 : x > 0 ? -cw / 2 : 0), sy = v ? y : y - (x === 0 ? ch / 2 : 0);
          const d = v ? `M ${nucleus[0]} ${nucleus[1]} L ${nucleus[0]} ${nucleus[1] + 60} Q ${-cw / 2 + 40} ${nucleus[1] + 80} ${-cw / 2 + 40} ${y - ch / 2}` : `M ${nucleus[0]} ${nucleus[1]} Q ${(nucleus[0] + sx) / 2} ${nucleus[1]} ${sx} ${sy}`;
          return (
            <g key={i} opacity={a}>
              <path d={d} stroke={P.lavLight} strokeWidth={3} fill="none" />
              <path d={d} stroke={P.lav} strokeWidth={3} fill="none" strokeDasharray="4 18" strokeDashoffset={-t * 50} strokeLinecap="round" />
            </g>
          );
        })}
        {/* nucleus: Finium mark */}
        <g transform={`translate(${nucleus[0]},${nucleus[1]}) scale(${1 + 0.03 * Math.sin(t * 3)})`}>
          <circle r={86} fill={P.white} />
          <circle r={86} fill="none" stroke={P.lavLight} strokeWidth={3} />
          <circle r={104 + 8 * Math.sin(t * 2)} fill="none" stroke={P.lav} strokeWidth={2} opacity={0.35} />
          <rect x={-46} y={-46} width={92} height={92} rx={28} fill={P.lav} />
          <rect x={-24} y={-22} width={48} height={10} rx={5} fill={P.white} />
          <rect x={-24} y={-5} width={35} height={10} rx={5} fill={P.white} opacity={0.86} />
          <rect x={-24} y={12} width={22} height={10} rx={5} fill={P.white} opacity={0.72} />
        </g>
        {/* cards */}
        {CARDS.map((c, i) => {
          const [x, y] = pos(i);
          const a = out((t - 45.2 - i * 0.15) / 0.6);
          const k = win(t, c.at - 0.5, c.at + 0.6);
          const final = t > c.at;
          return (
            <g key={i} transform={`translate(${x - cw / 2},${y - ch / 2 + (1 - a) * 40 + Math.sin(t * 1.2 + i) * 3})`} opacity={a}>
              <rect x={5} y={10} width={cw} height={ch} rx={26} fill={P.charcoal} opacity={0.08} />
              <rect x={0} y={0} width={cw} height={ch} rx={26} fill={P.white} stroke={c.status === "approval" && final ? P.charcoal : "none"} strokeWidth={2} />
              <circle cx={44} cy={46} r={24} fill={c.status === "approval" ? P.charcoal : P.lavSoft} />
              <Glyph k={c.g} x={44} y={46} s={1.05} c={c.status === "approval" ? P.white : P.lavDeep} />
              <text x={82} y={42} fontFamily={F.ui} fontSize={20} fontWeight={700} fill={P.charcoal}>{c.title}</text>
              <text x={82} y={66} fontFamily={F.ui} fontSize={14.5} fontWeight={500} fill={P.slate}>{c.detail}</text>
              <Status x={cw - (final ? (c.status === "approval" ? 196 : c.status === "reviewed" ? 136 : 124) : 140) - 20} y={42 - 30} kind={final ? c.status : "pending"} s={1} />
              <Viz c={c} x={26} y={ch - 40} w={cw - 52} k={k} />
            </g>
          );
        })}
      </Layer>
      <g opacity={life(t, 45.3, 51.4, 0.5, 0.4)}>
        <EyebrowText t={t} text="COORDINATED · WITHIN YOUR BOUNDARIES" y={v ? 1740 : undefined} />
        <FootNote v={v} />
      </g>
    </g>
  );
};
const FootNote: React.FC<{ v: boolean }> = ({ v }) => {
  const { W, H } = useFmt();
  return (
    <text x={W / 2} y={v ? H - 110 : H - 44} textAnchor="middle" fontFamily={F.ui} fontSize={v ? 22 : 17} fontWeight={550} fill={P.slate}>
      Illustrative product concept · purchases and transfers wait for your approval
    </text>
  );
};
