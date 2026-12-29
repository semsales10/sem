import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, font } from "./theme";
import {
  Amount, Annotation, DepthPhoto, Disclosure, Label, Scrim, Night, Photo, Porcelain, Route, Title, clamp01, curveH, curveV,
  ease, fit, life, lerpFrame, mix, p, quad, useLayout, vh, Frame,
} from "./kit";
import { ACCOUNTS, SPEND_CATS, TAP_AMOUNT, TXNS, ENERGY_BILL, RECEIPT_TOTAL, countTo } from "./money";
import { ANCHORS } from "./recon";


// ================================================================== 01 — THE HUMAN HISTORY OF MONEY (0–179)
export const S01: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u;
  // ledger macro: slow, controlled push across the written columns (never a warp)
  const fr = lerpFrame({ focus: [0.55, 0.7], zoom: vh(L, 1.5, 1.75) }, { focus: [0.6, 0.66], zoom: vh(L, 1.36, 1.6) }, p(f, 0, 180, ease.soft));
  const insert = (a: number, b: number) => life(f, a, b, 4, 4);
  // architectural accounting lines over the page, following the book's tilt
  const lines = Array.from({ length: 7 }, (_, i) => i);
  const g = fit(L, "01_historical_ledger", fr);
  const o = g.map(0.42, 0.58);
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <DepthPhoto slot="01_historical_ledger" fr={fr} grade="historical" paper focusCenter={[0.52, 0.56]} focusRadius={0.62} defocus={9} opacity={p(f, 0, 10)} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H}>
        <g transform={`rotate(-27 ${o.x} ${o.y})`} opacity={0.7 * life(f, 18, 100, 14, 14)}>
          {lines.map((i) => {
            const t = p(f, 20 + i * 5, 34, ease.inOut); const y = o.y + (i - 3) * 62 * u; const w = L.W * 1.1;
            return <line key={i} x1={o.x - w / 2} y1={y} x2={o.x - w / 2 + w * t} y2={y} stroke={C.ivory} strokeWidth={i === 3 ? 1.6 * u : 0.8 * u} strokeOpacity={i === 3 ? 0.9 : 0.5} />;
          })}
          <line x1={o.x + 120 * u} y1={o.y - 260 * u} x2={o.x + 120 * u} y2={o.y - 260 * u + 520 * u * p(f, 40, 40, ease.inOut)} stroke={C.ivory} strokeWidth={1 * u} strokeOpacity={0.6} />
        </g>
      </svg>
      {/* archival inserts: counting machine, ledgers, the hand that writes */}
      <Photo slot="03_mechanical_calculator" fr={lerpFrame({ focus: [0.28, 0.62], zoom: vh(L, 1.1, 1.12) }, { focus: [0.3, 0.6], zoom: vh(L, 1.05, 1.08) }, p(f, 100, 26))} grade="historical" paper opacity={insert(100, 126)} />
      <Photo slot="01_historical_ledger" fr={lerpFrame({ focus: [0.72, 0.42], zoom: vh(L, 2.0, 2.2) }, { focus: [0.71, 0.43], zoom: vh(L, 1.9, 2.1) }, p(f, 126, 24))} grade="historical" paper opacity={insert(126, 150)} />
      <Photo slot="04_historical_stock_exchange" fr={{ focus: [0.62, 0.35], zoom: vh(L, 1.6, 1.4) }} grade="historical" paper opacity={insert(150, 166) * 0.9} />
      <Scrim y={vh(L, 0.39, 0.38)} t={p(f, 10, 14)} />
      <Scrim y={vh(L, 0.64, 0.73)} t={p(f, 100, 14)} strength={0.45} />
      <Title text="Money." at={14} out={98} size={vh(L, 150, 140) * u} y={L.H * vh(L, 0.36, 0.34)} />
      <Title text="A fundamental part of human life." at={104} size={vh(L, 64, 64) * u} y={L.H * vh(L, 0.62, 0.7)} italic width={L.W * vh(L, 0.84, 0.7)} />
      <AbsoluteFill style={{ background: C.midnight, opacity: 1 - p(f, 0, 8) }} />
    </AbsoluteFill>
  );
};

