/** 2D layers over the 3D: captions (sentence case), disclosures, episode title, DFAEndCard. */
import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { CAPTIONS, span, win } from "./timeline";
import { PAL } from "./identity";

loadFont({ family: "DFA Display", url: staticFile("fonts/InterTight-latin-var.woff2"), weight: "500 700" });
loadFont({ family: "DFA UI", url: staticFile("fonts/Inter-latin-var.woff2"), weight: "400 700" });
loadFont({ family: "DFA Serif", url: staticFile("fonts/InstrumentSerif-Regular-latin.woff2"), weight: "400" });

const UI = '"DFA UI", Inter, sans-serif';
const DISPLAY = '"DFA Display", Inter, sans-serif';
const SERIF = '"DFA Serif", "Bitstream Charter", serif';
const CHARTER = '"Bitstream Charter", "DejaVu Serif", serif';

const useV = () => {
  const { width, height } = useVideoConfig();
  return { v: height > width, W: width, H: height };
};

/** Sentence-case captions, bottom-safe area; burned in only for the captioned version. */
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useV();
  const c = CAPTIONS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const o = Math.min(win(t, c.a, c.a + 0.12), 1 - win(t, c.b - 0.12, c.b));
  const narrator = c.who === "narrator";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: v ? 330 : 86, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: v ? 900 : 1400,
          textAlign: "center",
          fontFamily: UI,
          fontWeight: 600,
          fontSize: v ? 46 : 40,
          lineHeight: 1.28,
          color: "#FFFFFF",
          background: "rgba(20,24,28,0.62)",
          padding: v ? "14px 26px" : "10px 22px",
          borderRadius: 14,
          opacity: o,
          fontStyle: narrator ? "italic" : "normal",
        }}
      >
        {c.text}
      </div>
    </AbsoluteFill>
  );
};

/** Opening disclosure (shot 01). */
export const Disclosure: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useV();
  const o = span(t, 0.35, 2.85, 0.4, 0.4);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: v ? 150 : 46 }}>
      <div style={{ fontFamily: UI, fontWeight: 600, fontSize: v ? 28 : 24, letterSpacing: 1, color: PAL.porcelain, background: "rgba(32,39,46,0.72)", padding: "8px 18px", borderRadius: 999, opacity: o }}>
        Fictional satire by Finium.
      </div>
    </AbsoluteFill>
  );
};

/** Episode title over the exterior (shot 04). */
export const EpisodeTitle: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useV();
  const o = span(t, 8.55, 11.8, 0.6, 0.45);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: v ? "flex-end" : "flex-end", alignItems: "center", paddingBottom: v ? 360 : 90 }}>
      <div style={{ textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 14}px)`, color: PAL.porcelain, textShadow: "0 2px 18px rgba(0,0,0,0.45)" }}>
        <div style={{ fontFamily: UI, fontWeight: 700, fontSize: v ? 24 : 21, letterSpacing: 6, opacity: 0.9 }}>FINIUM ORIGINALS</div>
        <div style={{ fontFamily: CHARTER, fontWeight: 700, fontSize: v ? 58 : 56, letterSpacing: 3, lineHeight: 1.1, marginTop: 10 }}>
          {v ? (
            <>
              The Department of
              <br />
              Financial Administration
            </>
          ) : (
            "The Department of Financial Administration"
          )}
        </div>
        <div style={{ fontFamily: UI, fontWeight: 500, fontSize: v ? 30 : 28, marginTop: 14, opacity: 0.92 }}>Episode 01 · The Job You Never Applied For</div>
      </div>
    </AbsoluteFill>
  );
};

/** DFAEndCard: porcelain, the one strong use of lavender. */
export const DFAEndCard: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const { v } = useV();
  if (t < a) return null;
  const bg = win(t, a, a + 0.5);
  const l1 = win(t, a + 0.35, a + 0.95);
  const l2 = win(t, a + 1.3, a + 1.9);
  const l3 = win(t, a + 2.1, a + 2.6);
  return (
    <AbsoluteFill style={{ background: `rgba(248,247,251,${bg})`, justifyContent: "center", alignItems: "center" }}>
      <div style={{ textAlign: "center", width: v ? 900 : 1300 }}>
        <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 16}px)` }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: v ? 132 : 120, letterSpacing: -3, color: PAL.charcoal }}>
            Finium<span style={{ color: PAL.lav }}>.</span>
          </div>
          <div style={{ margin: "14px auto 0", width: 140, height: 5, borderRadius: 3, background: PAL.lav }} />
        </div>
        <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 14}px)`, marginTop: v ? 56 : 44, fontFamily: SERIF, fontSize: v ? 62 : 58, lineHeight: 1.2, color: PAL.charcoal }}>
          Let your money work for you.
          <br />
          <span style={{ fontStyle: "normal", color: PAL.blueGray }}>Not the other way around.</span>
        </div>
        <div style={{ opacity: l3, marginTop: v ? 70 : 50 }}>
          <div style={{ display: "inline-block", fontFamily: UI, fontWeight: 700, fontSize: v ? 36 : 32, color: "#FFFFFF", background: PAL.lav, padding: v ? "18px 38px" : "14px 32px", borderRadius: 999 }}>Join the waitlist at finium.si</div>
          <div style={{ fontFamily: UI, fontWeight: 500, fontSize: v ? 25 : 22, color: "#6A6F78", marginTop: 26 }}>Finium is currently in development.</div>
          <div style={{ fontFamily: UI, fontWeight: 500, fontSize: v ? 20 : 18, color: "#8A8F98", marginTop: 10 }}>The Department of Financial Administration is fictional. Amounts are illustrative.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
export { Img };
