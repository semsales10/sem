import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { font as filmFont } from "../film/tokens";

loadFont({ family: "Finium Serif", url: staticFile("fonts/InstrumentSerif-Regular-latin.woff2"), weight: "400", style: "normal" });
loadFont({ family: "Finium Serif", url: staticFile("fonts/InstrumentSerif-Italic-latin.woff2"), weight: "400", style: "italic" });

/** Finium flagship palette: brand colours first, environment supports used sparingly. */
export const P = {
  porcelain: "#F8F7FB",
  lavSoft: "#E9E3F6",
  lav: "#9179CB",
  lavDeep: "#6F58AE",
  lavLight: "#C9BCEB",
  charcoal: "#292436",
  slate: "#817B8C",
  white: "#FFFFFF",
  // environment supports
  sky: "#EFEAF7",
  dawn: "#F6E6DD",
  warm: "#F3C892",
  warmDeep: "#E39A5B",
  sage: "#A9C2A4",
  sageDeep: "#7E9C7A",
  stone: "#D9D3E0",
  stoneDark: "#B9B1C4",
  brick: "#C99A8A",
  wood: "#B88A66",
  woodDark: "#8E6649",
  asphalt: "#5E5869",
  night: "#2F2A40",
};
export const F = {
  display: filmFont.display,
  ui: filmFont.ui,
  serif: '"Finium Serif", "Instrument Serif", Georgia, serif',
};
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 1 ? c + (255 - c) * (k - 1) : c * k)));
  return `#${((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1)}`;
};
export const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
};
