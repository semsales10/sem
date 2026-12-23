import React from "react";
import { useFmt } from "./kit";
import { F, P } from "./theme";
import { ease, out, win } from "./timeline";

/** Scene 9 — porcelain end card (57–60). Mark assembles from three lavender bars. HTML overlay for crisp type. */
export const Brand: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const a = win(t, 57.2, 57.6);
  if (a <= 0) return null;
  const bar = (i: number) => out((t - 57.35 - i * 0.12) / 0.55);
  const word = ease((t - 57.7) / 0.6);
  const tag = win(t, 58.25, 58.75);
  const cta = win(t, 58.7, 59.2);
  const S = v ? 1.25 : 1;
  const ring = (t - 57.3) / 1.2;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: a, background: P.porcelain }}>
      <div style={{ position: "absolute", left: "50%", top: v ? "40%" : "36%", width: 900 * S, height: 900 * S, transform: "translate(-50%,-50%)", background: `radial-gradient(circle, ${P.lavSoft} 0%, rgba(233,227,246,0) 62%)`, opacity: 0.9 }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${v ? -60 : -20}px)` }}>
        <svg width={150 * S} height={150 * S} viewBox="-75 -75 150 150" style={{ overflow: "visible" }}>
          {ring > 0 && ring < 1 ? <circle r={60 + 60 * ring} fill="none" stroke={P.lav} strokeWidth={3 * (1 - ring)} opacity={1 - ring} /> : null}
          <rect x={-56} y={-56} width={112} height={112} rx={34} fill={P.lav} transform={`scale(${0.6 + 0.4 * out((t - 57.25) / 0.5)})`} opacity={win(t, 57.25, 57.45)} />
          {[58, 42, 26].map((w, i) => (
            <rect key={i} x={-29} y={-27 + i * 21} width={w * bar(i)} height={12} rx={6} fill={P.white} opacity={1 - i * 0.14} />
          ))}
        </svg>
        <div style={{ marginTop: 34 * S, fontFamily: F.display, fontWeight: 650, fontSize: 96 * S, color: P.charcoal, letterSpacing: `${0.32 - 0.14 * word}em`, opacity: word, transform: `translateY(${(1 - word) * 16}px)`, paddingLeft: `${0.32 - 0.14 * word}em` }}>
          FINIUM
        </div>
        <div style={{ marginTop: 20 * S, fontFamily: F.ui, fontWeight: 500, fontSize: 32 * S, color: P.charcoal, opacity: tag, textAlign: "center", lineHeight: 1.35, padding: "0 60px" }}>
          You earn. You spend. {v ? <br /> : null}
          <span style={{ color: P.lavDeep, fontWeight: 650 }}>We handle the rest.</span>
        </div>
        <div style={{ marginTop: 46 * S, opacity: cta, transform: `translateY(${(1 - cta) * 10}px)`, display: "flex", alignItems: "center", gap: 14, padding: `${16 * S}px ${34 * S}px`, borderRadius: 999, background: P.charcoal, color: P.white, fontFamily: F.ui, fontWeight: 650, fontSize: 24 * S }}>
          Join the waitlist <span style={{ opacity: 0.6 }}>—</span> <span style={{ color: P.lavLight }}>finium.si</span>
        </div>
      </div>
      <div style={{ position: "absolute", bottom: v ? 120 : 52, fontFamily: F.ui, fontWeight: 550, fontSize: v ? 22 : 17, letterSpacing: "0.12em", color: P.slate, opacity: cta }}>
        PRODUCT CONCEPT — IN DEVELOPMENT
      </div>
    </div>
  );
};
