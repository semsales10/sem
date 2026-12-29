import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, font } from "./theme";
import {
  Amount, Annotation, Disclosure, Label, Night, Photo, Porcelain, PorcelainRoom, Route, Title, clamp01, curveV,
  ease, fit, life, lerpFrame, mix, p, quad, useLayout, vh, Frame,
} from "./kit";
import { ALLOC, ALLOC_AFTER, PAYCHECK, REPAIR, RESERVE_MIN, SAFETY_AFTER, SAFETY_BEFORE, ENERGY_BILL, BIG_PURCHASE, countTo, sum } from "./money";
import { ANCHORS } from "./recon";
import { Wordmark } from "../finium/components/Brand";

const Check: React.FC<{ s: number; t: number; color?: string }> = ({ s, t, color = C.ok }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill={color} opacity={t} /><path d="M6.5 12.5l3.6 3.6L17.5 8.5" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="20" strokeDashoffset={20 * (1 - t)} /></svg>
);

// ================================================================== 06 — MONEY BECOMES PROGRAMMABLE (870–1049)
export const S06: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u; const V = L.v;
  const room = p(f, 4, 34, ease.soft);
  const pay = { x: L.W / 2, y: V ? 420 * u : 250 * u };
  const node = { x: L.W / 2, y: V ? 640 * u : 470 * u };
  const toNode = p(f, 44, 22, ease.inOut);
  const cw = V ? 900 * u : 300 * u, ch = V ? 118 * u : 230 * u;
  const slots = ALLOC.map((a, i) => V
    ? { x: L.W / 2 - cw / 2, y: 770 * u + i * (ch + 16 * u) }
    : { x: L.W / 2 - (5 * cw + 4 * 24 * u) / 2 + i * (cw + 24 * u), y: 590 * u });
  const split = (i: number) => p(f, 70 + i * 5, 26, ease.inOut);
  const tot = sum(ALLOC.map((a, i) => countTo(a.amount, p(f, 84 + i * 5, 30))));
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="11_household_finances" fr={{ focus: [0.5, 0.48], zoom: vh(L, 1.07, 1.06) }} grade="modern" opacity={1 - room} blur={room * 18 * u} />
      <PorcelainRoom t={room} />
      {/* fragments of the household drift into order (the old floating information becomes connected objects) */}
      {[0, 1, 2, 3, 4].map((i) => {
        const t = p(f, 14 + i * 3, 52, ease.inOut);
        const sx = L.W * [0.22, 0.72, 0.76, 0.5, 0.26][i], sy = L.H * [0.3, 0.26, 0.56, 0.68, 0.58][i];
        const lab = ["Energy bill", "Groceries", "Emergency fund", "Savings plan", "Card balance"][i];
        return <div key={i} style={{ position: "absolute", left: mix(sx, slots[i].x + cw / 2, t) - 110 * u, top: mix(sy, slots[i].y + ch / 2, t) - 22 * u, width: 220 * u, height: 44 * u, borderRadius: 22 * u, background: "rgba(248,247,251,0.95)", border: `1px solid ${C.lavenderSoft}`, boxShadow: "0 8px 24px rgba(41,36,54,0.12)", display: "flex", alignItems: "center", gap: 10 * u, paddingLeft: 16 * u, boxSizing: "border-box", fontFamily: font.ui, fontSize: 18 * u, color: C.charcoal, opacity: (1 - p(f, 78, 10)) * p(f, 0, 10) }}><span style={{ width: 10 * u, height: 10 * u, borderRadius: 3 * u, background: ALLOC[i].hue, transform: "rotate(45deg)" }} />{lab}</div>;
      })}
      {/* paycheck */}
      <Porcelain x={mix(pay.x, node.x, toNode) - 210 * u} y={mix(pay.y, node.y, toNode) - 70 * u} w={420 * u} t={p(f, 8, 14) * (1 - p(f, 62, 6))} style={{ transform: `scale(${1 - 0.6 * toNode})` }}>
        <Label text="Paycheck · illustrative" size={15 * u} />
        <Amount cents={countTo(PAYCHECK, p(f, 10, 24))} size={54 * u} />
      </Porcelain>
      {/* coordination point */}
      <div style={{ position: "absolute", left: node.x - 44 * u, top: node.y - 44 * u, width: 88 * u, height: 88 * u, borderRadius: 26 * u, background: C.charcoal, transform: `rotate(45deg) scale(${p(f, 56, 12)})`, boxShadow: `0 0 ${40 * u * life(f, 62, 110, 6, 30)}px rgba(145,121,203,0.9)` }} />
      <div style={{ position: "absolute", left: node.x - 60 * u, top: node.y - 14 * u, width: 120 * u, textAlign: "center", fontFamily: font.display, fontWeight: 600, fontSize: 18 * u, color: C.porcelain, opacity: p(f, 62, 10) }}><Amount cents={PAYCHECK} size={20 * u} color={C.porcelain} /></div>
      {/* routes + purpose-based containers */}
      {ALLOC.map((a, i) => {
        const s = slots[i]; const end = V ? { x: s.x, y: s.y + ch / 2 } : { x: s.x + cw / 2, y: s.y };
        const d = V ? `M ${node.x} ${node.y + 40 * u} C ${node.x} ${end.y}, ${mix(node.x, end.x, 0.5)} ${end.y}, ${end.x - 20 * u} ${end.y}` : curveV({ x: node.x, y: node.y + 44 * u }, end);
        return <Route key={a.key} d={d} t={split(i)} color={a.hue} width={2.4} pulse={p(f, 74 + i * 5, 26, ease.inOut)} />;
      })}
      {ALLOC.map((a, i) => {
        const s = slots[i]; const t = p(f, 82 + i * 5, 16); const share = a.amount / PAYCHECK;
        return (
          <Porcelain key={a.key} x={s.x} y={s.y} w={cw} h={ch} t={t} pad={V ? 24 : 22}>
            <div style={{ display: "flex", flexDirection: V ? "row" : "column", justifyContent: "space-between", alignItems: V ? "center" : "flex-start", height: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 * u }}>
                <div style={{ width: 16 * u, height: 16 * u, borderRadius: 5 * u, background: a.hue, transform: "rotate(45deg)" }} />
                <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: (V ? 28 : 23) * u, color: C.charcoal }}>{a.label}</div>
              </div>
              <div style={{ textAlign: V ? "right" : "left" }}>
                <Amount cents={countTo(a.amount, p(f, 84 + i * 5, 30))} size={(V ? 36 : 38) * u} />
                <div style={{ height: 6 * u, width: (V ? 220 : 250) * u, borderRadius: 3 * u, background: "rgba(41,36,54,0.07)", marginTop: 8 * u, marginLeft: V ? "auto" : 0 }}><div style={{ height: 6 * u, width: (V ? 220 : 250) * u * share * p(f, 90 + i * 5, 24), borderRadius: 3 * u, background: a.hue }} /></div>
              </div>
            </div>
          </Porcelain>
        );
      })}
      {/* total reconciles to the paycheck */}
      <div style={{ position: "absolute", left: 0, width: L.W, top: V ? slots[4].y + ch + 36 * u : slots[0].y + ch + 26 * u, textAlign: "center", fontFamily: font.ui, fontSize: 22 * u, color: C.slate, opacity: p(f, 118, 14) }}>
        Allocated <Amount cents={tot} size={24 * u} /> of <Amount cents={PAYCHECK} size={24 * u} /> · priorities set by you: Essentials → Safety → Goals
      </div>
      <Title text="Programmable money." at={10} out={92} size={vh(L, 84, 86) * u} y={V ? 170 * u : 80 * u} color={C.charcoal} shadowOn={false} />
      <Title text="Money with purpose." at={96} size={vh(L, 84, 86) * u} y={V ? 170 * u : 80 * u} color={C.charcoal} shadowOn={false} italic />
      <Disclosure text="Illustrative allocation concept. Not a real transfer." t={p(f, 100, 14)} dark={false} y={L.H - vh(L, 140, 50) * u} />
    </AbsoluteFill>
  );
};

