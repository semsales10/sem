import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, font, numeric, shadow } from "./theme";
import { PHOTOS, PhotoSlot } from "./photos";

// ------------------------------------------------------------------ motion helpers
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  soft: Easing.bezier(0.33, 0, 0.2, 1),
};
/** 0→1 between frames a and a+d */
export const p = (f: number, a: number, d: number, e: (t: number) => number = ease.out) =>
  interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
/** fade in at a, fade out ending at b */
export const life = (f: number, a: number, b: number, inD = 12, outD = 10) =>
  Math.min(p(f, a, inD, ease.soft), 1 - p(f, b - outD, outD, ease.soft));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ------------------------------------------------------------------ layout
export type Layout = { W: number; H: number; v: boolean; u: number };
export const useLayout = (): Layout => {
  const { width: W, height: H } = useVideoConfig();
  return { W, H, v: H > W, u: Math.min(W, H) / 1080 };
};
/** pick a value per orientation */
export const vh = <T,>(L: Layout, vertical: T, horizontal: T) => (L.v ? vertical : horizontal);

// ------------------------------------------------------------------ photography
export type Grade = "historical" | "modern" | "future" | "human" | "neutral";
const GRADE: Record<Grade, { filter: string; wash: string; washBlend: React.CSSProperties["mixBlendMode"]; washOp: number }> = {
  historical: { filter: "grayscale(1) sepia(0.42) contrast(1.08) brightness(0.8)", wash: "#E8E2D2", washBlend: "multiply", washOp: 0.35 },
  modern: { filter: "grayscale(0.3) saturate(0.75) contrast(1.06) brightness(0.88)", wash: "#344B68", washBlend: "soft-light", washOp: 0.55 },
  future: { filter: "saturate(0.92) contrast(1.02)", wash: "#E9E3F6", washBlend: "soft-light", washOp: 0.35 },
  human: { filter: "saturate(1.06) contrast(1.04) brightness(1.02)", wash: "#F0C99A", washBlend: "soft-light", washOp: 0.3 },
  neutral: { filter: "none", wash: "#000", washBlend: "normal", washOp: 0 },
};

export type Frame = { focus: [number, number]; zoom: number };
/** Cover-fit an image into the frame with a focal point; returns scale + offset, and maps image UV → screen px. */
export const fit = (L: Layout, slot: PhotoSlot, fr: Frame) => {
  const ph = PHOTOS[slot];
  const s = Math.max(L.W / ph.w, L.H / ph.h) * fr.zoom;
  const dw = ph.w * s, dh = ph.h * s;
  let ox = L.W / 2 - fr.focus[0] * dw, oy = L.H / 2 - fr.focus[1] * dh;
  ox = Math.min(0, Math.max(L.W - dw, ox)); oy = Math.min(0, Math.max(L.H - dh, oy));
  return { s, ox, oy, dw, dh, map: (u: number, v: number) => ({ x: ox + u * dw, y: oy + v * dh }) };
};
export const lerpFrame = (a: Frame, b: Frame, t: number): Frame => ({
  focus: [mix(a.focus[0], b.focus[0], t), mix(a.focus[1], b.focus[1], t)], zoom: mix(a.zoom, b.zoom, t),
});