// ================================================================== 02 — THE INSTITUTIONS WE BUILT (180–359)
export const S02: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u;
  const hall: Frame = lerpFrame({ focus: [0.52, 0.55], zoom: vh(L, 1.08, 1.0) }, { focus: [0.52, 0.53], zoom: vh(L, 1.14, 1.05) }, p(f, 0, 90, ease.soft));
  const g = fit(L, "02_historical_bank", hall); const vp = g.map(0.565, 0.47);
  // architectural perspective lines radiating from the hall's vanishing point
  const rays = [-0.95, -0.6, -0.3, 0.25, 0.55, 0.9].map((k, i) => ({ k, i }));
  const exch = lerpFrame({ focus: [0.5, 0.42], zoom: vh(L, 1.0, 1.0) }, { focus: [0.5, 0.45], zoom: vh(L, 1.06, 1.05) }, p(f, 80, 100, ease.soft));
  const ge = fit(L, "04_historical_stock_exchange", exch);
  // nodes placed on the traders; they connect into a coordinated network
  const N = [[0.18, 0.5], [0.29, 0.38], [0.41, 0.45], [0.52, 0.34], [0.62, 0.3], [0.72, 0.42], [0.83, 0.36], [0.35, 0.62], [0.58, 0.6], [0.78, 0.66]]
    .map(([a, b]) => ge.map(a, b));
  const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 7], [2, 8], [7, 8], [8, 5], [5, 9], [3, 8], [0, 7], [6, 9]];
  const showEx = p(f, 84, 14, ease.soft);
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="02_historical_bank" fr={hall} grade="historical" paper opacity={1 - showEx} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H} opacity={(1 - showEx) * 0.85}>
        {rays.map(({ k, i }) => {
          const t = p(f, 10 + i * 4, 40, ease.inOut); const ang = Math.atan2(k, 1) + (k > 0 ? 0 : Math.PI);
          const R = Math.max(L.W, L.H) * 1.2; const ex = vp.x + Math.cos(ang) * R * t * (k > 0 ? 1 : -1) * (k > 0 ? 1 : -1), ey = vp.y + Math.sin(ang) * R * t;
          return <line key={i} x1={vp.x} y1={vp.y} x2={ex} y2={ey} stroke={C.ivory} strokeOpacity={0.55} strokeWidth={0.9 * u} />;
        })}
        <rect x={vp.x - 9 * u} y={vp.y - 9 * u} width={18 * u} height={18 * u} transform={`rotate(45 ${vp.x} ${vp.y})`} fill="none" stroke={C.ivory} strokeWidth={1.4 * u} opacity={p(f, 30, 14)} />
      </svg>
      {/* teller window insert */}
      <Photo slot="02b_bank_exterior" fr={{ focus: [0.5, 0.52], zoom: vh(L, 1.0, 1.0) }} grade="historical" paper opacity={life(f, 52, 86, 6, 6)} />
      {/* the exchange: a network takes shape over the floor */}
      <Photo slot="04_historical_stock_exchange" fr={exch} grade="historical" paper opacity={showEx} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H} opacity={showEx}>
        {E.map(([a, b], i) => {
          const t = p(f, 100 + i * 3, 22, ease.inOut);
          return <line key={i} x1={N[a].x} y1={N[a].y} x2={mix(N[a].x, N[b].x, t)} y2={mix(N[a].y, N[b].y, t)} stroke={C.lavenderSoft} strokeOpacity={0.75} strokeWidth={1.2 * u} />;
        })}
        {N.map((n, i) => {
          const t = p(f, 96 + i * 3, 12);
          return i % 3 === 0
            ? <rect key={i} x={n.x - 7 * u} y={n.y - 7 * u} width={14 * u} height={14 * u} transform={`rotate(45 ${n.x} ${n.y})`} fill={C.midnight} stroke={C.ivory} strokeWidth={1.6 * u} opacity={t} />
            : <circle key={i} cx={n.x} cy={n.y} r={6 * u * t} fill={C.ivory} />;
        })}
      </svg>
      <Scrim y={vh(L, 0.23, 0.21)} t={p(f, 8, 12)} strength={0.6} />
      <Title text="Institutions." at={12} out={80} size={vh(L, 112, 120) * u} y={L.H * vh(L, 0.2, 0.16)} />
      <Title text="Networks." at={98} out={138} size={vh(L, 112, 120) * u} y={L.H * vh(L, 0.2, 0.16)} />
      <Title text="Transactions." at={140} size={vh(L, 112, 120) * u} y={L.H * vh(L, 0.2, 0.16)} />
    </AbsoluteFill>
  );
};