// ================================================================== 07 — FINANCIAL INTELLIGENCE (1050–1229)
export const S07: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u; const V = L.v;
  const fr: Frame = lerpFrame({ focus: [0.45, 0.42], zoom: vh(L, 1.0, 1.0) }, { focus: [0.45, 0.4], zoom: vh(L, 1.08, 1.06) }, p(f, 0, 60, ease.soft));
  const g = fit(L, "15_vehicle_repair", fr); const car = g.map(0.36, 0.34);
  const env = p(f, 50, 18, ease.soft);
  const W = (V ? 900 : 1100) * u; const x0 = L.W / 2 - W / 2; const y0 = (V ? 520 : 300) * u; const row = (V ? 92 : 58) * u;
  const prop = p(f, 92, 30, ease.inOut);
  const rows = ALLOC_AFTER.map((a) => ({ ...a, before: a.key === "repair" ? 0 : a.key === "safety" ? SAFETY_BEFORE : (ALLOC.find((b) => b.key === a.key)?.amount ?? 0) }));
  const barW = W - (V ? 470 : 560) * u;
  // Safety moves to its proposed value; Repair is exactly what left Safety, so the total is $3,000.00 on every frame
  const safeNow = Math.round(mix(SAFETY_BEFORE, SAFETY_AFTER, prop));
  const amtOf = (a: { key: string; amount: number }) => a.key === "safety" ? safeNow : a.key === "repair" ? SAFETY_BEFORE - safeNow : a.amount;
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="15_vehicle_repair" fr={fr} grade="modern" opacity={1 - env} />
      <Annotation x={car.x} y={car.y} dx={vh(L, 60, 140) * u} dy={vh(L, -200, -150) * u} t={p(f, 12, 22) * (1 - env)} title="Unexpected repair" sub="Illustrative expense" value={REPAIR} accent={C.hold} w={330} />
      <Title text="Life changes." at={6} out={56} size={vh(L, 104, 110) * u} y={vh(L, 0.72, 0.7) * L.H} />
      <Night t={env} glow={[0.5, 0.3]} />
      <div style={{ opacity: env }}>
        <Title text="Financial plans should adapt." at={58} size={vh(L, 66, 66) * u} y={(V ? 230 : 90) * u} />
        {/* timeline: plan → event → proposal (not approved) */}
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H}>
          {[0, 1, 2].map((i) => {
            const x = x0 + W * [0.1, 0.5, 0.9][i]; const yy = y0 - 60 * u; const t = p(f, 62 + i * 10, 14);
            return <g key={i} opacity={t}><circle cx={x} cy={yy} r={8 * u} fill={i === 2 ? C.hold : C.lavender} /><text x={x} y={yy - 22 * u} fill={C.lavenderSoft} fontFamily={font.display} fontSize={18 * u} textAnchor="middle" fontWeight={600} letterSpacing="0.1em">{["PLAN", "EVENT · $300 REPAIR", "PROPOSAL"][i]}</text></g>;
          })}
          <line x1={x0 + W * 0.1} y1={y0 - 60 * u} x2={x0 + W * mix(0.1, 0.9, p(f, 62, 30, ease.inOut))} y2={y0 - 60 * u} stroke={C.nightLine} strokeWidth={2 * u} />
        </svg>
        {rows.map((a, i) => {
          const amt = amtOf(a); const isNew = a.key === "repair"; const changed = a.key === "safety" || isNew;
          const t = isNew ? p(f, 96, 14) : p(f, 64 + i * 3, 12);
          return (
            <div key={a.key} style={{ position: "absolute", left: x0, top: y0 + i * row, width: W, height: row - 14 * u, display: "flex", alignItems: "center", gap: 20 * u, opacity: t, fontFamily: font.ui, color: C.porcelain }}>
              <div style={{ width: 16 * u, height: 16 * u, background: a.hue, transform: "rotate(45deg)", borderRadius: 4 * u }} />
              <div style={{ width: (V ? 230 : 250) * u, fontSize: (V ? 24 : 22) * u, fontFamily: font.display, fontWeight: 600 }}>{a.label}</div>
              <div style={{ width: barW, height: 12 * u, borderRadius: 6 * u, background: "rgba(233,227,246,0.08)" }}><div style={{ width: barW * (amt / 150000), height: 12 * u, borderRadius: 6 * u, background: a.hue }} /></div>
              <div style={{ width: 150 * u, textAlign: "right" }}><Amount cents={amt} size={(V ? 26 : 24) * u} color={C.porcelain} /></div>
              <div style={{ width: 120 * u, fontSize: 15 * u, letterSpacing: "0.08em", fontWeight: 600, color: changed ? C.hold : "rgba(233,227,246,0.5)", opacity: p(f, 112, 12) }}>{changed ? (isNew ? "PROPOSED" : `−$300`) : "UNCHANGED"}</div>
            </div>
          );
        })}
        {/* totals reconcile; protected balance check */}
        <div style={{ position: "absolute", left: x0, top: y0 + rows.length * row + 10 * u, width: W, borderTop: `1px solid ${C.nightLine}`, paddingTop: 18 * u, display: "flex", justifyContent: "space-between", fontFamily: font.ui, fontSize: 22 * u, color: C.lavenderSoft, opacity: p(f, 104, 12) }}>
          <span>Total</span><span><Amount cents={sum(rows.map(amtOf))} size={24 * u} color={C.porcelain} /> <span style={{ opacity: 0.7 }}>of</span> <Amount cents={PAYCHECK} size={24 * u} color={C.porcelain} /></span>
        </div>
        <Porcelain x={x0} y={y0 + rows.length * row + (V ? 90 : 70) * u} w={W} t={p(f, 120, 14)} dark pad={V ? 26 : 18}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 * u, fontFamily: font.ui, color: C.porcelain }}>
            <Check s={38 * u} t={p(f, 126, 12)} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 24 * u }}>Protected reserve check</div>
              <div style={{ fontSize: 18 * u, color: C.lavenderSoft }}>Safety stays at <Amount cents={SAFETY_AFTER} size={18 * u} color={C.porcelain} /> · your minimum is <Amount cents={RESERVE_MIN} size={18 * u} color={C.porcelain} /> · below it, this plan would not be proposed</div>
            </div>
          </div>
        </Porcelain>
        <div style={{ position: "absolute", left: 0, width: L.W, top: y0 + rows.length * row + (V ? 260 : 175) * u, display: "flex", justifyContent: "center", gap: 18 * u, opacity: p(f, 138, 14) }}>
          <div style={{ padding: `${16 * u}px ${34 * u}px`, borderRadius: 40 * u, background: C.porcelain, color: C.charcoal, fontFamily: font.display, fontWeight: 600, fontSize: 24 * u }}>Review proposed adjustment</div>
          <div style={{ padding: `${16 * u}px ${26 * u}px`, borderRadius: 40 * u, border: `1px solid ${C.nightLine}`, color: C.lavenderSoft, fontFamily: font.ui, fontSize: 20 * u }}>Not yet approved</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ================================================================== 08 — THE THINGS FINANCE COULD DO (1230–1409)
