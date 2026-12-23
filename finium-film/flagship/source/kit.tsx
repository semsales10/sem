import React from "react";
import { useVideoConfig } from "remotion";
import { F, P, shade } from "./theme";
import { clamp01, hash, out } from "./timeline";

export const useFmt = () => {
  const { width: W, height: H } = useVideoConfig();
  return { W, H, v: H > W };
};

/** Camera: world point (x,y) at screen anchor (ax,ay) in [0..1], zoom z. */
export type Cam = { x: number; y: number; z: number; ax?: number; ay?: number };
/**
 * Parallax layer. All layers are drawn in one world space and line up exactly at the reference camera `r`;
 * as the camera moves or zooms away from it, a layer of depth d moves/zooms by the fraction d (d<1 far, d>1 foreground).
 */
export const Layer: React.FC<{ cam: Cam; r?: Cam; d?: number; children: React.ReactNode; opacity?: number }> = ({ cam, r, d = 1, children, opacity }) => {
  const { W, H } = useFmt();
  const R = r ?? cam;
  const ax = (cam.ax ?? 0.5) * W, ay = (cam.ay ?? 0.5) * H;
  const z = R.z * Math.pow(cam.z / R.z, d);
  const cx = cam.x * d + R.x * (1 - d), cy = cam.y * d + R.y * (1 - d);
  return (
    <g transform={`translate(${ax.toFixed(2)},${ay.toFixed(2)}) scale(${z.toFixed(5)}) translate(${(-cx).toFixed(2)},${(-cy).toFixed(2)})`} opacity={opacity}>
      {children}
    </g>
  );
};
/** Shared gradients: glows and glass. Put once inside each <svg>. */
export const Defs: React.FC = () => (
  <defs>
    {([["lav", P.lav], ["lavsoft", P.lavLight], ["warm", P.warm], ["white", "#FFFFFF"], ["peach", "#F6C9A8"]] as const).map(([id, c]) => (
      <radialGradient key={id} id={`gl-${id}`}>
        <stop offset="0" stopColor={c} stopOpacity={0.9} />
        <stop offset="0.35" stopColor={c} stopOpacity={0.45} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </radialGradient>
    ))}
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#DCD5EE" />
      <stop offset="0.55" stopColor="#C6BCDF" />
      <stop offset="1" stopColor="#B4A9D2" />
    </linearGradient>
    <linearGradient id="glassWarm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FCE3B8" />
      <stop offset="1" stopColor="#F3C892" />
    </linearGradient>
    <linearGradient id="shadeDown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={P.charcoal} stopOpacity={0} />
      <stop offset="1" stopColor={P.charcoal} stopOpacity={0.35} />
    </linearGradient>
  </defs>
);
export const camLerp = (a: Cam, b: Cam, k: number): Cam => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
  z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k),
  ax: (a.ax ?? 0.5) + ((b.ax ?? 0.5) - (a.ax ?? 0.5)) * k,
  ay: (a.ay ?? 0.5) + ((b.ay ?? 0.5) - (a.ay ?? 0.5)) * k,
});
/** Piecewise camera path through keys {t, cam}, eased between keys (ease-in-out, continuous motion). */
export const camPath = (keys: { t: number; c: Cam }[], t: number): Cam => {
  if (t <= keys[0].t) return keys[0].c;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) {
      const u = (t - a.t) / (b.t - a.t);
      const e = u * u * (3 - 2 * u) * 0.65 + u * 0.35;
      return camLerp(a.c, b.c, e);
    }
  }
  return keys[keys.length - 1].c;
};

