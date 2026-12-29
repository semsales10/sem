import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fonts ship with the project (public/fonts, SIL Open Font License) so renders never depend on the network.
loadFont({ family: "Finium Display", url: staticFile("fonts/InterTight-latin-var.woff2"), weight: "400 700" });
loadFont({ family: "Finium UI", url: staticFile("fonts/Inter-latin-var.woff2"), weight: "400 700" });
loadFont({ family: "Finium Serif", url: staticFile("fonts/InstrumentSerif-Regular-latin.woff2"), weight: "400" });
loadFont({ family: "Finium Serif", url: staticFile("fonts/InstrumentSerif-Italic-latin.woff2"), weight: "400", style: "italic" });

export const font = {
  serif: '"Finium Serif", "Instrument Serif", Georgia, serif',
  display: '"Finium Display", "Inter Tight", system-ui, sans-serif',
  ui: '"Finium UI", Inter, system-ui, sans-serif',
};

/** The brief's palette: Finium core + cinematic supporting colours. */
export const C = {
  porcelain: "#F8F7FB",
  lavenderSoft: "#E9E3F6",
  lavender: "#9179CB",
  charcoal: "#292436",
  slate: "#817B8C",
  midnight: "#10131D",
  navy: "#171B2C",
  ivory: "#E8E2D2",
  photoBlue: "#344B68",
  // functional, derived
  blue: "#5B7FE6",
  blueSoft: "#B9C8F4",
  white: "#FFFFFF",
  ok: "#4E9C86",
  hold: "#C98A4A",
  hairline: "rgba(41,36,54,0.10)",
  nightLine: "rgba(233,227,246,0.16)",
};

export const numeric: React.CSSProperties = { fontVariantNumeric: "tabular-nums", fontFeatureSettings: '"tnum" 1' };

export const shadow = {
  porcelain: "0 40px 80px -36px rgba(16,19,29,0.45), 0 14px 30px -16px rgba(16,19,29,0.22), 0 0 0 1px rgba(41,36,54,0.05)",
  night: "0 40px 90px -30px rgba(0,0,0,0.7), 0 0 0 1px rgba(233,227,246,0.10)",
};
