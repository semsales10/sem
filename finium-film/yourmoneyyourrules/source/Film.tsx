import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { assertEq, clamp01, ease } from "../film/motion";
import { curveH } from "../purpose/components";
import {
  ApprovalRequest, AuditHistory, AuthorizationRule, BlockedActionIndicator, ClipHeadline, ConnectionPath, D, FiniumBrandEndCard, FlowParticle,
  IllustrativeExecutionReceipt, PermissionManifest, PolicyEvaluation, ProposedActionCard, ProtectedBalanceCard, RecipientNode, RulesDisclosure,
  SpendingLimit, type ActionState, type AuditRow, type Box, type Rule,
} from "./components";

/** FINIUM — Your money. Your rules. 28 s · 840 frames. Illustrative concept; integer cents. */
export const LIMIT = 15000; // groceries: up to $150 per order — the one ceiling used everywhere
export const RESERVE = 100000; // emergency reserve: protect $1,000
export const RULES: Rule[] = [
  { key: "groceries", label: "Groceries", value: "Up to $150 per order", icon: "cart" },
  { key: "reserve", label: "Emergency reserve", value: "Protect $1,000", icon: "wallet" },
  { key: "subs", label: "New subscriptions", value: "Ask first", icon: "refresh" },
  { key: "auto", label: "Automation", value: "Enabled", icon: "sparkle", toggle: true },
];
type Action = { id: string; title: string; amt: number; kind: "purchase" | "subscription"; amount: string };
export const ACTIONS: Action[] = [
  { id: "A1", title: "Grocery purchase", amt: 12460, kind: "purchase", amount: "$124.60" },
  { id: "A2", title: "Grocery purchase", amt: 18500, kind: "purchase", amount: "$185.00" },
  { id: "A3", title: "New subscription", amt: 1299, kind: "subscription", amount: "$12.99/month" },
];
/** The illustrative policy. Visuals and the activity record both read from this; nothing is hand-set. */
export const evaluate = (a: Action): "authorized" | "blocked" | "approval" => (a.kind === "subscription" ? "approval" : a.amt > LIMIT ? "blocked" : "authorized");
const DECISION = "decline" as const; // the simulated user decision for A3 — Approve is never chosen
const OUTCOME = ACTIONS.map(evaluate);
if (OUTCOME.join() !== "authorized,blocked,approval") throw new Error("policy outcomes changed");
const AUDIT: AuditRow[] = ACTIONS.map((a, i) =>
  OUTCOME[i] === "authorized" ? { title: `${a.title} — ${a.amount}`, amount: a.amount, outcome: "Authorized and completed (illustrative)", color: D.emerald, kind: "check" as const }
  : OUTCOME[i] === "blocked" ? { title: `${a.title} — ${a.amount}`, amount: a.amount, outcome: "Blocked. No money moved.", color: D.red, kind: "x" as const }
  : { title: `${a.title} — ${a.amount}`, amount: a.amount, outcome: DECISION === "decline" ? "Declined. Not authorized." : "Approved", color: D.slate, kind: "x" as const },
).map((r) => ({ ...r, title: r.title.split(" — ")[0] }));
// money that actually moved in the illustration: only the authorized action; the reserve is never touched
export const MOVED = ACTIONS.reduce((s, a, i) => s + (OUTCOME[i] === "authorized" ? a.amt : 0), 0);
assertEq("moved", MOVED, 12460);

// ---------------------------------------------------------------- timeline
const T1 = { card: 152, query: 168, eval: 182, checks: [198, 210, 222, 234], auth: 246, exec: 260, done: 280, receipt: 282 };
const T2 = { card: 318, query: 330, eval: 340, checks: [356, 384, 396], pre: 360, fail: 384, blocked: 396, ind: 400 };
const T3 = { card: 500, query: 512, pending: 530, pre: 532, appr: 544, pick: 606, done: 622, retract: 616, declined: 624 };
if (!(T1.auth < T1.exec && T1.exec < T1.done)) throw new Error("authorization must precede execution");
if (!(T2.fail <= T2.blocked)) throw new Error("block must precede any execution");
const S5 = 660, S6 = 744, BLUE = 748, BRAND = 754;