// ---------------------------------------------------------------- glyphs (drawn, not stock icons)
export type GlyphKind = "cup" | "bag" | "home" | "bolt" | "card" | "doc" | "shield" | "flag" | "sprout" | "car" | "repeat" | "bank" | "phone" | "check" | "clock" | "laptop" | "plane" | "lock";
export const Glyph: React.FC<{ k: GlyphKind; s?: number; c?: string; x?: number; y?: number; w?: number }> = ({ k, s = 1, c = P.lav, x = 0, y = 0, w = 2.2 }) => {
  const st = { stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g = (() => {
    switch (k) {
      case "cup": return <><path d="M -6 -5 L 6 -5 L 5 7 Q 4 9 2 9 L -2 9 Q -4 9 -5 7 Z" {...st} /><path d="M 6 -2 Q 10 -1 9 3 Q 8 5 5.5 4.5" {...st} /></>;
      case "bag": return <><path d="M -8 -3 L 8 -3 L 7 9 L -7 9 Z" {...st} /><path d="M -4 -3 Q -4 -9 0 -9 Q 4 -9 4 -3" {...st} /></>;
      case "home": return <><path d="M -9 0 L 0 -8 L 9 0" {...st} /><path d="M -6 -2 L -6 8 L 6 8 L 6 -2" {...st} /><path d="M -1.5 8 L -1.5 3 L 1.5 3 L 1.5 8" {...st} /></>;
      case "bolt": return <path d="M 2 -9 L -5 1 L 0 1 L -2 9 L 5 -1 L 0 -1 Z" {...st} />;
      case "card": return <><rect x={-9} y={-6} width={18} height={12} rx={2.5} {...st} /><path d="M -9 -1.5 L 9 -1.5" {...st} /></>;
      case "doc": return <><path d="M -6 -9 L 3 -9 L 7 -5 L 7 9 L -6 9 Z" {...st} /><path d="M -3 -2 L 4 -2 M -3 2 L 4 2 M -3 6 L 1 6" {...st} /></>;
      case "shield": return <path d="M 0 -9 L 8 -6 L 8 0 Q 8 7 0 10 Q -8 7 -8 0 L -8 -6 Z" {...st} />;
      case "flag": return <><path d="M -6 10 L -6 -9" {...st} /><path d="M -6 -9 L 8 -6 L -6 -1" {...st} /></>;
      case "sprout": return <><path d="M 0 10 L 0 -1" {...st} /><path d="M 0 2 Q -8 2 -8 -6 Q 0 -6 0 2 M 0 -1 Q 1 -9 9 -9 Q 9 -1 0 -1" {...st} /></>;
      case "car": return <><path d="M -10 4 L -10 -1 L -6 -2 L -3 -7 L 5 -7 L 8 -2 L 10 -1 L 10 4 Z" {...st} /><circle cx={-5} cy={5} r={2.5} {...st} /><circle cx={5} cy={5} r={2.5} {...st} /></>;
      case "repeat": return <><path d="M -7 -2 Q -7 -7 -2 -7 L 7 -7 M 4 -10 L 7 -7 L 4 -4" {...st} /><path d="M 7 2 Q 7 7 2 7 L -7 7 M -4 4 L -7 7 L -4 10" {...st} /></>;
      case "bank": return <><path d="M -9 -3 L 0 -9 L 9 -3 Z" {...st} /><path d="M -6 -1 L -6 6 M -2 -1 L -2 6 M 2 -1 L 2 6 M 6 -1 L 6 6 M -9 8 L 9 8" {...st} /></>;
      case "phone": return <><rect x={-5.5} y={-9} width={11} height={18} rx={2.5} {...st} /><path d="M -1.5 6 L 1.5 6" {...st} /></>;
      case "check": return <path d="M -6 0 L -2 4.5 L 6.5 -4.5" {...st} />;
      case "clock": return <><circle r={8.5} {...st} /><path d="M 0 -5 L 0 0 L 4 2.5" {...st} /></>;
      case "laptop": return <><rect x={-7} y={-7} width={14} height={10} rx={1.5} {...st} /><path d="M -10 6 L 10 6" {...st} /></>;
      case "plane": return <path d="M -9 1 L 9 -3 Q 11 -3 10 -1 L -2 4 L -6 9 L -6 3 Z" {...st} />;
      case "lock": return <><rect x={-6.5} y={-2} width={13} height={10} rx={2} {...st} /><path d="M -3.5 -2 L -3.5 -5 Q -3.5 -9 0 -9 Q 3.5 -9 3.5 -5 L 3.5 -2" {...st} /></>;
    }
  })();
  return <g transform={`translate(${x},${y}) scale(${s})`}>{g}</g>;
};

/** Small floating pill (financial activity in the world). */
export const Chip: React.FC<{ x: number; y: number; k: GlyphKind; label: string; a: number; s?: number; dark?: boolean; tone?: string }> = ({ x, y, k, label, a, s = 1, dark, tone = P.lav }) => {
  if (a <= 0.001) return null;
  const w = 46 + label.length * 9.6;
  return (
    <g transform={`translate(${x},${y - (1 - out(a)) * 14}) scale(${s * (0.85 + 0.15 * out(a))})`} opacity={clamp01(a)}>
      <rect x={-w / 2 + 3} y={-16} width={w} height={36} rx={18} fill={P.charcoal} opacity={0.1} />
      <rect x={-w / 2} y={-20} width={w} height={36} rx={18} fill={dark ? P.charcoal : P.white} stroke={dark ? "none" : shade(tone, 1.5)} strokeWidth={1.5} />
      <circle cx={-w / 2 + 19} cy={-2} r={12} fill={dark ? P.lav : P.lavSoft} />
      <Glyph k={k} x={-w / 2 + 19} y={-2} s={0.75} c={dark ? P.white : tone} w={2.4} />
      <text x={-w / 2 + 38} y={3.5} fontFamily={F.ui} fontSize={15} fontWeight={600} fill={dark ? P.white : P.charcoal}>{label}</text>
    </g>
  );
};

/** Status indicator: Reviewed / Planned / Approval required. */
export const Status: React.FC<{ x: number; y: number; kind: "reviewed" | "planned" | "approval" | "pending"; a?: number; s?: number }> = ({ x, y, kind, a = 1, s = 1 }) => {
  const spec = {
    reviewed: { label: "Reviewed", bg: P.lavSoft, fg: P.lavDeep, g: "check" as GlyphKind },
    planned: { label: "Planned", bg: P.white, fg: P.lav, g: "clock" as GlyphKind },
    approval: { label: "Approval required", bg: P.charcoal, fg: P.white, g: "lock" as GlyphKind },
    pending: { label: "Reviewing…", bg: P.porcelain, fg: P.slate, g: "clock" as GlyphKind },
  }[kind];
  const w = 40 + spec.label.length * 8.4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={a}>
      <rect x={0} y={-15} width={w} height={30} rx={15} fill={spec.bg} stroke={kind === "planned" ? P.lavLight : "none"} strokeWidth={1.5} />
      <Glyph k={spec.g} x={17} y={0} s={0.62} c={spec.fg} w={2.6} />
      <text x={31} y={5} fontFamily={F.ui} fontSize={13.5} fontWeight={650} fill={spec.fg}>{spec.label}</text>
    </g>
  );
};

