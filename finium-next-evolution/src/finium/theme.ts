import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fonts ship with the project (public/fonts) so renders never depend on the network.
// Both are variable fonts (SIL Open Font License), so one file covers every weight.
loadFont({ family: "Finium Display", url: staticFile("fonts/InterTight-latin-var.woff2"), weight: "500 700" });
loadFont({ family: "Finium UI", url: staticFile("fonts/Inter-latin-var.woff2"), weight: "400 700" });

export const fonts = {
  display: '"Finium Display", "Inter Tight", system-ui, sans-serif',
  ui: '"Finium UI", Inter, system-ui, sans-serif',
};

/** Finium brand palette, plus a few functional shades derived from it. */
export const colors = {
  blue: "#5278F5",
  lavender: "#C5B5F4",
  sea: "#9BD8CC",
  porcelain: "#F8F7F4",
  midnight: "#171922",
  white: "#FFFFFF",
  // Derived, for legible text and accents on white surfaces
  seaDeep: "#2A8F7C",
  lavenderDeep: "#7E68E0",
  muted: "#6E717D",
  faint: "#A9ABB4",
  hairline: "rgba(23, 25, 34, 0.08)",
  track: "rgba(23, 25, 34, 0.07)",
};

export const shadows = {
  card: "0 50px 90px -40px rgba(23,25,34,0.42), 0 18px 36px -18px rgba(23,25,34,0.20), 0 0 0 1px rgba(23,25,34,0.035)",
  row: "0 26px 50px -28px rgba(23,25,34,0.38), 0 8px 18px -10px rgba(23,25,34,0.14), 0 0 0 1px rgba(23,25,34,0.035)",
};

export const numeric: React.CSSProperties = {
  fontVariantNumeric: "tabular-nums",
  fontFeatureSettings: '"tnum" 1, "ss01" 1',
};