export const S08: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u; const V = L.v;
  const D = 36; const seg = (i: number) => life(f, i * D, (i + 1) * D + 4, 5, 5);
  const loc = (i: number) => clamp01((f - i * D) / D);
  const cardX = V ? L.W / 2 - 420 * u : L.W * 0.56; const cardY = V ? L.H * 0.56 : L.H * 0.3; const cw = (V ? 840 : 640) * u;
  const ui = (i: number, title: string, body: React.ReactNode) => (
    <Porcelain x={cardX} y={cardY} w={cw} t={p(f, i * D + 8, 12) * (1 - p(f, (i + 1) * D - 4, 6))}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 * u }}><Check s={34 * u} t={p(f, i * D + 14, 10)} color={C.lavender} /><div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 30 * u, color: C.charcoal }}>{title}</div></div>
      <div style={{ marginTop: 14 * u, fontFamily: font.ui, fontSize: 20 * u, color: C.slate }}>{body}</div>
    </Porcelain>
  );
  const lap = ANCHORS["16_online_shopping"].screen; const lfr: Frame = { focus: [0.5, 0.47], zoom: vh(L, 1.0, 1.0) }; const lg = fit(L, "16_online_shopping", lfr);
  const LQ = lap.map(([a, b]) => lg.map(a, b));
  const row = (a: string, b: React.ReactNode, hi?: boolean) => <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 * u, color: hi ? C.charcoal : C.slate, fontWeight: hi ? 600 : 400 }}><span>{a}</span><span>{b}</span></div>;
  const titles = [["Financial intelligence.", 0, 70], ["Financial responsibility.", 72, 142], ["Financial follow-through.", 144, 186]] as const;
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="08b_residential" fr={lerpFrame({ focus: [0.45, 0.4], zoom: vh(L, 1.0, 1.0) }, { focus: [0.47, 0.4], zoom: vh(L, 1.05, 1.04) }, loc(0))} grade="future" opacity={seg(0)} />
      <Photo slot="10_grocery_checkout" fr={lerpFrame({ focus: [0.36, 0.55], zoom: vh(L, 1.0, 1.0) }, { focus: [0.38, 0.55], zoom: vh(L, 1.05, 1.05) }, loc(1))} grade="future" opacity={seg(1)} />
      <Photo slot="16_online_shopping" fr={lfr} grade="future" opacity={seg(2)} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 800, height: 450, transformOrigin: "0 0", transform: quad(800, 450, LQ), opacity: seg(2) }}>
        <div style={{ width: 800, height: 450, background: "linear-gradient(180deg,#FFFFFF,#F1EDF9)", padding: 36, boxSizing: "border-box", fontFamily: font.ui }}>
          <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 34, color: C.charcoal }}>Cart · within your criteria</div>
          {[["Winter coat", "$118.00"], ["Under budget", "$150.00 limit"], ["Rated 4.6", "free returns"]].map(([a, b], i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", marginTop: 26, fontSize: 28, color: C.slate, opacity: p(f, 2 * D + 6 + i * 4, 8) }}><span>{a}</span><span>{b}</span></div>)}
        </div>
      </div>
      <Photo slot="12_financial_paperwork" fr={lerpFrame({ focus: [0.4, 0.5], zoom: vh(L, 1.0, 1.0) }, { focus: [0.42, 0.5], zoom: vh(L, 1.06, 1.05) }, loc(3))} grade="future" opacity={seg(3)} />
      <Photo slot="20_exploration" fr={lerpFrame({ focus: [0.5, 0.45], zoom: vh(L, 1.0, 1.0) }, { focus: [0.5, 0.45], zoom: vh(L, 1.06, 1.05) }, loc(4))} grade="human" opacity={seg(4)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(16,19,29,0.45) 0%, rgba(16,19,29,0) 30%, rgba(16,19,29,0) 60%, rgba(16,19,29,0.55) 100%)" }} />
      {ui(0, "Bill identified", <>{row("Energy · monthly statement", <Amount cents={ENERGY_BILL} size={20 * u} />, true)}{row("Due 28 March", "prepared for your review")}</>)}
      {ui(1, "Options compared", <>{row("Weekly groceries · store A", "$61.55")}{row("Store B · same list", "$58.90", true)}{row("Store C", "$63.10")}</>)}
      {ui(2, "Ready for review", <>{row("Purchase prepared", "$118.00", true)}{row("Within your $150.00 limit", "awaiting your approval")}</>)}
      {ui(3, "Records organised", <>{row("Statements · receipts · tax", "3 folders", true)}{row("12 documents filed", "nothing deleted")}</>)}
      {ui(4, "Allocation proposed", <>{row("Financial goals · travel fund", "$350.00", true)}{row("From this month's plan", "you decide")}</>)}
      {/* one environment: each responsibility lights a node on the same rail */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H}>
        {(() => {
          const y = V ? L.H * 0.47 : L.H * 0.72; const xa = V ? L.W * 0.14 : L.W * 0.56, xb = V ? L.W * 0.86 : L.W * 0.56 + cw;
          return (<>
            <line x1={xa} y1={y} x2={xb} y2={y} stroke="rgba(248,247,251,0.35)" strokeWidth={1.5 * u} />
            {[0, 1, 2, 3, 4].map((i) => { const x = mix(xa, xb, i / 4); const on = p(f, i * D + 10, 8); return <g key={i}><circle cx={x} cy={y} r={9 * u} fill={on > 0.5 ? C.lavender : "rgba(248,247,251,0.2)"} stroke={C.porcelain} strokeWidth={1.5 * u} /><text x={x} y={y + 34 * u} fill={C.porcelain} opacity={0.8} fontFamily={font.display} fontWeight={600} fontSize={15 * u} textAnchor="middle" letterSpacing="0.08em">{["BILLS", "SHOPPING", "PURCHASES", "RECORDS", "GOALS"][i]}</text></g>; })}
          </>);
        })()}
      </svg>
      {titles.map(([t, a, b], i) => <Title key={i} text={t} at={a + 2} out={b} size={vh(L, 76, 76) * u} y={V ? 170 * u : 90 * u} width={V ? L.W * 0.9 : L.W * 0.5} x={V ? L.W * 0.05 : 80 * u} align={V ? "center" : "left"} />)}
      <Disclosure text="Concept illustration — these capabilities are in development, not live, and not guaranteed." t={p(f, 10, 14)} y={L.H - vh(L, 140, 44) * u} />
    </AbsoluteFill>
  );
};

// ================================================================== 09 — THE USER REMAINS IN CONTROL (1410–1559)
export const S09: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u; const V = L.v;
  const cx = L.W / 2, cy = V ? L.H * 0.43 : L.H * 0.47;
  const rings = [
    { label: "User review", w: 300, h: 200 }, { label: "Financial priorities", w: 420, h: 290 }, { label: "Spending limit · $500.00", w: 540, h: 380 },
    { label: "Protected balances", w: 660, h: 470 }, { label: "Approved permissions", w: 780, h: 560 },
  ].map((r) => ({ ...r, w: r.w * u * (V ? 1.12 : 1.15), h: r.h * u * (V ? 1.0 : 0.86) }));
  const lim = rings[2];
  // action A approaches from outside and stops at the spending-limit boundary
  const ax0 = cx - (V ? 520 : 820) * u, axStop = cx - lim.w / 2 - 120 * u;
  const run = p(f, 30, 34, ease.out); const bump = Math.sin(clamp01((f - 62) / 10) * Math.PI) * 10 * u;
  const ax = V ? cx : mix(ax0, axStop, run); const ay = V ? mix(cy + 620 * u, cy + lim.h / 2 + 68 * u, run) + bump : cy;
  const hit = p(f, 62, 8);
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Night glow={[0.5, 0.45]} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H}>
        {rings.map((r, i) => {
          const t = p(f, (4 - i) * 3, 20, ease.inOut); const per = 2 * (r.w + r.h);
          const isLim = i === 2; const col = isLim ? (hit > 0 ? `rgba(201,138,74,${0.5 + 0.5 * hit})` : "rgba(233,227,246,0.55)") : "rgba(233,227,246,0.28)";
          return (
            <g key={i}>
              <rect x={cx - r.w / 2} y={cy - r.h / 2} width={r.w} height={r.h} rx={28 * u} fill="none" stroke={col} strokeWidth={(isLim ? 2.2 : 1.2) * u} strokeDasharray={`${per} ${per}`} strokeDashoffset={per * (1 - t)} />
              <text x={cx - r.w / 2 + 22 * u} y={cy - r.h / 2 - 10 * u} fill={isLim && hit > 0 ? C.hold : C.lavenderSoft} opacity={p(f, 8 + (4 - i) * 3, 12) * 0.9} fontFamily={font.display} fontWeight={600} fontSize={15 * u} letterSpacing="0.1em">{r.label.toUpperCase()}</text>
            </g>
          );
        })}
      </svg>
      {/* action B: within the approved scope, at the centre */}
      <Porcelain x={cx - 150 * u} y={cy - 56 * u} w={300 * u} t={p(f, 78, 14)} pad={18}>
        <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 21 * u, color: C.charcoal }}>Energy bill</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontFamily: font.ui, fontSize: 16 * u, color: C.ok, fontWeight: 600 }}>Within scope · approved</span><Amount cents={ENERGY_BILL} size={20 * u} /></div>
      </Porcelain>
      {/* action A */}
      <Porcelain x={ax - 150 * u - (V ? 0 : bump)} y={ay - 56 * u} w={300 * u} t={p(f, 24, 10)} pad={18} style={{ border: hit > 0 ? `2px solid ${C.hold}` : undefined }}>
        <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 21 * u, color: C.charcoal }}>Proposed purchase</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontFamily: font.ui, fontSize: 16 * u, color: hit > 0 ? C.hold : C.slate, fontWeight: 600 }}>{hit > 0 ? "Exceeds your limit" : "Prepared"}</span><Amount cents={BIG_PURCHASE} size={20 * u} /></div>
      </Porcelain>
      <div style={{ position: "absolute", left: V ? ax + 160 * u : ax - 150 * u, top: V ? ay - 26 * u : cy + 80 * u, width: V ? 260 * u : 300 * u, textAlign: V ? "left" : "center", opacity: p(f, 70, 10) }}>
        <span style={{ display: "inline-block", padding: `${10 * u}px ${20 * u}px`, borderRadius: 30 * u, background: C.hold, color: "white", fontFamily: font.display, fontWeight: 600, fontSize: 20 * u }}>Approval required</span>
      </div>
      {/* lifecycle: prepared → approved → executed */}
      {(() => {
        const y = V ? L.H * 0.71 : L.H * 0.745; const W = (V ? 860 : 900) * u; const x0 = cx - W / 2;
        const st = ["Prepared", "Approved", "Executed"]; const sub = ["purchase · awaiting you", "energy bill", "only after approval"];
        return (
          <div style={{ position: "absolute", left: x0, top: y, width: W, display: "flex", justifyContent: "space-between", opacity: p(f, 88, 14) }}>
            {st.map((s, i) => (
              <div key={i} style={{ width: W / 3 - 16 * u, padding: `${16 * u}px`, borderRadius: 18 * u, border: `1px solid ${i === 2 ? "rgba(233,227,246,0.14)" : "rgba(233,227,246,0.35)"}`, background: i === 0 ? "rgba(201,138,74,0.14)" : i === 1 ? "rgba(78,156,134,0.16)" : "transparent", boxSizing: "border-box" }}>
                <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 22 * u, color: i === 2 ? "rgba(233,227,246,0.45)" : C.porcelain }}>{s}</div>
                <div style={{ fontFamily: font.ui, fontSize: 15 * u, color: i === 0 ? C.hold : i === 1 ? "#8FD0BC" : "rgba(233,227,246,0.4)", marginTop: 4 * u }}>{sub[i]}</div>
              </div>
            ))}
          </div>
        );
      })()}
      <Title text="Your money." at={96} size={vh(L, 92, 84) * u} y={V ? 150 * u : 60 * u} x={V ? undefined : 0} />
      <Title text="Your rules." at={114} size={vh(L, 92, 84) * u} y={V ? 260 * u : 150 * u} italic />
      <Disclosure text="Illustrative simulation of permission rules. Nothing is executed without your approval." t={p(f, 96, 14)} y={L.H - vh(L, 140, 44) * u} />
    </AbsoluteFill>
  );
};