// ---------------------------------------------------------------- props
export const Tree: React.FC<{ x: number; y: number; s?: number; t: number; seed?: number; c?: string; tint?: number }> = ({ x, y, s = 1, t, seed = 0, c = P.sage, tint = 0 }) => {
  const sw = Math.sin(t * 1.3 + seed * 2) * 2.2;
  const col = shade(c, 1 - tint * 0.3), dk = shade(c, 0.82 - tint * 0.25), lt = shade(c, 1.12);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={46} ry={8} fill={P.charcoal} opacity={0.12} />
      <path d="M -6 0 L -4 -110 L 4 -110 L 6 0 Z" fill={shade(P.woodDark, 1 - tint * 0.3)} />
      <path d="M 0 -80 L 22 -112" stroke={shade(P.woodDark, 1 - tint * 0.3)} strokeWidth={5} />
      <g transform={`rotate(${sw} 0 -60)`}>
        <path d="M -62 -120 L -40 -186 L 0 -214 L 44 -190 L 66 -128 L 40 -92 L -36 -90 Z" fill={dk} />
        <path d="M -48 -132 L -28 -190 L 8 -206 L 40 -180 L 50 -134 L 24 -104 L -30 -104 Z" fill={col} />
        <path d="M -20 -176 L 8 -206 L 36 -184 L 6 -160 Z" fill={lt} opacity={0.7} />
      </g>
    </g>
  );
};
export const Lamp: React.FC<{ x: number; y: number; s?: number; on?: number }> = ({ x, y, s = 1, on = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {on > 0 ? <ellipse cx={30} cy={-300} rx={80} ry={60} fill={P.warm} opacity={0.25 * on} /> : null}
    <rect x={-5} y={-310} width={10} height={310} rx={3} fill={P.charcoal} opacity={0.85} />
    <path d="M 0 -306 Q 0 -330 30 -330 L 52 -330" stroke={P.charcoal} strokeWidth={8} fill="none" opacity={0.85} />
    <rect x={36} y={-334} width={34} height={12} rx={5} fill={P.charcoal} />
    <rect x={40} y={-323} width={26} height={5} rx={2} fill={on > 0 ? P.warm : P.lavSoft} />
    <rect x={-12} y={-6} width={24} height={8} rx={3} fill={P.charcoal} />
  </g>
);
export const Car: React.FC<{ x: number; y: number; s?: number; c: string; face?: 1 | -1; t?: number; spin?: number; hood?: number }> = ({ x, y, s = 1, c, face = 1, spin = 0, hood = 0 }) => {
  const dk = shade(c, 0.8), lt = shade(c, 1.15);
  const wheel = (cx: number) => (
    <g transform={`translate(${cx},-24)`}>
      <circle r={25} fill={P.charcoal} />
      <circle r={12} fill={P.stone} />
      <g transform={`rotate(${spin})`}><path d="M -11 0 L 11 0 M 0 -11 L 0 11" stroke={P.slate} strokeWidth={3} /></g>
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s * face},${s})`}>
      <ellipse cx={0} cy={2} rx={150} ry={12} fill={P.charcoal} opacity={0.16} />
      <path d="M -150 -30 L -150 -70 Q -148 -84 -130 -86 L -80 -92 L -46 -136 Q -40 -142 -30 -142 L 54 -142 Q 66 -142 74 -134 L 108 -96 L 138 -90 Q 152 -86 152 -72 L 152 -30 Z" fill={c} />
      <path d="M -150 -58 L 152 -58 L 152 -30 L -150 -30 Z" fill={dk} />
      <path d="M -38 -130 L 6 -130 L 6 -94 L -68 -94 Z" fill={P.lavSoft} opacity={0.9} />
      <path d="M 14 -130 L 58 -130 Q 64 -130 68 -126 L 96 -94 L 14 -94 Z" fill={P.lavSoft} opacity={0.9} />
      <rect x={-148} y={-80} width={16} height={9} rx={3} fill={P.warmDeep} opacity={0.8} />
      <rect x={136} y={-82} width={14} height={9} rx={3} fill={P.porcelain} />
      <path d="M -150 -62 L 152 -62" stroke={lt} strokeWidth={3} />
      {hood > 0 ? <path d={`M 104 -96 L 152 -88 L ${150 - 40 * hood} ${-96 - 60 * hood} Z`} fill={lt} /> : null}
      {wheel(-92)}
      {wheel(98)}
    </g>
  );
};
export const Bicycle: React.FC<{ x: number; y: number; s?: number; spin: number; c: string }> = ({ x, y, s = 1, spin, c }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-62, 62].map((cx, i) => (
      <g key={i} transform={`translate(${cx},-38)`}>
        <circle r={36} fill="none" stroke={P.charcoal} strokeWidth={5} />
        <g transform={`rotate(${spin})`}>{[0, 45, 90, 135].map((a) => <path key={a} d="M -34 0 L 34 0" stroke={P.slate} strokeWidth={1.2} transform={`rotate(${a})`} />)}</g>
      </g>
    ))}
    <path d="M -62 -38 L -10 -38 L 30 -96 L -24 -96 Z M -10 -38 L -30 -108 M 30 -96 L 62 -38 M 30 -96 L 26 -118 L 44 -122" stroke={c} strokeWidth={6} fill="none" strokeLinejoin="round" />
    <rect x={-44} y={-114} width={30} height={8} rx={4} fill={P.charcoal} />
  </g>
);
/** Soft glow (radial gradient). c = lav | lavsoft | warm | white | peach */
export const Glow: React.FC<{ x: number; y: number; r: number; c?: "lav" | "lavsoft" | "warm" | "white" | "peach"; a: number; ry?: number }> = ({ x, y, r, c = "lav", a, ry }) =>
  a <= 0.002 ? null : <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#gl-${c})`} opacity={Math.min(1, a)} />;
export const rnd = (i: number, a: number, b: number) => a + (b - a) * hash(i);