// ================================================================== 03 — MONEY MOVES INTO OUR POCKETS (360–539)
export const S03: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u;
  const seg = (a: number, b: number) => life(f, a, b, 5, 5);
  // the morphing rectangle: document → card → phone (match-cut device)
  const docW = vh(L, 560, 520) * u, docH = docW * 1.3, cardW = vh(L, 600, 560) * u, cardH = cardW / 1.586, phW = vh(L, 330, 300) * u, phH = phW * 2.06;
  const m1 = p(f, 16, 26, ease.inOut), m2 = p(f, 92, 24, ease.inOut);
  const w = mix(mix(docW, cardW, m1), phW, m2), h = mix(mix(docH, cardH, m1), phH, m2), r = mix(mix(4, 26, m1), 52, m2) * (m2 > 0 ? 1 : 1);
  const rectOp = Math.max(life(f, 8, 60, 6, 10), life(f, 88, 128, 6, 12)) * 0.95;
  const term = ANCHORS["09_contactless_payment"]; const tfr: Frame = lerpFrame({ focus: [0.5, 0.45], zoom: vh(L, 1.0, 1.0) }, { focus: [0.5, 0.44], zoom: vh(L, 1.05, 1.04) }, p(f, 118, 62, ease.soft));
  const tg = fit(L, "09_contactless_payment", tfr);
  const tc = term.terminal.reduce((a, b) => [a[0] + b[0] / 4, a[1] + b[1] / 4], [0, 0]); const tp = tg.map(tc[0], tc[1]); const cp = tg.map(term.card[0][0], term.card[0][1]);
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="02b_bank_exterior" fr={{ focus: [0.5, 0.55], zoom: vh(L, 1.25, 1.1) }} grade="historical" paper opacity={seg(0, 30)} />
      <Photo slot="05_early_atm" fr={lerpFrame({ focus: [0.5, 0.42], zoom: vh(L, 1.15, 1.25) }, { focus: [0.5, 0.45], zoom: vh(L, 1.2, 1.3) }, p(f, 28, 34))} grade="modern" opacity={seg(28, 62)} />
      <Photo slot="07_payment_cards" fr={lerpFrame({ focus: [0.45, 0.5], zoom: vh(L, 1.05, 1.0) }, { focus: [0.48, 0.5], zoom: vh(L, 1.1, 1.05) }, p(f, 60, 34))} grade="modern" opacity={seg(60, 126)} blur={p(f, 92, 20) * 10 * u} />
      <Night t={seg(90, 124) * 0.72} />
      <Photo slot="09_contactless_payment" fr={tfr} grade="modern" opacity={p(f, 118, 8, ease.soft)} />
      {/* the rectangle */}
      <div style={{ position: "absolute", left: L.W / 2 - w / 2, top: L.H / 2 - h / 2, width: w, height: h, borderRadius: r * u, border: `${1.6 * u}px solid ${C.porcelain}`, opacity: rectOp, boxShadow: `0 0 ${60 * u * m2}px rgba(145,121,203,${0.45 * m2})`, background: `linear-gradient(165deg, rgba(145,121,203,${0.7 * m2}) 0%, rgba(41,36,54,${0.85 * m2}) 100%)`, overflow: "hidden" }}>
        {m2 > 0.3 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 * u, opacity: (m2 - 0.3) / 0.7 }}>
            <svg width={90 * u} height={90 * u} viewBox="0 0 48 48">{[0, 1, 2].map((k) => <path key={k} d={`M ${18 + k * 7} ${12 - k * 2} q ${8 + k * 3} 12 0 ${24 + k * 4}`} fill="none" stroke={C.porcelain} strokeWidth={3} strokeLinecap="round" opacity={clamp01((f - 104 - k * 3) / 6)} />)}</svg>
            <div style={{ width: 0.62 * w, height: 0.62 * w / 1.586, borderRadius: 12 * u, background: "linear-gradient(135deg,#3A4D8F,#1E2747)", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }} />
            <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 22 * u, color: C.porcelain, letterSpacing: "0.04em" }}>Hold near reader</div>
          </div>
        )}
        {m2 > 0.6 && <div style={{ position: "absolute", left: "50%", top: 14 * u, width: 60 * u, height: 8 * u, marginLeft: -30 * u, borderRadius: 4 * u, background: C.porcelain, opacity: (m2 - 0.6) * 2.5 }} />}
      </div>
      {/* the transaction emerges from the terminal and becomes an original confirmation */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H}>
        {[0, 1, 2].map((k) => {
          const t = clamp01((f - 138 - k * 5) / 22);
          return <circle key={k} cx={cp.x} cy={cp.y} r={(30 + 120 * t) * u} fill="none" stroke={C.lavenderSoft} strokeWidth={2 * u} opacity={(1 - t) * (t > 0 ? 0.8 : 0)} />;
        })}
        <line x1={tp.x} y1={tp.y} x2={tp.x} y2={mix(tp.y, tp.y - vh(L, 380, 230) * u, p(f, 146, 14))} stroke={C.porcelain} strokeWidth={1.5 * u} opacity={life(f, 146, 180, 4, 6)} />
      </svg>
      <Porcelain x={tp.x - 230 * u} y={tp.y - vh(L, 380, 230) * u - 120 * u} w={460 * u} t={p(f, 154, 14)}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 * u }}>
          <div style={{ width: 44 * u, height: 44 * u, borderRadius: 22 * u, background: C.lavender, display: "grid", placeItems: "center" }}>
            <svg width={22 * u} height={22 * u} viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - p(f, 160, 10))} /></svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 24 * u, color: C.charcoal }}>Payment authorised</div>
            <div style={{ fontFamily: font.ui, fontSize: 18 * u, color: C.slate }}>Grocery market · settles later</div>
          </div>
          <Amount cents={countTo(TAP_AMOUNT, p(f, 158, 14))} size={28 * u} />
        </div>
      </Porcelain>
      <Title text="Accessible." at={66} out={98} size={vh(L, 100, 110) * u} y={L.H * vh(L, 0.14, 0.12)} />
      <Title text="Digital payments." at={122} size={vh(L, 92, 100) * u} y={L.H * vh(L, 0.14, 0.1)} />
    </AbsoluteFill>
  );
};