// ================================================================== 10 — WHAT MONEY IS REALLY FOR (1560–1679)
export const S10: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u;
  const shots = [
    { slot: "17_family_time" as const, a: { focus: [0.45, 0.38] as [number, number], zoom: vh(L, 1.05, 1.0) }, b: { focus: [0.45, 0.36] as [number, number], zoom: vh(L, 1.1, 1.05) } },
    { slot: "18_creative_ambition" as const, a: { focus: [0.3, 0.6] as [number, number], zoom: vh(L, 1.05, 1.0) }, b: { focus: [0.3, 0.58] as [number, number], zoom: vh(L, 1.1, 1.05) } },
    { slot: "20b_hikers" as const, a: { focus: [0.5, 0.58] as [number, number], zoom: vh(L, 1.0, 1.2) }, b: { focus: [0.5, 0.57] as [number, number], zoom: vh(L, 1.05, 1.25) } },
    { slot: "20_exploration" as const, a: { focus: [0.5, 0.5] as [number, number], zoom: vh(L, 1.0, 1.0) }, b: { focus: [0.5, 0.48] as [number, number], zoom: vh(L, 1.06, 1.05) } },
  ];
  const D = 30;
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      {shots.map((s, i) => <Photo key={i} slot={s.slot} fr={lerpFrame(s.a, s.b, clamp01((f - i * D) / (D + 8)))} grade="human" vignette={0.42} opacity={i === 0 ? 1 - p(f, D, 8) : life(f, i * D, (i + 1) * D + 8, 8, i === 3 ? 0.001 : 8)} />)}
      {/* the interface recedes: the last boundary lines dissolve over the first photograph */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H} opacity={0.5 * (1 - p(f, 0, 26))}>
        <rect x={L.W * 0.12} y={L.H * 0.2} width={L.W * 0.76} height={L.H * 0.5} rx={28 * u} fill="none" stroke={C.lavenderSoft} strokeWidth={1.2 * u} />
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(16,19,29,0) 45%, rgba(16,19,29,0.72) 100%)" }} />
      <Title text="It should help you get there." at={48} size={vh(L, 78, 80) * u} y={L.H * vh(L, 0.7, 0.76)} italic />
    </AbsoluteFill>
  );
};

