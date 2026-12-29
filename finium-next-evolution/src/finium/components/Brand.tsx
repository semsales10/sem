import React from "react";
import { colors, fonts } from "../theme";

/**
 * Finium mark: three stacked bars of decreasing length — one income,
 * divided with intent. Drawn in vector so it stays crisp at any size.
 */
export const FinMark: React.FC<{
  size: number;
  background?: string;
  color?: string;
  style?: React.CSSProperties;
}> = ({ size, background = colors.blue, color = colors.white, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      background,
      flexShrink: 0,
      ...style,
    }}
  >
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect x="24" y="27" width="52" height="11" rx="5.5" fill={color} />
      <rect x="24" y="44.5" width="38" height="11" rx="5.5" fill={color} opacity={0.86} />
      <rect x="24" y="62" width="24" height="11" rx="5.5" fill={color} opacity={0.72} />
    </svg>
  </div>
);

/** Typographic wordmark. `reveal` is 0→1 per letter (array) for staggered entrances. */
export const Wordmark: React.FC<{
  size: number;
  color?: string;
  markBackground?: string;
  markColor?: string;
  letterProgress?: number[];
  markProgress?: number;
}> = ({
  size,
  color = colors.white,
  markBackground = colors.white,
  markColor = colors.blue,
  letterProgress,
  markProgress = 1,
}) => {
  const letters = "finium".split("");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.2 }}>
      <FinMark
        size={size * 0.74}
        background={markBackground}
        color={markColor}
        style={{
          transform: `scale(${0.6 + 0.4 * markProgress}) rotate(${(1 - markProgress) * -12}deg)`,
          opacity: Math.min(1, markProgress * 1.4),
        }}
      />
      <div
        style={{
          fontFamily: fonts.display,
          fontWeight: 600,
          fontSize: size,
          letterSpacing: "-0.055em",
          lineHeight: 1,
          color,
          display: "flex",
          paddingBottom: size * 0.08,
        }}
      >
        {letters.map((l, i) => {
          const p = letterProgress ? letterProgress[i] : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                overflow: "hidden",
                paddingBottom: "0.12em",
                marginBottom: "-0.12em",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  transform: `translateY(${(1 - p) * 105}%)`,
                }}
              >
                {l}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