// ================================================================== 04 — FINANCE BECOMES VISIBLE (540–719)
const Bar: React.FC<{ w: number; h: number; t: number; color: string }> = ({ w, h, t, color }) => (
  <div style={{ width: w, height: h, borderRadius: h / 2, background: "rgba(41,36,54,0.07)", overflow: "hidden" }}><div style={{ width: w * t, height: h, borderRadius: h / 2, background: color }} /></div>
);
export const S04: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u;
  const pfr: Frame = lerpFrame({ focus: [0.5, 0.52], zoom: vh(L, 1.0, 1.0) }, { focus: [0.5, 0.54], zoom: vh(L, 1.12, 1.1) }, p(f, 0, 60, ease.soft));
  const g = fit(L, "08_mobile_banking", pfr); const Q = ANCHORS["08_mobile_banking"].screen.map(([a, b]) => g.map(a, b));
  const lift = p(f, 46, 26, ease.inOut);   // the screen lifts out of the photograph and becomes the first card
  const sw = 360, sh = 760;
  const night = p(f, 50, 24, ease.soft);
  // dashboard layout
  const V = L.v;
  const col = (i: number) => (V ? L.W * 0.5 : L.W * [0.21, 0.5, 0.79][i]);
  const cardW = (V ? 860 : 520) * u;
  const y0 = (V ? 300 : 210) * u;
  const k = (a: number) => p(f, a, 18);
  const A = { x: V ? col(0) - cardW / 2 : col(0) - cardW / 2, y: y0 };
  const T = { x: V ? col(0) - cardW / 2 : col(1) - cardW / 2, y: V ? y0 + 400 * u : y0 };
  const S = { x: V ? col(0) - cardW / 2 : col(2) - cardW / 2, y: V ? y0 + 820 * u : y0 };
  const total = ACCOUNTS.reduce((a, b) => a + b.amount, 0);
  const chart = [0.32, 0.38, 0.35, 0.44, 0.5, 0.47, 0.58, 0.62, 0.6, 0.71, 0.76, 0.82];
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="08_mobile_banking" fr={pfr} grade="modern" opacity={1 - night} />
      <Night t={night} glow={[0.5, 0.35]} />
      {/* the phone screen in perspective, then lifting into a flat card */}
      {lift < 1 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: sw, height: sh, transformOrigin: "0 0", transform: quad(sw, sh, Q.map((q, i) => ({ x: mix(q.x, [A.x, A.x + cardW, A.x + cardW, A.x][i], lift), y: mix(q.y, [A.y, A.y, A.y + 340 * u, A.y + 340 * u][i], lift) }))), opacity: 1 - p(f, 66, 8) }}>
          <div style={{ width: sw, height: sh, borderRadius: 34, background: "linear-gradient(180deg,#FFFFFF,#F1EDF9)", padding: 34, boxSizing: "border-box", opacity: p(f, 4, 14) }}>
            <div style={{ fontFamily: font.display, fontSize: 26, color: C.slate, fontWeight: 600 }}>Total balance</div>
            <Amount cents={countTo(total, p(f, 8, 30))} size={54} />
            {[0.8, 0.55, 0.68].map((t, i) => <div key={i} style={{ marginTop: 26 }}><Bar w={290} h={14} t={t * p(f, 14 + i * 4, 20)} color={[C.lavender, C.blue, C.ok][i]} /></div>)}
            {TXNS.slice(0, 4).map((x, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", marginTop: 30, fontFamily: font.ui, fontSize: 22, color: C.charcoal, opacity: p(f, 20 + i * 4, 12) }}><span>{x.label}</span><Amount cents={x.amount} size={22} /></div>)}
          </div>
        </div>
      )}
      {/* 1 — accounts */}
      <Porcelain x={A.x} y={A.y} w={cardW} t={p(f, 64, 14)}>
        <Label text="Accounts" size={16 * u} />
        <div style={{ marginTop: 6 * u }}><Amount cents={countTo(total, p(f, 66, 36))} size={54 * u} /></div>
        {ACCOUNTS.map((a, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", marginTop: 14 * u, fontFamily: font.ui, fontSize: 21 * u, color: C.charcoal, opacity: k(74 + i * 5) }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10 * u }}><span style={{ width: 10 * u, height: 10 * u, borderRadius: 5 * u, background: [C.lavender, C.ok, C.blue][i] }} />{a.label}</span>
            <Amount cents={countTo(a.amount, p(f, 74 + i * 5, 28))} size={21 * u} />
          </div>
        ))}
      </Porcelain>
      {/* 2 — transactions + recurring */}
      <Porcelain x={T.x} y={T.y} w={cardW} t={p(f, 70, 14)}>
        <Label text="Transactions" size={16 * u} />
        {TXNS.map((x, i) => {
          const t = k(86 + i * 6);
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", marginTop: 13 * u, fontFamily: font.ui, fontSize: 20 * u, color: C.charcoal, opacity: t, transform: `translateX(${(1 - t) * 40 * u}px)` }}>
              <span>{x.label}{i === 2 || i === 4 ? <span style={{ marginLeft: 10 * u, fontSize: 14 * u, color: C.lavender, fontWeight: 600, letterSpacing: "0.08em" }}>RECURRING</span> : null}</span>
              <Amount cents={x.amount} size={20 * u} color={x.amount > 0 ? C.ok : C.charcoal} />
            </div>
          );
        })}
      </Porcelain>
      {/* 3 — spending categories + investments */}
      <Porcelain x={S.x} y={S.y} w={cardW} t={p(f, 78, 14)}>
        <Label text="Spending · this month" size={16 * u} />
        {SPEND_CATS.map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 * u, marginTop: 11 * u, fontFamily: font.ui, fontSize: 18 * u, color: C.charcoal }}>
            <span style={{ width: 120 * u }}>{c.label}</span>
            <Bar w={cardW - 330 * u} h={10 * u} t={(c.amount / 125000) * p(f, 100 + i * 4, 26)} color={i === 0 ? C.lavender : C.blueSoft} />
            <Amount cents={c.amount} size={18 * u} />
          </div>
        ))}
        <div style={{ marginTop: 18 * u }}><Label text="Investments" size={16 * u} /></div>
        <svg width={cardW - 52 * u} height={80 * u} style={{ marginTop: 6 * u }}>
          <path d={chart.map((v, i) => `${i ? "L" : "M"} ${(i / (chart.length - 1)) * (cardW - 52 * u)} ${80 * u * (1 - v)}`).join(" ")} fill="none" stroke={C.lavender} strokeWidth={3 * u} strokeDasharray={2000} strokeDashoffset={2000 * (1 - p(f, 110, 36, ease.inOut))} strokeLinecap="round" />
        </svg>
      </Porcelain>
      {/* relationships between the accounts and their information */}
      <Route d={V ? curveV({ x: A.x + cardW - 30 * u, y: A.y + 330 * u }, { x: T.x + cardW - 30 * u, y: T.y }) : curveH({ x: A.x + cardW, y: A.y + 120 * u }, { x: T.x, y: T.y + 120 * u })} t={p(f, 90, 18)} color={C.lavenderSoft} width={1.5} />
      <Route d={V ? curveV({ x: T.x + 30 * u, y: T.y + 370 * u }, { x: S.x + 30 * u, y: S.y }) : curveH({ x: T.x + cardW, y: T.y + 120 * u }, { x: S.x, y: S.y + 120 * u })} t={p(f, 104, 18)} color={C.lavenderSoft} width={1.5} />
      <Title text="Everything becomes visible." at={84} size={vh(L, 72, 72) * u} y={V ? 130 * u : L.H - 350 * u} />
      <Disclosure text="Accounts · Transactions · Financial information — illustrative data; availability varies by institution." t={p(f, 120, 16)} y={V ? L.H - 300 * u : L.H - 245 * u} />
    </AbsoluteFill>
  );
};

