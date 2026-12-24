import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Defs, useFmt } from "../flagship/kit";
import { F, P } from "../flagship/theme";
import { win } from "../flagship/timeline";
import { YoungScene } from "./young";
import { RoutineScene } from "./routine";
import { APPROVE, HomeScene } from "./home";
import { OpenScene } from "./open";
import { Brand } from "./brand";

const FPS = 30;
const Question: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const a = win(t, 24.5, 25.6) * (1 - win(t, 26.7, 27.3));
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: v ? "70%" : "11%", textAlign: "center", opacity: a }}>
      <div style={{ fontFamily: F.display, fontWeight: 500, fontSize: v ? 44 : 38, letterSpacing: `${0.3 - 0.06 * a}em`, paddingLeft: "0.3em", color: P.white, textShadow: "0 2px 30px rgba(41,36,54,0.55)" }}>
        {v ? <>YOU WERE MEANT<br />FOR MORE.</> : "YOU WERE MEANT FOR MORE."}
      </div>
    </div>
  );
};
const Approval: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const a = win(t, 30.5, 31.0) * (1 - win(t, 33.2, 33.7));
  if (a <= 0) return null;
  const done = win(t, APPROVE + 0.05, APPROVE + 0.3);
  const press = win(t, APPROVE - 0.1, APPROVE) * (1 - done);
  const s = v ? 1.25 : 1;
  return (
    <div style={{ position: "absolute", left: "50%", top: v ? "66%" : "70%", transform: `translate(-50%,${(1 - a) * 20}px) scale(${s})`, transformOrigin: "50% 0", opacity: a, width: 520, background: P.white, borderRadius: 26, boxShadow: "0 18px 50px rgba(41,36,54,0.18)", padding: "22px 26px", fontFamily: F.ui, color: P.charcoal }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 700, fontSize: 21 }}>Proposed adjustment</div>
        <div style={{ fontSize: 13, fontWeight: 700, padding: "5px 12px", borderRadius: 999, background: done > 0.5 ? P.lavSoft : P.charcoal, color: done > 0.5 ? P.lavDeep : P.white }}>{done > 0.5 ? "Approved by you" : "Waiting for your approval"}</div>
      </div>
      <div style={{ marginTop: 12, fontSize: 16.5, color: P.slate, lineHeight: 1.45 }}>Move $120 from Spending to <b style={{ color: P.charcoal }}>Summer trip</b>. Bills stay scheduled.</div>
      <div style={{ marginTop: 16, height: 50, borderRadius: 25, background: done > 0.5 ? P.lavSoft : P.lav, color: done > 0.5 ? P.lavDeep : P.white, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18, transform: `scale(${1 - 0.04 * press})` }}>{done > 0.5 ? "✓  Plan updated" : "Review & approve"}</div>
    </div>
  );
};

export const MeantFilm: React.FC<{ at?: number; audio?: boolean }> = ({ at, audio = true }) => {
  const frame = useCurrentFrame();
  const t = at ?? frame / FPS;
  const { W, H } = useFmt();
  return (
    <AbsoluteFill style={{ background: P.porcelain }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {t < 7.25 ? <YoungScene t={t} /> : null}
        {t >= 6.95 && t < 14.15 ? <g opacity={win(t, 6.95, 7.2)}><RoutineScene t={t} /></g> : null}
        {t >= 33.3 && t < 41.6 ? <OpenScene t={t} /> : null}
        {t >= 13.85 && t < 34.7 ? <g opacity={win(t, 13.85, 14.1)}><HomeScene t={t} /></g> : null}
        {t > 40.9 ? <rect width={W} height={H} fill={P.porcelain} opacity={win(t, 40.9, 41.4)} /> : null}
      </svg>
      <Question t={t} />
      <Approval t={t} />
      <Brand t={t} />
      {audio && at === undefined ? <Audio src={staticFile("audio/meant/mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