/** EditorialPhotoLayer: graded, grained, vignetted photograph with a controlled (never distorting) camera move. */
export const Photo: React.FC<{
  slot: PhotoSlot; fr: Frame; grade: Grade; opacity?: number; blur?: number; vignette?: number; grain?: number;
  paper?: boolean; style?: React.CSSProperties; mask?: string;
}> = ({ slot, fr, grade, opacity = 1, blur = 0, vignette = 0.55, grain = 0.06, paper, style, mask }) => {
  const L = useLayout(); const f = useCurrentFrame(); const g = GRADE[grade];
  const { ox, oy, dw, dh } = fit(L, slot, fr);
  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask, ...style }}>
      <Img src={staticFile(`evolution/photos/${PHOTOS[slot].file}`)}
        style={{ position: "absolute", left: ox, top: oy, width: dw, height: dh, filter: `${g.filter}${blur ? ` blur(${blur}px)` : ""}`, maxWidth: "none" }} />
      {g.washOp > 0 && <AbsoluteFill style={{ background: g.wash, mixBlendMode: g.washBlend, opacity: g.washOp }} />}
      {paper && <Paper />}
      {vignette > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(6,7,12,${vignette}) 100%)` }} />}
      {grain > 0 && <Grain seed={f % 6} opacity={grain} />}
    </AbsoluteFill>
  );
};

/** Photographic depth: a sharp plane (mask) over a softly defocused copy — a focus pull without warping the photo. */
export const DepthPhoto: React.FC<{
  slot: PhotoSlot; fr: Frame; grade: Grade; focusCenter: [number, number]; focusRadius: number; defocus: number; paper?: boolean; opacity?: number;
}> = ({ slot, fr, grade, focusCenter, focusRadius, defocus, paper, opacity = 1 }) => {
  const L = useLayout();
  const m = `radial-gradient(ellipse ${focusRadius * 100}% ${focusRadius * 72}% at ${focusCenter[0] * 100}% ${focusCenter[1] * 100}%, black 55%, transparent 100%)`;
  return (
    <AbsoluteFill style={{ opacity }}>
      <Photo slot={slot} fr={fr} grade={grade} blur={defocus * L.u} paper={paper} grain={0} vignette={0} />
      <Photo slot={slot} fr={fr} grade={grade} paper={paper} mask={m} vignette={0.6} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ seed: number; opacity: number }> = ({ seed, opacity }) => (
  <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter={`url(#g${seed})`} />
    </svg>
  </AbsoluteFill>
);
export const Paper: React.FC = () => (
  <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.32 }}>
    <svg width="100%" height="100%">
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="4" seed={9} /><feColorMatrix type="matrix" values="0 0 0 0 0.91  0 0 0 0 0.86  0 0 0 0 0.75  0 0 0 -0.9 1.1" /></filter>
      <rect width="100%" height="100%" filter="url(#paper)" />
    </svg>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ typography
/** Documentary title: serif, words rise and resolve from soft focus. */
export const Title: React.FC<{
  text: string; at: number; out?: number; size: number; color?: string; x?: number; y?: number; align?: "left" | "center";
  italic?: boolean; width?: number; stagger?: number; serif?: boolean; weight?: number; tracking?: string; shadowOn?: boolean;
}> = ({ text, at, out, size, color = C.porcelain, x, y, align = "center", italic, width, stagger = 3, serif = true, weight = 400, tracking, shadowOn = true }) => {
  const f = useCurrentFrame(); const L = useLayout();
  const words = text.split(" ");
  const o = out === undefined ? 1 : 1 - p(f, out - 12, 12, ease.soft);
  const W = width ?? L.W * 0.86;
  return (
    <div style={{
      position: "absolute", left: x ?? (align === "center" ? (L.W - W) / 2 : 0), top: y ?? L.H / 2 - size * 0.6, width: W, textAlign: align,
      fontFamily: serif ? font.serif : font.display, fontStyle: italic ? "italic" : "normal", fontWeight: weight, fontSize: size, lineHeight: 1.05,
      letterSpacing: tracking ?? (serif ? "-0.01em" : "-0.03em"), color, opacity: o,
      textShadow: shadowOn ? "0 2px 30px rgba(0,0,0,0.35)" : undefined,
    }}>
      {words.map((w, i) => {
        const t = p(f, at + i * stagger, 22);
        return (
          <span key={i} style={{ display: "inline-block", opacity: t, transform: `translateY(${(1 - t) * size * 0.28}px)`, filter: `blur(${(1 - t) * 8}px)`, marginRight: "0.24em" }}>{w}</span>
        );
      })}
    </div>
  );
};
export const Label: React.FC<{ text: string; size: number; color?: string; style?: React.CSSProperties; t?: number }> = ({ text, size, color = C.slate, style, t = 1 }) => (
  <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: size, letterSpacing: "0.14em", textTransform: "uppercase", color, opacity: t, ...style }}>{text}</div>
);
export const Disclosure: React.FC<{ text: string; t: number; dark?: boolean; y?: number }> = ({ text, t, dark = true, y }) => {
  const L = useLayout();
  return (
    <div style={{ position: "absolute", left: 0, width: L.W, top: y ?? L.H - vh(L, 150, 64) * L.u, textAlign: "center", fontFamily: font.ui, fontSize: 19 * L.u, letterSpacing: "0.02em", color: dark ? "rgba(233,227,246,0.62)" : "rgba(41,36,54,0.6)", opacity: t }}>{text}</div>
  );
};

