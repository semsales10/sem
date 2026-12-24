import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { assertEq, clamp01, ease } from "../film/motion";
import {
  AMBER, ApprovalRequestCard, BillsDisclosure, BrandEndCard, CalendarIndicator, ClipHeadline, ConnectionPath, FlowParticle, K, MonthlyObligationsPanel,
  PaymentConfirmation, PermissionIndicator, RecurringObligationCard, ReserveBalanceCard, SubscriptionPriceChange, WorkflowProgress, type Box, type Obligation, type Status,
} from "./components";
import { curveH } from "../purpose/components";

/** FINIUM — Bills without the work. 30 s · 900 frames. Fictional amounts in integer cents. */
export const OBLIGATIONS: Obligation[] = [
  { id: "OB-RENT", name: "Rent", icon: "house", amt: 105000, due: "Due Jun 1", day: 1 },
  { id: "OB-ELEC", name: "Electricity", icon: "bolt", amt: 9500, due: "Due Jun 14", day: 14 },
  { id: "OB-NET", name: "Internet", icon: "wifi", amt: 6500, due: "Due Jun 3", day: 3 },
  { id: "OB-INS", name: "Insurance", icon: "shieldCheck", amt: 14000, due: "Due Jun 20", day: 20 },
  { id: "OB-STREAM", name: "Streaming subscription", icon: "tv", amt: 2000, due: "Renews Jun 24", day: 24 },
];
export const TOTAL = 137000;
export const ESSENTIALS = 145000;
assertEq("obligations total", OBLIGATIONS.reduce((s, o) => s + o.amt, 0), TOTAL);
assertEq("remaining allocation", ESSENTIALS - TOTAL, 8000);

// ---------------------------------------------------------------- timeline
const pathAt = (i: number) => 300 + i * 20; // fund → row path draws [.., +14]
const reserveAt = (i: number) => 326 + i * 20; // pulse arrives → Reserved
const PERMISSION = 452;
// authorised examples: rent (0) and internet (2)
const PAY: Record<number, { auth: number; init: number; conf: number; ref: string; date: string }> = {
  0: { auth: 470, init: 490, conf: 520, ref: "RNT-0601", date: "Jun 1" },
  2: { auth: 486, init: 506, conf: 540, ref: "NET-0603", date: "Jun 3" },
};
Object.values(PAY).forEach((p) => { if (!(PERMISSION < p.auth && p.auth < p.init && p.init < p.conf)) throw new Error("authorization order"); });
const SCHEDULED: Record<number, number> = { 1: 476, 3: 480, 4: 484 };
const AMBER_AT = 604, PRICE_AT = 610, CARD_AT = 616, APPROVAL_AT = 648, PICK = 724, DONE = 740, SENT = 744;
const S6 = 780, BLUE = 806, BRAND = 812;
const REORDER = 558;
const NEW_SLOT = [3, 0, 4, 1, 2]; // paid rows move under "Paid this month"

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

/** Workflow state of obligation i at frame f, and the frame it began. Every pill maps to a real step. */
export const statusOf = (i: number, f: number): [Status, number] => {
  const seq: [number, Status][] = [[278 + i * 4, "identified"], [reserveAt(i), "reserved"], [reserveAt(i) + 14, "ready"]];
  const p = PAY[i];
  if (p) seq.push([p.auth, "authorized"], [p.init, "initiated"], [p.conf, "confirmed"]);
  if (SCHEDULED[i]) seq.push([SCHEDULED[i], "scheduled"]);
  if (i === 4) seq.push([PRICE_AT, "price"], [APPROVAL_AT, "decision"], [SENT, "cancelReq"]);
  let cur: [Status, number] = ["none", 0];
  for (const [at, st] of seq) if (f >= at) cur = [st, at];
  return cur;
};
export const reservedSum = (f: number) => OBLIGATIONS.reduce((s, o, i) => s + Math.round(o.amt * kk(f, reserveAt(i), 12, ease.inOut)), 0);
export const paidSum = (f: number) => Object.entries(PAY).reduce((s, [i, p]) => s + Math.round(OBLIGATIONS[+i].amt * kk(f, p.conf, 12, ease.inOut)), 0);