// ================================================================== 11 — FINIUM (1680–1799)
export const S11: React.FC = () => {
  const f = useCurrentFrame(); const L = useLayout(); const u = L.u; const V = L.v;
  const room = p(f, 0, 16, ease.soft);
  const letters = "finium".split("").map((_, i) => p(f, 12 + i * 2, 18));
  const cy = L.H * (V ? 0.4 : 0.36);
  return (
    <AbsoluteFill style={{ background: C.midnight }}>
      <Photo slot="20_exploration" fr={{ focus: [0.5, 0.48], zoom: vh(L, 1.06, 1.05) }} grade="human" opacity={1 - room} />
      <PorcelainRoom t={room} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={L.W} height={L.H} opacity={0.6 * room}>
        <line x1={L.W / 2 - 260 * u * p(f, 30, 30, ease.inOut)} y1={cy + 120 * u} x2={L.W / 2 + 260 * u * p(f, 30, 30, ease.inOut)} y2={cy + 120 * u} stroke={C.lavender} strokeWidth={1.2 * u} />
      </svg>
      <div style={{ position: "absolute", left: 0, width: L.W, top: cy - 60 * u, display: "flex", justifyContent: "center", opacity: p(f, 10, 14), transform: `translateY(${(1 - p(f, 10, 24)) * 16 * u}px)` }}>
        <Wordmark size={(V ? 128 : 120) * u} color={C.charcoal} markBackground={C.lavender} markColor={C.porcelain} letterProgress={letters} markProgress={p(f, 10, 20)} />
      </div>
      <Title text="Making your money work for you." at={30} size={vh(L, 58, 54) * u} y={cy + 160 * u} color={C.charcoal} shadowOn={false} />
      <Title text="Not the other way around." at={44} size={vh(L, 58, 54) * u} y={cy + 160 * u + vh(L, 72, 66) * u} color={C.charcoal} shadowOn={false} italic />
      <div style={{ position: "absolute", left: 0, width: L.W, top: cy + vh(L, 380, 330) * u, textAlign: "center", opacity: p(f, 62, 14) }}>
        <Label text="Automated Financial Living." size={20 * u} color={C.lavender} />
        <div style={{ marginTop: 18 * u, fontFamily: font.display, fontWeight: 600, fontSize: 30 * u, color: C.charcoal, letterSpacing: "-0.01em" }}>finium.si</div>
      </div>
      <Disclosure text="Finium is currently in development. Product capabilities shown are illustrative." t={p(f, 76, 14)} dark={false} y={L.H - vh(L, 140, 60) * u} />
    </AbsoluteFill>
  );
};