// ------------------------------------------------------------------ numbers
export const Amount: React.FC<{ cents: number; size: number; color?: string; weight?: number; style?: React.CSSProperties }> = ({ cents, size, color = C.charcoal, weight = 600, style }) => {
  const neg = cents < 0; const a = Math.abs(Math.round(cents)); const d = Math.floor(a / 100); const r = a % 100;
  return (
    <span style={{ fontFamily: font.display, fontWeight: weight, fontSize: size, color, letterSpacing: "-0.03em", ...numeric, ...style }}>
      {neg ? "−" : ""}${d.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}<span style={{ opacity: 0.5, fontSize: size * 0.62 }}>.{r.toString().padStart(2, "0")}</span>
    </span>
  );
};

// ------------------------------------------------------------------ surfaces
export const Porcelain: React.FC<{ x: number; y: number; w: number; h?: number; r?: number; t?: number; children?: React.ReactNode; dark?: boolean; style?: React.CSSProperties; pad?: number }> = ({ x, y, w, h, r = 26, t = 1, children, dark, style, pad = 26 }) => {
  const L = useLayout();
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r * L.u, padding: pad * L.u, boxSizing: "border-box",
      background: dark ? "linear-gradient(160deg, rgba(41,36,54,0.92), rgba(23,27,44,0.9))" : "linear-gradient(165deg, #FFFFFF 0%, #F8F7FB 60%, #F1EDF9 100%)",
      boxShadow: dark ? shadow.night : shadow.porcelain, border: dark ? "1px solid rgba(233,227,246,0.12)" : "1px solid rgba(255,255,255,0.9)",
      opacity: t, transform: `translateY(${(1 - t) * 26 * L.u}px) scale(${0.97 + 0.03 * t})`, transformOrigin: "50% 60%", ...style,
    }}>{children}</div>
  );
};

/** TrackedFinancialAnnotation: anchored to a point in a photograph; a dot, a leader line and a porcelain tag. */
export const Annotation: React.FC<{ x: number; y: number; dx: number; dy: number; t: number; title: string; sub?: string; value?: number; accent?: string; w?: number; tag?: [number, number] }> = ({ x, y, dx, dy, t, title, sub, value, accent = C.lavender, w = 300, tag }) => {
  const L = useLayout(); const u = L.u;
  if (tag) { const right = tag[0] > x; dx = right ? tag[0] - x : tag[0] + w * u - x; dy = tag[1] + 34 * u - y; }
  { const lx = dx < 0 ? x + dx - w * u : x + dx; const cl = Math.min(Math.max(lx, 24 * u), L.W - w * u - 24 * u); dx += cl - lx; }
  const tl = clamp01(t * 2), tc = clamp01(t * 2 - 0.6);
  const ex = x + dx * tl, ey = y + dy * tl; const left = dx < 0;
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={L.W} height={L.H}>
        <circle cx={x} cy={y} r={7 * u * clamp01(t * 4)} fill="none" stroke={C.porcelain} strokeWidth={2 * u} />
        <circle cx={x} cy={y} r={3 * u * clamp01(t * 4)} fill={C.porcelain} />
        <line x1={x} y1={y} x2={ex} y2={ey} stroke="rgba(248,247,251,0.85)" strokeWidth={1.5 * u} />
      </svg>
      <div style={{ position: "absolute", left: left ? x + dx - w * u : x + dx, top: y + dy - 34 * u, width: w * u, opacity: tc, transform: `translateY(${(1 - tc) * 10 * u}px)` }}>
        <div style={{ background: "rgba(248,247,251,0.94)", borderRadius: 16 * u, padding: `${14 * u}px ${18 * u}px`, boxShadow: shadow.porcelain, borderLeft: `${4 * u}px solid ${accent}` }}>
          <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 22 * u, color: C.charcoal, letterSpacing: "-0.01em" }}>{title}</div>
          {(sub || value !== undefined) && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 4 * u }}>
              <span style={{ fontFamily: font.ui, fontSize: 17 * u, color: C.slate }}>{sub}</span>
              {value !== undefined && <Amount cents={value} size={21 * u} />}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

