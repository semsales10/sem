import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Finium film design tokens. Every scene reads color, type, radius, spacing
 * and elevation from here so the 90-second film stays one visual system.
 */

loadFont({ family: "Finium Display", url: staticFile("fonts/InterTight-latin-var.woff2"), weight: "500 700" });
loadFont({ family: "Finium UI", url: staticFile("fonts/Inter-latin-var.woff2"), weight: "400 700" });

export const font = {
  display: '"Finium Display", "Inter Tight", system-ui, sans-serif',
  ui: '"Finium UI", Inter, system-ui, sans-serif',
};

export const C = {
  // Brand
  lavender: "#B8A7F5",
  blue: "#4268FF",
  porcelain: "#F7F8FC",
  midnight: "#101321",
  sea: "#8ACCC0",
  // Functional shades derived from the brand palette
  lavenderDeep: "#7A64E6",
  lavenderMist: "#ECE8FD",
  blueMist: "#E7ECFF",
  seaDeep: "#2F8F7E", // legible "success" green on white
  seaMist: "#E3F4F0",
  white: "#FFFFFF",
  ink: "#101321",
  muted: "#666B80",
  faint: "#A3A7B8",
  hairline: "rgba(16,19,33,0.08)",
  track: "rgba(16,19,33,0.07)",
  // Used sparingly, only where meaning requires it (price increase, denial)
  caution: "#D98A3D",
  alert: "#E0566A",
};

export const radius = { sm: 14, md: 22, lg: 30, xl: 40, pill: 999 };

export const shadow = {
  float: "0 40px 80px -36px rgba(16,19,33,0.30), 0 14px 30px -16px rgba(16,19,33,0.16), 0 0 0 1px rgba(16,19,33,0.04)",
  soft: "0 22px 44px -26px rgba(16,19,33,0.28), 0 6px 14px -8px rgba(16,19,33,0.10), 0 0 0 1px rgba(16,19,33,0.035)",
  low: "0 8px 18px -12px rgba(16,19,33,0.25), 0 0 0 1px rgba(16,19,33,0.04)",
  night: "0 40px 80px -30px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)",
};

/** Translucent "glass" surface without backdrop blur (cheap and render-stable). */
export const glass: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(255,255,255,0.86), rgba(255,255,255,0.58))",
  border: "1px solid rgba(255,255,255,0.9)",
  boxShadow: shadow.soft,
};

export const glassNight: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))",
  border: "1px solid rgba(255,255,255,0.14)",
  boxShadow: shadow.night,
};

export const tnum: React.CSSProperties = {
  fontVariantNumeric: "tabular-nums",
  fontFeatureSettings: '"tnum" 1',
};

/** Type ramp in canvas units (a canvas is ~1000 units wide). */
export const type = {
  hero: 64,
  title: 34,
  body: 26,
  label: 21,
  micro: 17,
};

export const FPS = 30;
export const BPM = 120; // score tempo: one beat = 15 frames at 30fps