const kk = (f: number, a: number, d: number, e: (x: number) => number = ease.out) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const stateAt = (f: number, seq: [number, ActionState][]): [ActionState, number] => { let c: [ActionState, number] = [seq[0][1], seq[0][0]]; for (const x of seq) if (f >= x[0]) c = [x[1], x[0]]; return c; };

const layout = (v: boolean) => {
  if (v) {
    const s = 1.35, W = 1080, H = 1920;
    const man: Box = { x: 60, y: 330, w: 960, h: 113 + 4 * 90 + 16 };
    const rule = (i: number): Box => ({ x: 72, y: man.y + 113 + 6 + i * 90, w: 936, h: 86 });
    const action: Box = { x: 60, y: 870, w: 620, h: 228 };
    const gateX = 712, payY = 984;
    return {
      v, s, W, H, man, rule, action, gateX, payY,
      recip: { x: 752, y: 924, w: 268, h: 122 },
      eval: { x: 60, y: 1130, w: 960, h: 470 }, slot3: { x: 60, y: 1626, w: 960, h: 172 }, appr: { x: 60, y: 1130, w: 960, h: 480 },
      audit: { x: 60, y: 870, w: 960, h: 64 * s + 3 * 120 }, auditRowH: 120, reserve: { x: 60, y: 1350, w: 960, h: 156 },
      head: { x: 80, y: 120, w: 920, size: 76, small: 58 },
      query: (ri: number) => { const r = rule(ri), m = r.y + r.h / 2, x = 1036 + ri * 8; return `M ${action.x + action.w} ${action.y + 40} H ${x - 12} Q ${x} ${action.y + 40} ${x} ${action.y + 28} V ${m + 12} Q ${x} ${m} ${x - 12} ${m} H ${man.x + man.w}`; },
      pre: `M ${action.x + action.w} ${payY} H ${gateX}`,
      post: `M ${gateX} ${payY} C ${gateX + 20} ${payY}, 732 985, 752 985`,
      auditLink: (row: number, ri: number, y: number) => { const r = rule(ri), m = r.y + r.h / 2, x = 26 + row * 9; return `M 60 ${y} H ${x + 12} Q ${x} ${y} ${x} ${y - 12} V ${m + 12} Q ${x} ${m} ${x + 12} ${m} H 72`; },
      disclosureY: H - 96, brandS: 1.12, centre: { x: 540, y: 900 }, recipS: 0.85,
    };
  }
  const s = 1.08, W = 1920, H = 1080;
  const man: Box = { x: 100, y: 300, w: 720, h: 91 + 4 * 82 + 16 };
  const rule = (i: number): Box => ({ x: 110, y: man.y + 91 + 6 + i * 82, w: 700, h: 78 });
  const action: Box = { x: 930, y: 120, w: 520, h: 190 };
  const gateX = 1500, payY = 215;
  return {
    v, s, W, H, man, rule, action, gateX, payY,
    recip: { x: 1550, y: 155, w: 300, h: 120 },
    eval: { x: 930, y: 350, w: 920, h: 380 }, slot3: { x: 930, y: 760, w: 920, h: 140 }, appr: { x: 930, y: 350, w: 920, h: 400 },
    audit: { x: 930, y: 150, w: 920, h: 64 * s + 3 * 104 }, auditRowH: 104, reserve: { x: 930, y: 580, w: 920, h: 130 },
    head: { x: 100, y: 84, w: 800, size: 52, small: 50 },
    query: (ri: number) => { const r = rule(ri); return curveH({ x: action.x, y: action.y + 90 }, { x: man.x + man.w, y: r.y + r.h / 2 }); },
    pre: `M ${action.x + action.w} ${payY} H ${gateX}`,
    post: `M ${gateX} ${payY} C ${gateX + 25} ${payY}, 1525 215, 1550 215`,
    auditLink: (_row: number, ri: number, y: number) => { const r = rule(ri); return curveH({ x: 930, y }, { x: man.x + man.w, y: r.y + r.h / 2 }); },
    disclosureY: H - 50, brandS: 1, centre: { x: 960, y: 520 }, recipS: 1,
  };
};