/** AnimatedMoneyRoute: a path that draws on, with a travelling pulse. */
export const Route: React.FC<{ d: string; t: number; color?: string; width?: number; pulse?: number; len?: number; dash?: boolean; opacity?: number }> = ({ d, t, color = C.lavender, width = 2, pulse, len = 2000, dash, opacity = 1 }) => {
  const L = useLayout();
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity }} width={L.W} height={L.H}>
      <path d={d} fill="none" stroke={color} strokeOpacity={0.9} strokeWidth={width * L.u} strokeLinecap="round"
        strokeDasharray={dash ? `${6 * L.u} ${8 * L.u}` : `${len} ${len}`} strokeDashoffset={dash ? 0 : len * (1 - clamp01(t))} style={dash ? { clipPath: undefined } : undefined} />
      {pulse !== undefined && pulse > 0 && pulse < 1 && (
        <path d={d} fill="none" stroke={C.porcelain} strokeWidth={width * 2.4 * L.u} strokeLinecap="round" strokeDasharray={`${len * 0.06} ${len}`} strokeDashoffset={len * 0.06 - len * pulse} style={{ filter: `drop-shadow(0 0 ${6 * L.u}px ${color})` }} />
      )}
    </svg>
  );
};
export const curveH = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const mx = (a.x + b.x) / 2; return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
};
export const curveV = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const my = (a.y + b.y) / 2; return `M ${a.x} ${a.y} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
};

/** CSS matrix3d mapping a w×h box onto four screen points (TL, TR, BR, BL): perspective-correct screen overlays. */
export const quad = (w: number, h: number, P: { x: number; y: number }[]) => {
  const [p0, p1, p2, p3] = P;
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + hh * p3.x, c = p0.x;
  const d = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + hh * p3.y, ff = p0.y;
  // unit square → quad, then scale box to unit square
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, ff, 0, 1];
  return `matrix3d(${m.join(",")})`;
};

export const Dot: React.FC<{ x: number; y: number; r: number; color: string; t?: number; ring?: boolean }> = ({ x, y, r, color, t = 1, ring }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: ring ? "transparent" : color, border: ring ? `${Math.max(1.5, r * 0.25)}px solid ${color}` : undefined, opacity: t, transform: `scale(${0.4 + 0.6 * t})` }} />
);

/** Full-frame atmospheric backgrounds */
/** Soft dark scrim behind a title zone (y = centre, 0..1) so white type always reads on bright photographs. */
export const Scrim: React.FC<{ y: number; t?: number; strength?: number }> = ({ y, t = 1, strength = 0.55 }) => (
  <AbsoluteFill style={{ opacity: t, background: `radial-gradient(ellipse 90% 22% at 50% ${y * 100}%, rgba(16,19,29,${strength}) 0%, rgba(16,19,29,0) 100%)` }} />
);
export const Night: React.FC<{ t?: number; glow?: [number, number] }> = ({ t = 1, glow = [0.5, 0.42] }) => (
  <AbsoluteFill style={{ opacity: t, background: `radial-gradient(ellipse 80% 60% at ${glow[0] * 100}% ${glow[1] * 100}%, #262A44 0%, ${C.navy} 45%, ${C.midnight} 100%)` }} />
);
export const PorcelainRoom: React.FC<{ t?: number }> = ({ t = 1 }) => (
  <AbsoluteFill style={{ opacity: t, background: `radial-gradient(ellipse 90% 70% at 50% 38%, #FFFFFF 0%, ${C.porcelain} 40%, ${C.lavenderSoft} 100%)` }} />
);
