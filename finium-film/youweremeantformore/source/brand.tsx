import React from "react";
import { useFmt } from "../flagship/kit";
import { F, P } from "../flagship/theme";
import { ease, out, win } from "../flagship/timeline";

/** Scene 7 (41–45). Porcelain, slow wordmark reveal. */
export const Brand: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const a = win(t, 41.0, 41.5);
  if (a <= 0) return null;
  const line = win(t, 41.4, 42.2);
  const bar = (i: number) => out((t - 42.2 - i * 0.16) / 0.7);
  const word = ease((t - 42.5) / 0.9);
  const tag = win(t, 43.2, 43.8);
  const cta = win(t, 43.7, 44.2);
  const S = v ? 1.2 : 1;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: a, background: P.porcelain }}>
      <div style={{ position: "absolute", left: "50%", top: "45%", width: 1000 * S, height: 1000 * S, transform: "translate(-50%,-50%)", background: `radial-gradient(circle, ${P.lavSoft} 0%, rgba(233,227,246,0) 62%)`, opacity: 0.4 + 0.5 * word }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${v ? -50 : -10}px)` }}>
        <div style={{ fontFamily: F.serif, fontStyle: "italic", fontSize: 50 * S, color: P.charcoal, opacity: line, transform: `translateY(${(1 - line) * 12}px)`, marginBottom: 60 * S, letterSpacing: "0.01em" }}>
          You were meant for more.
        </div>
        <svg width={120 * S} height={120 * S} viewBox="-60 -60 120 120">
          <rect x={-50} y={-50} width={100} height={100} rx={30} fill={P.lav} opacity={win(t, 42.0, 42.4)} transform={`scale(${0.7 + 0.3 * out((t - 42.0) / 0.6)})`} />
          {[52, 38, 24].map((w, i) => <rect key={i} x={-26} y={-24 + i * 19} width={w * bar(i)} height={11} rx={5.5} fill={P.white} opacity={1 - i * 0.14} />)}
        </svg>
        <div style={{ marginTop: 28 * S, fontFamily: F.display, fontWeight: 650, fontSize: 88 * S, color: P.charcoal, letterSpacing: `${0.34 - 0.14 * word}em`, paddingLeft: `${0.34 - 0.14 * word}em`, opacity: word }}>FINIUM</div>
        <div style={{ marginTop: 18 * S, fontFamily: F.ui, fontWeight: 500, fontSize: 29 * S, color: P.charcoal, opacity: tag, textAlign: "center", lineHeight: 1.35 }}>
          You earn. You spend. {v ? <br /> : null}<span style={{ color: P.lavDeep, fontWeight: 650 }}>We handle the rest.</span>
        </div>
        <div style={{ marginTop: 34 * S, fontFamily: F.ui, fontWeight: 650, fontSize: 26 * S, color: P.lavDeep, opacity: cta, letterSpacing: "0.04em" }}>finium.si</div>
      </div>
      <div style={{ position: "absolute", bottom: v ? 120 : 52, fontFamily: F.ui, fontWeight: 550, fontSize: v ? 22 : 17, letterSpacing: "0.12em", color: P.slate, opacity: cta }}>PRODUCT CONCEPT — IN DEVELOPMENT</div>
    </div>
  );
};
