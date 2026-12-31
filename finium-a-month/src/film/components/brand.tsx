import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, font } from "../tokens";
import { clamp01, ease, p, sp } from "../motion";
import type { Tone } from "../manifest";
import { useStage } from "../stage";

/** Finium mark: one income, divided with intent — three bars of decreasing length. */
export const FinMark: React.FC<{ size: number; bg?: string; fg?: string; style?: React.CSSProperties }> = ({
  size,
  bg = C.blue,
  fg = C.white,
  style,
}) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.3, background: bg, flexShrink: 0, ...style }}>
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect x="24" y="27" width="52" height="11" rx="5.5" fill={fg} />
      <rect x="24" y="44.5" width="38" height="11" rx="5.5" fill={fg} opacity={0.86} />
      <rect x="24" y="62" width="24" height="11" rx="5.5" fill={fg} opacity={0.72} />
    </svg>
  </div>
);

export const Wordmark: React.FC<{
  size: number;
  color?: string;
  markBg?: string;
  markFg?: string;
  letters?: number[];
  mark?: number;
  suffix?: string;
  suffixT?: number;
}> = ({ size, color = C.white, markBg = C.white, markFg = C.blue, letters, mark = 1, suffix, suffixT = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.2 }}>
    <FinMark
      size={size * 0.74}
      bg={markBg}
      fg={markFg}
      style={{ transform: `scale(${0.6 + 0.4 * mark}) rotate(${(1 - mark) * -12}deg)`, opacity: clamp01(mark * 1.4) }}
    />
    <div
      style={{
        fontFamily: font.display,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: "-0.055em",
        lineHeight: 1,
        color,
        display: "flex",
        alignItems: "baseline",
        paddingBottom: size * 0.08,
      }}
    >
      {"finium".split("").map((l, i) => (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em" }}>
          <span style={{ display: "inline-block", transform: `translateY(${(1 - (letters ? letters[i] : 1)) * 105}%)` }}>{l}</span>
        </span>
      ))}
      {suffix ? (
        <span
          style={{
            marginLeft: size * 0.22,
            fontWeight: 500,
            letterSpacing: "-0.03em",
            opacity: suffixT,
            transform: `translateX(${(1 - suffixT) * -size * 0.2}px)`,
            display: "inline-block",
          }}
        >
          {suffix}
        </span>
      ) : null}
    </div>
  </div>
);

// ---------------- Backgrounds ----------------

const TONES: Record<Tone, { base: string; glowA: string; glowB: string }> = {
  porcelain: { base: C.porcelain, glowA: "rgba(184,167,245,0.30)", glowB: "rgba(66,104,255,0.08)" },
  lavender: { base: C.lavender, glowA: "rgba(255,255,255,0.40)", glowB: "rgba(66,104,255,0.16)" },
  lavenderSoft: { base: "#E7E1FC", glowA: "rgba(255,255,255,0.65)", glowB: "rgba(184,167,245,0.45)" },
  blue: { base: C.blue, glowA: "rgba(184,167,245,0.40)", glowB: "rgba(16,19,33,0.22)" },
  midnight: { base: C.midnight, glowA: "rgba(66,104,255,0.22)", glowB: "rgba(184,167,245,0.08)" },
  midnightBlue: { base: "#121937", glowA: "rgba(66,104,255,0.34)", glowB: "rgba(184,167,245,0.14)" },
};

export const isDark = (t: Tone) => t === "midnight" || t === "midnightBlue" || t === "blue";
export const inkFor = (t: Tone) => (isDark(t) ? C.white : C.ink);
export const subFor = (t: Tone) => (isDark(t) ? "rgba(255,255,255,0.66)" : C.muted);