// ================================================================== 05 — THE WORK THAT REMAINS (720–869)
export const S05: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u;
  const fr: Frame = lerpFrame({ focus: [0.5, 0.5], zoom: vh(L, 1.0, 1.0) }, { focus: [0.5, 0.48], zoom: vh(L, 1.07, 1.06) }, p(f, 0, 150, ease.soft));
  const g = fit(L, "11_household_finances", fr); const A = ANCHORS["11_household_finances"];
  const P = (k: string) => g.map(A[k][0][0], A[k][0][1]);
  const items = [
    { k: "bill", title: "Upcoming bill", sub: "Energy · due 28 Mar", value: ENERGY_BILL, tag: vh(L, [40, 1150], [110, 640]), accent: C.lavender, at: 14 },
    { k: "laptop", title: "Subscription review", sub: "3 renewals this month", tag: vh(L, [700, 380], [110, 230]), accent: C.blue, at: 30 },
    { k: "notebook", title: "Savings allocation", sub: "Plan for June", tag: vh(L, [700, 1040], [1510, 400]), accent: C.ok, at: 46 },
    { k: "receipt", title: "Groceries", sub: "Receipt", value: RECEIPT_TOTAL, tag: vh(L, [700, 1360], [1510, 800]), accent: C.hold, at: 60 },
    { k: "phone", title: "Debt payment", sub: "Card balance", tag: vh(L, [40, 520], [110, 430]), accent: C.slate, at: 74 },
  ];
  const pts = items.map((it) => P(it.k));
  const net = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2]];
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="11_household_finances" fr={fr} grade="modern" opacity={p(f, 0, 10)} vignette={0.6} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H}>
        {net.map(([a, b], i) => {
          const t = p(f, 86 + i * 4, 20, ease.inOut);
          return <line key={i} x1={pts[a].x} y1={pts[a].y} x2={mix(pts[a].x, pts[b].x, t)} y2={mix(pts[a].y, pts[b].y, t)} stroke={C.porcelain} strokeOpacity={0.5} strokeWidth={1.1 * u} strokeDasharray={`${4 * u} ${6 * u}`} />;
        })}
      </svg>
      {items.map((it, i) => (
        <Annotation key={i} x={pts[i].x} y={pts[i].y} dx={0} dy={0} tag={[it.tag[0] * u, it.tag[1] * u]} t={p(f, it.at, 22)} title={it.title} sub={it.sub} value={it.value} accent={it.accent} w={vh(L, 340, 300)} />
      ))}
      <Title text="Visibility is only the beginning." at={92} size={vh(L, 70, 72) * u} y={vh(L, 150, 90) * u} width={L.W * vh(L, 0.86, 0.8)} />
    </AbsoluteFill>
  );
};