// ---------------------------------------------------------------- layouts
const layout = (v: boolean) => {
  if (v) {
    const s = 1.25, W = 1080, H = 1920;
    const panel = { x: 60, y: 430, w: 960 }, headerH = 96, rowH = 116, footerH = 96;
    return {
      v, s, W, H, panel, headerH, rowH, footerH, split: 44, rowX: 72, rowW: 936, rowGap: 4,
      notif: [[90, 470], [170, 620], [60, 770], [180, 920], [110, 1070]].map(([x, y]) => ({ x, y, w: 840, h: 112 })),
      fund: { x: 60, y: 1300, w: 460, h: 360 },
      cal: { x: 560, y: 1300, w: 460, h: 340 }, cal3: { x: 560, y: 1300, w: 460, h: 340 },
      rec: [{ x: 560, y: 1300, w: 460, h: 150 }, { x: 560, y: 1478, w: 460, h: 150 }],
      price: { x: 60, y: 140, w: 960, h: 250 },
      appr: { x: 60, y: 1300, w: 960, h: 340 },
      fundEnd: { x: 270, y: 760, w: 540, h: 380 },
      perm: { x: 540, y: 394 },
      rail: { x: 60, y: 1700, w: 960, vertical: false },
      head: { x: 80, y: 150, w: 920, size: 80, small: 62 },
      fundPath: (i: number, rowMid: number) => {
        const fy = 1340 + i * 18, sx = 22 + i * 7;
        return `M 60 ${fy} H ${sx + 12} Q ${sx} ${fy} ${sx} ${fy - 12} V ${rowMid + 12} Q ${sx} ${rowMid} ${sx + 12} ${rowMid} H 72`;
      },
      recPath: null as null | ((i: number, rowMid: number) => string),
      disclosureY: H - 96, brandS: 1.12,
    };
  }
  const s = 1.2, W = 1920, H = 1080;
  const panel = { x: 620, y: 100, w: 720 }, headerH = 96, rowH = 118, footerH = 96;
  return {
    v, s, W, H, panel, headerH, rowH, footerH, split: 44, rowX: 632, rowW: 696, rowGap: 4,
    notif: [[660, 130], [1180, 262], [700, 400], [1240, 538], [740, 676]].map(([x, y]) => ({ x, y, w: 600, h: 112 })),
    fund: { x: 1400, y: 100, w: 470, h: 420 },
    cal: { x: 1400, y: 100, w: 470, h: 340 }, cal3: { x: 1400, y: 560, w: 470, h: 340 },
    rec: [{ x: 1400, y: 560, w: 470, h: 150 }, { x: 1400, y: 730, w: 470, h: 150 }],
    price: { x: 1400, y: 100, w: 470, h: 300 },
    appr: { x: 1400, y: 430, w: 470, h: 320 },
    fundEnd: { x: 725, y: 330, w: 470, h: 420 },
    perm: { x: 980, y: 58 },
    rail: { x: 90, y: 600, w: 480, vertical: true },
    head: { x: 90, y: 110, w: 480, size: 58, small: 52 },
    fundPath: (i: number, rowMid: number) => curveH({ x: 1400, y: 200 + i * 30 }, { x: 1328, y: rowMid }),
    recPath: (i: number, rowMid: number) => curveH({ x: 1328, y: rowMid }, { x: 1400, y: 635 + i * 170 }),
    disclosureY: H - 46, brandS: 1,
  };
};

