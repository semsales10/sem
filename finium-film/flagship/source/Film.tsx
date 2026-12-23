import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { CityScene } from "./city";
import { HomeScene } from "./home";
import { ConnectScene } from "./system";
import { FundsScene, GarageScene } from "./funds";
import { CoordScene } from "./coord";
import { LifeScene } from "./life";
import { Brand } from "./brand";
import { Defs, useFmt } from "./kit";
import { F, P } from "./theme";
import { FPS, SC, win } from "./timeline";

/** match-cut scale: the room grows out of the window as the city camera pushes in */
const xfade = (t: number, W: number, H: number) => {
  const k = 1 + 0.35 * (1 - win(t, 6.45, 7.4));
  return `translate(${W / 2},${H / 2}) scale(${k}) translate(${-W / 2},${-H / 2})`;
};

/** Scene 3 typography (screen space). */
const Title: React.FC<{ t: number }> = ({ t }) => {
  const { v } = useFmt();
  const a = win(t, 18.1, 18.9) * (1 - win(t, 20.9, 21.4));
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: v ? 250 : 74, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>
      <div style={{ fontFamily: F.display, fontWeight: 650, fontSize: v ? 50 : 46, letterSpacing: `${0.16 + 0.06 * (1 - a)}em`, color: P.charcoal, lineHeight: 1.25 }}>
        {v ? <>A NEW WAY TO LIVE<br />FINANCIALLY.</> : "A NEW WAY TO LIVE FINANCIALLY."}
      </div>
      <div style={{ margin: "18px auto 0", width: 120 * a, height: 3, borderRadius: 2, background: P.lav }} />
    </div>
  );
};

const inWin = (t: number, w: readonly [number, number]) => t >= w[0] && t < w[1];

export const FlagshipFilm: React.FC<{ at?: number; audio?: boolean }> = ({ at, audio = true }) => {
  const frame = useCurrentFrame();
  const t = at ?? frame / FPS;
  const { W, H } = useFmt();
  return (
    <AbsoluteFill style={{ background: P.porcelain }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {inWin(t, SC.city) ? <CityScene t={t} /> : null}
        {inWin(t, [SC.home[0], SC.shift[1]]) ? (
          <g opacity={win(t, 6.5, 6.85)} transform={xfade(t, W, H)}>
            <HomeScene t={t} />
          </g>
        ) : null}
        {inWin(t, SC.connect) ? <g opacity={win(t, 21.0, 21.45)}><ConnectScene t={t} /></g> : null}
        {/* funds: the connected landscape folds down into the vessels */}
        {t >= 29.0 && t < 37.3 ? <g opacity={win(t, 29.0, 29.5)}><FundsScene t={t} /></g> : null}
        {t >= 37.0 && t < 39.95 ? <g opacity={win(t, 37.0, 37.3)}><GarageScene t={t} /></g> : null}
        {t >= 39.6 && t < 45.4 ? <g opacity={win(t, 39.6, 39.95)}><FundsScene t={t} /></g> : null}
        {inWin(t, SC.coord) ? <g opacity={win(t, 45.0, 45.4)}><CoordScene t={t} /></g> : null}
        {t >= 51.0 && t < 57.7 ? <g opacity={win(t, 51.0, 51.4)}><LifeScene t={t} /></g> : null}
      </svg>
      <Brand t={t} />
      <Title t={t} />
      {audio && at === undefined ? <Audio src={staticFile("audio/flagship/mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