export const RulesFilm: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const now = useCurrentFrame();
  const f = frameOverride ?? now;
  const { fps, width, height } = useVideoConfig();
  const L = layout(height > width);
  const s = L.s;
  const sp = (a: number, d: number, damping = 18) => spring({ frame: f - a, fps, durationInFrames: d, config: { damping, stiffness: 120, mass: 1 } });

  const conv = kk(f, S6, 20, ease.inOut);
  const blueT = kk(f, BLUE, 16, ease.inOut);
  // directional camera: settle in, lean toward the action lane, return for the record
  const lean = kk(f, 150, 40, ease.inOut) * (1 - kk(f, S5, 30, ease.inOut));
  const cam = { x: L.v ? 0 : -18 * lean, y: L.v ? -24 * lean : 0, z: lerp(1.04, 1, kk(f, 0, 120, ease.soft)) };

  // which action is on stage
  const a1 = kk(f, T1.card, 1) * (1 - kk(f, 298, 14));
  const a2 = kk(f, T2.card, 1) * (1 - kk(f, 478, 14));
  const a3 = kk(f, T3.card, 1) * (1 - kk(f, S5, 14));
  const act = f < 312 ? 0 : f < 492 ? 1 : 2;
  const on = [a1, a2, a3][act];
  const T = [T1, T2, T3][act];

  const st: [ActionState, number] =
    act === 0 ? stateAt(f, [[T1.card, "proposed"], [192, "checking"], [T1.auth, "authorized"], [T1.exec, "executing"], [T1.done, "completed"]])
    : act === 1 ? stateAt(f, [[T2.card, "proposed"], [344, "checking"], [T2.blocked, "blocked"]])
    : stateAt(f, [[T3.card, "proposed"], [T3.pending, "pending"], [T3.declined, "declined"]]);
  const A = ACTIONS[act];
  const outcome = OUTCOME[act];

  // rule highlight while checked
  const mark = (ri: number) => {
    if (act === 0 && (ri === 0 || ri === 1)) return { color: D.emerald, t: kk(f, ri === 0 ? 184 : 232, 8) * a1 };
    if (act === 1 && ri === 0) return { color: f >= T2.fail ? D.red : D.lav, t: kk(f, 342, 8) * a2 };
    if (act === 2 && ri === 2) return { color: D.amber, t: kk(f, 526, 8) * a3 };
    return undefined;
  };
  const queryRule = act === 2 ? 2 : 0;

  // payment path
  const preDraw = act === 0 ? kk(f, T1.auth, 8) : act === 1 ? kk(f, T2.pre, 12) : kk(f, T3.pre, 12) * (1 - kk(f, T3.retract, 18, ease.inOut));
  const postDraw = act === 0 && outcome === "authorized" ? kk(f, T1.exec - 4, 8) : 0; // only an authorized action can draw past the boundary
  const execK = act === 0 ? kk(f, T1.exec, 20, ease.inOut) : 0;
  const failK = act === 1 ? kk(f, 372, 12, ease.inOut) : 0;
  const burst = act === 1 ? kk(f, T2.fail, 18) : 0;
  const gateColor = act === 1 && f >= T2.fail ? D.red : act === 2 && f >= T3.pending && f < T3.declined ? D.amber : act === 0 && f >= T1.auth ? D.blue : "rgba(255,255,255,0.35)";

  const checks =
    act === 0
      ? [
          { label: "Permitted category", detail: "Groceries", at: T1.checks[0], pass: true },
          { label: "Spending limit", detail: "$150.00", at: T1.checks[1], pass: A.amt <= LIMIT },
          { label: "Proposed amount", detail: "$124.60", at: T1.checks[2], pass: true },
          { label: "Protected balance", detail: "Unaffected", at: T1.checks[3], pass: true },
        ]
      : [
          { label: "Permitted category", detail: "Passed", at: T2.checks[0], pass: true },
          { label: "Spending limit", detail: "Exceeded", at: T2.checks[1], pass: A.amt <= LIMIT },
          { label: "Execution", detail: "Blocked", at: T2.checks[2], pass: false },
        ];

  const headlines = [
    { text: "You decide what | automation can do.", inAt: 70, outAt: 144, size: L.head.size, accentAt: [] as number[] },
    { text: "Within your rules.", inAt: 250, outAt: 296, size: L.head.size, accentAt: [] },
    { text: "Intelligent enough to act. | Designed to know when to stop.", inAt: 410, outAt: 474, size: L.head.small, accentAt: [] },
    { text: "The final decision | stays with you.", inAt: 612, outAt: 656, size: L.head.size, accentAt: [] },
    { text: "Your money. | Your rules.", inAt: 680, outAt: 742, size: L.head.size * 1.1, accentAt: [3, 4] },
  ];

  const toCentre = (b: Box) => ({ transform: `translate(${(L.centre.x - (b.x + b.w / 2)) * conv}px,${(L.centre.y - (b.y + b.h / 2)) * conv}px) scale(${1 - 0.4 * conv})`, transformOrigin: `${b.x + b.w / 2}px ${b.y + b.h / 2}px`, opacity: 1 - conv } as React.CSSProperties);
  const auditRowY = (i: number) => L.audit.y + 64 * s + i * L.auditRowH + L.auditRowH / 2;

  return (
    <AbsoluteFill style={{ background: D.navy, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(60% 45% at 22% 10%, rgba(91,124,255,0.16), transparent 70%), radial-gradient(55% 45% at 90% 95%, rgba(184,167,245,0.10), transparent 70%)" }} />
      <AbsoluteFill style={{ opacity: blueT, background: "#4268FF" }}>
        <AbsoluteFill style={{ background: "radial-gradient(60% 55% at 72% 18%, rgba(184,167,245,0.40), transparent 70%), radial-gradient(55% 50% at 18% 88%, rgba(16,19,33,0.22), transparent 70%)" }} />
      </AbsoluteFill>

      <AbsoluteFill style={{ transform: `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`, transformOrigin: "50% 40%", opacity: 1 - kk(f, BLUE + 4, 10) }}>
        {/* manifest */}
        <div style={toCentre(L.man)}>
          <PermissionManifest b={L.man} s={s} t={sp(6, 22)} markT={kk(f, 80, 14)} />
          {RULES.map((r, i) => <AuthorizationRule key={r.key} r={r} b={L.rule(i)} s={s} t={sp(22 + i * 14, 20, 20)} mark={mark(i)} />)}
        </div>

        <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - conv }}>
          {/* boundary line: joins the rules into one manifest */}
          {(() => {
            const r0 = L.rule(0), r3 = L.rule(3), x = r0.x + 20 * s + 21 * s;
            const spine = `M ${x} ${r0.y + r0.h / 2 + 22 * s} V ${r3.y + r3.h / 2 - 22 * s}`;
            const m = L.man, rr = 28 * s;
            const outline = `M ${m.x + rr} ${m.y - 8} H ${m.x + m.w - rr} Q ${m.x + m.w + 8} ${m.y - 8} ${m.x + m.w + 8} ${m.y + rr} V ${m.y + m.h - rr} Q ${m.x + m.w + 8} ${m.y + m.h + 8} ${m.x + m.w - rr} ${m.y + m.h + 8} H ${m.x + rr} Q ${m.x - 8} ${m.y + m.h + 8} ${m.x - 8} ${m.y + m.h - rr} V ${m.y + rr} Q ${m.x - 8} ${m.y - 8} ${m.x + rr} ${m.y - 8}`;
            return (
              <g>
                <ConnectionPath id="spine" d={spine} draw={kk(f, 50, 40, ease.inOut)} color={D.lav} frame={f} width={2} />
                <ConnectionPath id="outline" d={outline} draw={kk(f, 56, 60, ease.inOut)} color={D.lav} frame={f} width={1.6} opacity={0.8} />
              </g>
            );
          })()}

          {/* action ↔ manifest: the action is checked against your rules */}
          {on > 0 && f >= T.card + 10 ? (
            <g opacity={on}>
              <ConnectionPath id={`q${act}`} d={L.query(queryRule)} draw={kk(f, T.query, 14)} color={act === 2 ? D.amber : D.lav} frame={f} width={2} />
              <FlowParticle d={L.query(queryRule)} k={kk(f, T.query + 4, 16, ease.inOut)} color={act === 2 ? D.amber : D.lav} r={5} />
            </g>
          ) : null}

          {/* the boundary between proposing and moving money */}
          {on > 0 ? (
            <g opacity={on}>
              <line x1={L.gateX} y1={L.payY - 60} x2={L.gateX} y2={L.payY + 60} stroke={gateColor} strokeWidth={3} strokeLinecap="round" />
              <ConnectionPath id={`pre${act}`} d={L.pre} draw={preDraw} color={act === 1 ? D.red : act === 2 ? D.amber : D.blue} frame={f} width={3} />
              <ConnectionPath id={`post${act}`} d={L.post} draw={postDraw} color={D.emerald} frame={f} width={3} />
              {act === 0 && execK > 0 && execK < 1 ? <FlowParticle d={`${L.pre} ${L.post.replace(/^M [^C]+/, "L " + L.gateX + " " + L.payY + " ")}`} k={execK} color={D.emerald} r={7} /> : null}
              {act === 1 && failK > 0 && f < T2.fail ? <FlowParticle d={L.pre} k={failK * 0.98} color={D.red} r={7} /> : null}
              {act === 1 && burst > 0 && burst < 1 ? <circle cx={L.gateX} cy={L.payY} r={8 + 30 * burst} fill="none" stroke={D.red} strokeWidth={3 * (1 - burst)} opacity={1 - burst} /> : null}
              {act === 2 && f >= T3.pre + 12 && f < T3.retract ? <circle cx={L.gateX} cy={L.payY} r={9 + 3 * Math.sin((f - T3.pre) / 6)} fill={D.amber} opacity={0.85} /> : null}
            </g>
          ) : null}

          {/* audit relationships: each record traces back to the rule it was checked against */}
          {f >= S5 ? [0, 0, 2].map((ri, row) => <ConnectionPath key={row} id={`al${row}`} d={L.auditLink(row, ri, auditRowY(row))} draw={kk(f, 700 + row * 6, 16)} color={AUDIT[row].color} frame={f} width={1.6} opacity={0.75} />) : null}
          {f >= S5 ? <ConnectionPath id="alr" d={L.auditLink(3, 1, L.reserve.y + L.reserve.h / 2)} draw={kk(f, 720, 16)} color={D.lav} frame={f} width={1.6} opacity={0.75} /> : null}
        </svg>

        {/* stage */}
        {on > 0 ? (
          <>
            <ProposedActionCard b={L.action} s={s} t={sp(T.card, 20)} title={A.title} amount={A.amount} detail={act === 2 ? "Recurring · streaming service" : "Online grocery order"} icon={act === 2 ? "tv" : "cart"} st={st[0]} stT={kk(f, st[1], 10)} ring={act === 1 ? { color: "rgba(224,112,127,0.7)", t: kk(f, 392, 10) } : act === 2 ? { color: "rgba(226,167,90,0.6)", t: kk(f, T3.pending, 10) * (1 - kk(f, T3.declined, 10)) } : undefined} opacity={on} />
            <RecipientNode b={L.recip} s={s * L.recipS} t={sp(T.card + 4, 20)} lit={act === 0 ? kk(f, T1.done - 2, 8) : 0} label={act === 2 ? "Subscription provider" : "Grocery store"} sub={act === 0 && f >= T1.done ? "Received (illustrative)" : "Not reached"} opacity={on} />
          </>
        ) : null}
        {act < 2 && on > 0 ? (
          <PolicyEvaluation b={L.eval} s={s} t={sp(act === 0 ? T1.eval : T2.eval, 20)} frame={f} checks={checks} opacity={on}
            bar={<div style={{ margin: `${4 * s}px 0 ${8 * s}px` }}><SpendingLimit w={L.eval.w - 44 * s} s={s} value={A.amt} limit={LIMIT} max={20000} t={kk(f, act === 0 ? 200 : 352, act === 0 ? 26 : 32, ease.inOut)} /></div>} />
        ) : null}
        {act === 0 && f >= T1.receipt ? <IllustrativeExecutionReceipt b={L.slot3} s={s} t={sp(T1.receipt, 18)} opacity={a1} /> : null}
        {act === 1 && f >= T2.ind ? <BlockedActionIndicator b={L.slot3} s={s} t={sp(T2.ind, 18)} opacity={a2} /> : null}
        {act === 2 && f >= T3.appr ? <ApprovalRequest b={L.appr} s={s} t={sp(T3.appr, 22)} pick={kk(f, T3.pick, 8)} press={Math.sin(Math.PI * kk(f, T3.pick + 2, 10))} done={kk(f, T3.done, 12)} opacity={a3} /> : null}

        {/* S5 record + reserve */}
        {f >= S5 + 6 ? (
          <>
            <div style={toCentre(L.audit)}><AuditHistory b={L.audit} s={s} t={sp(S5 + 8, 20)} rows={AUDIT} rowT={[0, 1, 2].map((i) => kk(f, 676 + i * 8, 12))} rowH={L.auditRowH} /></div>
            <div style={toCentre(L.reserve)}><ProtectedBalanceCard b={L.reserve} s={s} t={sp(690, 20)} cents={RESERVE} /></div>
          </>
        ) : null}
      </AbsoluteFill>

      {headlines.map((h) =>
        f >= h.inAt - 1 && f < h.outAt + 18 ? (
          <div key={h.text} style={{ position: "absolute", left: L.head.x, top: L.head.y }}>
            <ClipHeadline frame={f} fps={fps} text={h.text} inAt={h.inAt} outAt={h.outAt} size={h.size} width={L.head.w} color={D.white} accentAt={h.accentAt} accentColor={D.lav} />
          </div>
        ) : null,
      )}

      {f >= BLUE ? <FiniumBrandEndCard frame={f} at={BRAND} s={L.brandS} vert={L.v} tagline="You earn. You spend. We handle the rest." /> : null}
      <RulesDisclosure W={L.W} y={L.disclosureY} s={L.v ? 1.12 : 1} />
    </AbsoluteFill>
  );
};

/** 15-second edit: the master timeline re-timed; outcomes and figures are the master's. */
const CUT: { at: number; from: number; to: number }[] = [
  { at: 0, from: 10, to: 140 },
  { at: 70, from: 156, to: 294 },
  { at: 150, from: 322, to: 472 },
  { at: 238, from: 502, to: 654 },
  { at: 326, from: 664, to: 742 },
  { at: 372, from: 750, to: 839 },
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
export const RulesCut15: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = CUT.findIndex((c, i) => frame >= c.at && (i === CUT.length - 1 || frame < CUT[i + 1].at));
  const into = seg > 0 ? clamp01((frame - CUT[seg].at) / 4) : 1;
  return (
    <AbsoluteFill>
      {into < 1 ? <RulesFilm frameOverride={CUT[seg - 1].to} /> : null}
      <AbsoluteFill style={{ opacity: into }}>
        <RulesFilm frameOverride={cutSource(frame)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