const ToneLayer: React.FC<{ tone: Tone; opacity: number; drift: number }> = ({ tone, opacity, drift }) => {
  const t = TONES[tone];
  return (
    <AbsoluteFill style={{ opacity, background: t.base }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at ${72 + drift * 6}% ${18 + drift * 4}%, ${t.glowA}, transparent 70%),
                       radial-gradient(55% 50% at ${18 - drift * 5}% ${88 - drift * 3}%, ${t.glowB}, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Brand backdrop. Blends from one tone to the next by `t` (0..1). */
export const BrandBackground: React.FC<{ from: Tone; to?: Tone; t?: number }> = ({ from, to, t = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = Math.sin((frame / Math.max(1, durationInFrames)) * Math.PI * 2) * 0.5 + 0.5;
  return (
    <AbsoluteFill>
      <ToneLayer tone={from} opacity={1} drift={drift} />
      {to && t > 0 ? <ToneLayer tone={to} opacity={clamp01(t)} drift={drift} /> : null}
    </AbsoluteFill>
  );
};

/** Persistent, legible product-status disclosure. */
export const Disclosure: React.FC<{ dark: boolean; text?: string; opacity?: number }> = ({
  dark,
  text = "Finium Personal is in development. Illustrative product concepts.",
  opacity = 1,
}) => {
  const S = useStage();
  const color = dark ? "rgba(255,255,255,0.62)" : "rgba(16,19,33,0.5)";
  const left = S.label.align === "right" ? undefined : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: S.label.align === "center" ? 0 : left,
        right: S.label.align === "right" ? S.W - S.label.x : S.label.align === "center" ? 0 : undefined,
        top: S.label.y - S.label.size,
        textAlign: S.label.align,
        fontFamily: font.ui,
        fontSize: S.label.size,
        fontWeight: 500,
        letterSpacing: "0.01em",
        color,
        opacity,
      }}
    >
      {text}
    </div>
  );
};

// ---------------- Typography ----------------

/**
 * Masked headline: words rise into place on `inAt`, continue up and out on `outAt`.
 * Wraps naturally within `width`.
 */
export const Headline: React.FC<{
  text: string;
  inAt: number;
  outAt?: number;
  size: number;
  width: number;
  color: string;
  align?: "left" | "center";
  weight?: number;
  accent?: string[];
  accentColor?: string;
  stagger?: number;
}> = ({ text, inAt, outAt, size, width, color, align = "left", weight = 600, accent = [], accentColor = C.blue, stagger = 2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.replace(/\|/g, " | ").split(" ").filter(Boolean);
  return (
    <div
      style={{
        width,
        fontFamily: font.display,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: "-0.04em",
        lineHeight: 1.05,
        color,
        textAlign: align,
      }}
    >
      {words.map((w, i) => {
        if (w === "|") return <br key={i} />;
        const pin = sp(frame, fps, inAt + i * stagger, 22, 200);
        const pout = outAt === undefined ? 0 : p(frame, outAt + i * 1, 9, ease.in);
        const isAccent = accent.includes(w.replace(/[.,]/g, ""));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: "hidden",
              verticalAlign: "top",
              paddingBottom: "0.14em",
              marginBottom: "-0.14em",
              marginRight: i < words.length - 1 ? "0.24em" : 0,
            }}
          >
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - pin) * 108 - pout * 108}%)`,
                color: isAccent ? accentColor : undefined,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Small capability label above a headline. */
export const Eyebrow: React.FC<{ text: string; t: number; color: string; size: number }> = ({ text, t, color, size }) => (
  <div
    style={{
      fontFamily: font.ui,
      fontSize: size,
      fontWeight: 600,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      color,
      opacity: t,
      transform: `translateY(${(1 - t) * 10}px)`,
      marginBottom: size * 1.1,
      display: "flex",
      alignItems: "center",
      gap: size * 0.7,
    }}
  >
    <span style={{ width: size * 1.6, height: 2, background: color, opacity: 0.6 }} />
    {text}
  </div>
);

/** Finium core: the mark inside slowly turning orbit rings. */
export const Nucleus: React.FC<{ size: number; t: number; frame: number; dark?: boolean; pulse?: number }> = ({
  size,
  t,
  frame,
  dark = false,
  pulse = 0,
}) => {
  const ringColor = dark ? "rgba(255,255,255,0.22)" : "rgba(66,104,255,0.22)";
  return (
    <div style={{ position: "relative", width: size, height: size, transform: `scale(${0.4 + 0.6 * t})`, opacity: clamp01(t * 1.5) }}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: "absolute", inset: 0 }}>
        <circle cx="100" cy="100" r={58 + pulse * 30} fill="none" stroke={C.blue} strokeWidth={2} opacity={(1 - pulse) * 0.5 * (pulse > 0 ? 1 : 0)} />
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke={ringColor}
          strokeWidth="1.5"
          strokeDasharray="2 7"
          transform={`rotate(${frame * 0.4} 100 100)`}
        />
        <circle
          cx="100"
          cy="100"
          r="74"
          fill="none"
          stroke={ringColor}
          strokeWidth="2"
          strokeDasharray="60 400"
          strokeLinecap="round"
          transform={`rotate(${-frame * 1.1} 100 100)`}
        />
        <circle cx="100" cy="100" r="56" fill={dark ? "rgba(66,104,255,0.18)" : "rgba(255,255,255,0.7)"} />
      </svg>
      <FinMark
        size={size * 0.36}
        style={{
          position: "absolute",
          left: size * 0.32,
          top: size * 0.32,
          boxShadow: "0 18px 40px -14px rgba(66,104,255,0.7)",
        }}
      />
    </div>
  );
};