export const BillsFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(height > width);
  const s = L.s;
  const sp = (a: number, d: number, damping = 18) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 120, mass: 1 } });

  // ---- money (asserted every frame)
  const reserved = reservedSum(f);
  const paid = paidSum(f);
  const balance = ESSENTIALS - paid; // payments leave the Fund once...
  const reservedUnpaid = reserved - paid; // ...and stop counting as reserved: never deducted twice
  const remaining = balance - reservedUnpaid;
  if (paid > reserved) throw new Error(`paid before reserved at ${f}`);
  if (f >= 420) { assertEq(`reserved @${f}`, reserved, TOTAL); assertEq(`remaining @${f}`, remaining, 8000); }

  // ---- panel geometry
  const reorder = kk(f, REORDER, 30, ease.inOut);
  const slotY = (slot: number, split: number) => L.panel.y + L.headerH + slot * L.rowH + (slot >= 3 ? L.split * split : 0);
  const panelH = L.headerH + 5 * L.rowH + L.split * reorder + L.footerH + 26 * s * reorder;
  const panelT = sp(122, 22, 18);
  const morph = (i: number) => sp(126 + i * 6, 30, 20);
  const landed = OBLIGATIONS.reduce((acc, o, i) => acc + (morph(i) > 0.92 ? o.amt : 0), 0);
  const recede = kk(f, S6, 16, ease.inOut);

  // ---- background & camera
  const warm = kk(f, 140, 70, ease.inOut);
  const blueT = kk(f, BLUE, 16, ease.inOut);
  const cam = lerp(1.06, 1, kk(f, 0, 110, ease.soft)) * (1 + 0.012 * kk(f, 130, 640, ease.soft));

  // ---- rail
  const R = [[130, 276], [290, 430], [PERMISSION, 466], [470, 556], [APPROVAL_AT, DONE], [SENT, 790]];
  const act = R.map(([a, d]) => (f >= a && f < d ? 1 : 0));
  const done = R.map(([, d]) => (f >= d ? 1 : 0));

  // ---- S5 / S6 cards
  const amber = kk(f, AMBER_AT, 10) * (1 - 0.4 * kk(f, SENT, 14));
  const priceT = sp(CARD_AT, 22, 18) * (1 - kk(f, SENT + 4, 12, ease.in));
  const apprT = sp(APPROVAL_AT, 22, 18);
  const pick = kk(f, PICK, 8);
  const press = Math.sin(Math.PI * kk(f, PICK + 2, 10));
  const doneT = kk(f, DONE, 12);
  const s5Clear = kk(f, 600, 16); // lower zone clears for the decision
  const fundBack = kk(f, S6 + 8, 16, ease.out);
  const fundBox = lerpBox(L.fund, L.fundEnd, fundBack);

  const headlines = [
    { text: "Bills. Renewals. Due dates.", inAt: 8, outAt: 60, size: L.head.size, accent: [] as string[] },
    { text: "Every single month.", inAt: 64, outAt: 114, size: L.head.size, accent: [] },
    { text: "One coordinated financial plan.", inAt: 168, outAt: 262, size: L.head.size, accent: [] },
    { text: "Money set aside. | Before it's needed.", inAt: 292, outAt: 444, size: L.head.size, accent: [] },
    { text: "Authorized. Initiated. | Confirmed.", inAt: 470, outAt: 596, size: L.head.size, accent: [] },
    { text: "Routine work, coordinated. | Important decisions, yours.", inAt: 748, outAt: 798, size: L.head.small, accent: ["yours"] },
  ];

  return (
    <AbsoluteFill style={{ background: K.porcelain, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 55% at 80% 12%, rgba(145,121,203,0.12), transparent 70%), radial-gradient(55% 45% at 10% 95%, rgba(145,121,203,0.08), transparent 70%)" }} />
      <AbsoluteFill style={{ opacity: warm * 0.85, background: "linear-gradient(170deg, #FAF6F3 0%, #F6F1F2 55%, #F2ECF4 100%)" }} />
      <AbsoluteFill style={{ opacity: blueT, background: K.blue }}>
        <AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.40), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.22), transparent 70%)" }} />
      </AbsoluteFill>

      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 45%", opacity: 1 - kk(f, BLUE + 4, 12) }}>
        {/* the panel recedes in S6 */}
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 - 0.08 * recede})`, transformOrigin: `${L.panel.x + L.panel.w / 2}px ${L.panel.y + panelH / 2}px`, opacity: 1 - recede }}>
          {f >= 118 ? <MonthlyObligationsPanel b={{ ...L.panel, h: panelH }} s={s} t={panelT} total={landed} paid={paid} upcoming={reservedUnpaid} splitT={reorder} dividerY={slotY(3, 1) - L.split} headerH={L.headerH} footerH={L.footerH + 26 * s * reorder} /> : null}

          <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {OBLIGATIONS.map((o, i) => {
              const mid = slotY(i, 0) + L.rowH / 2;
              const d = L.fundPath(i, mid);
              return (
                <g key={o.id} opacity={1 - kk(f, 452, 16)}>
                  <ConnectionPath id={`fp${i}`} d={d} draw={kk(f, pathAt(i), 14)} color={K.blue} frame={f} />
                  <FlowParticle d={d} k={kk(f, pathAt(i) + 10, 16, ease.inOut)} color={K.blue} r={6} />
                </g>
              );
            })}
            {L.recPath
              ? Object.entries(PAY).map(([i, p], k) => {
                  const d = L.recPath!(k, slotY(+i, 0) + L.rowH / 2);
                  return <g key={i} opacity={1 - kk(f, REORDER - 4, 10)}><ConnectionPath id={`rc${i}`} d={d} draw={kk(f, p.conf, 10)} color={K.emerald} frame={f} width={2} /></g>;
                })
              : null}
          </svg>

          {OBLIGATIONS.map((o, i) => {
            const m = morph(i);
            const enter = sp(4 + i * 9, 16, 16);
            const nb = L.notif[i];
            const dx = [-1, 1, -1, 1, 0][i] * 46, dy = [0, -1, 1, 0, 1][i] * 40;
            const from = { ...nb, x: nb.x + dx * (1 - enter), y: nb.y + dy * (1 - enter) };
            const y = lerp(slotY(i, reorder), slotY(NEW_SLOT[i], reorder), reorder);
            const row = { x: L.rowX, y: y + L.rowGap / 2, w: L.rowW, h: L.rowH - L.rowGap };
            const [st, since] = statusOf(i, f);
            return (
              <RecurringObligationCard key={o.id} o={o} b={lerpBox(from, row, m)} s={s} m={m} status={st} statusT={kk(f, since, 10)} frame={f} amber={i === 4 ? amber : 0} paidT={PAY[i] ? kk(f, PAY[i].conf, 12) : 0} dot={i === 0 || i === 1 || i === 3} enter={enter} />
            );
          })}
        </div>

        {/* calendar */}
        {f >= 150 && f < 470 ? (
          <CalendarIndicator b={lerpBox(L.cal, L.cal3, kk(f, 276, 24, ease.inOut))} s={s * 0.92} t={sp(152, 20)} days={OBLIGATIONS.map((o) => o.day)} lit={OBLIGATIONS.map((o) => kk(f, 176 + [0, 2, 1, 3, 4][OBLIGATIONS.indexOf(o)] * 12, 10))} opacity={1 - kk(f, 452, 14)} />
        ) : null}

        {/* Essentials Fund */}
        {f >= 278 ? <ReserveBalanceCard b={fundBox} s={s} t={sp(280, 22)} balance={balance} reserved={reservedUnpaid} remaining={remaining} paid={paid} paidT={kk(f, 518, 12)} opacity={(f < S6 + 8 ? 1 - s5Clear : fundBack) * (1 - kk(f, BLUE + 2, 8))} /> : null}

        {/* receipts */}
        {Object.entries(PAY).map(([i, p], k) =>
          f >= p.conf + 4 ? <PaymentConfirmation key={i} b={L.rec[k]} s={s * 0.95} t={sp(p.conf + 6, 18)} name={OBLIGATIONS[+i].name} amt={OBLIGATIONS[+i].amt} ref={p.ref} date={p.date} opacity={1 - s5Clear} /> : null,
        )}

        {f >= PERMISSION ? <PermissionIndicator x={L.perm.x} y={L.perm.y} s={s} t={kk(f, PERMISSION, 12) * (1 - kk(f, 600, 12))} /> : null}

        {/* S5 decision */}
        {f >= CARD_AT ? <SubscriptionPriceChange b={L.price} s={s} t={priceT} /> : null}
        {f >= APPROVAL_AT ? <ApprovalRequestCard b={L.appr} s={s} t={apprT} pick={pick} press={press} done={doneT} opacity={1 - recede} /> : null}

        <WorkflowProgress x={L.rail.x} y={L.rail.y} w={L.rail.w} s={s * (L.v ? 0.95 : 1)} vertical={L.rail.vertical} act={act} done={done} opacity={kk(f, 124, 14) * (1 - recede)} />
      </AbsoluteFill>

      {headlines.map((h) =>
        f >= h.inAt - 1 && f < h.outAt + 18 ? (
          <div key={h.text} style={{ position: "absolute", left: L.head.x, top: L.head.y }}>
            <ClipHeadline frame={f} fps={fps} text={h.text} inAt={h.inAt} outAt={h.outAt} size={h.size} width={L.head.w} color={K.charcoal} accent={h.accent} accentColor={K.blue} />
          </div>
        ) : null,
      )}

      {f >= BLUE ? <BrandEndCard frame={f} at={BRAND} s={L.brandS} vert={L.v} tagline="Bills without the work." /> : null}
      <BillsDisclosure W={L.W} y={L.disclosureY} s={L.v ? 1.15 : 1} dark={blueT > 0.5} />
      {void AMBER}
    </AbsoluteFill>
  );
};

/** 15-second edit: the master timeline re-timed; every state and figure is the master's. */
const CUT: { at: number; from: number; to: number }[] = [
  { at: 0, from: 14, to: 112 },
  { at: 62, from: 130, to: 262 },
  { at: 122, from: 288, to: 440 },
  { at: 200, from: 452, to: 592 },
  { at: 262, from: 602, to: 796 },
  { at: 360, from: 806, to: 899 },
];
export const cutSource = (frame: number) => {
  for (let i = CUT.length - 1; i >= 0; i--) {
    const c = CUT[i];
    if (frame >= c.at) {
      const next = i < CUT.length - 1 ? CUT[i + 1].at : 450;
      return Math.min(c.to, Math.round(lerp(c.from, c.to, clamp01((frame - c.at) / Math.max(1, next - 1 - c.at)))));
    }
  }
  return 0;
};
export const BillsCut15: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = CUT.findIndex((c, i) => frame >= c.at && (i === CUT.length - 1 || frame < CUT[i + 1].at));
  const into = seg > 0 ? clamp01((frame - CUT[seg].at) / 4) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <BillsFilm frameOverride={CUT[seg - 1].to} /> : null}
      <AbsoluteFill style={{ opacity: into }}>
        <BillsFilm frameOverride={cutSource(frame)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
