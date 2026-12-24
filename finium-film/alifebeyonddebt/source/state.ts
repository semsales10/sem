/**
 * A Life Beyond Debt — the single financial state for the film. Integer cents; every displayed
 * figure is derived here. Pure (no React) so it can be verified frame-by-frame outside a render.
 * Illustrative only: no payoff dates, interest or confirmed payments are modelled, so balances never change.
 */
export type Debt = { id: string; name: string; balance: number; required: number; due: string; icon: "card" | "doc" };
export const DEBTS: Debt[] = [
  { id: "DEBT-CC", name: "Credit card", balance: 320000, required: 10000, due: "Due Jun 12", icon: "card" },
  { id: "DEBT-LOAN", name: "Personal loan", balance: 525000, required: 17000, due: "Due Jun 18", icon: "doc" },
];
export const AVAILABLE_ORIGINAL = 50000;
export const UNEXPECTED_EXPENSE = 15000;

export type Plan = { total: number; required: number; additional: number; parts: { id: string; amt: number }[] };
export const makePlan = (available: number): Plan => {
  const required = DEBTS.reduce((s, d) => s + d.required, 0); // required payments first, always
  if (available < required) throw new Error("plan cannot cover required payments");
  return { total: available, required, additional: available - required, parts: DEBTS.map((d) => ({ id: d.id, amt: d.required })) };
};
export const PLAN_ORIGINAL = makePlan(AVAILABLE_ORIGINAL);
export const PLAN_REVISED = makePlan(AVAILABLE_ORIGINAL - UNEXPECTED_EXPENSE);
export const TOTAL_DEBT = DEBTS.reduce((s, d) => s + d.balance, 0);

// ---- timeline (frames, 30 fps) ----
export const T = {
  plan: 150, segCC: 176, segLoan: 192, segAdd: 212, paths: 222,
  expense: 440, pulse: 462, highlight: 486, proposal: 500, shrink: 516, shrinkDur: 36,
  approval: 612, pick: 688, approve: 700, activate: 702, activateDur: 30, confirmed: 730,
};

const ramp = (f: number, a: number, d: number) => Math.min(1, Math.max(0, (f - a) / d));
const lerpC = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

export type FrameState = {
  frame: number;
  balances: number[]; // outstanding balances shown on screen
  confirmedPayments: number; // none are modelled in this illustration
  activeTotal: number; activeRequired: number; activeAdditional: number;
  proposalShown: boolean; proposalAdditional: number; proposalTotal: number;
  approved: boolean; activeIsRevised: boolean;
};
export const stateAt = (frame: number): FrameState => {
  const A = PLAN_ORIGINAL, B = PLAN_REVISED;
  const approved = frame >= T.approve;
  const act = approved ? ramp(frame, T.activate, T.activateDur) : 0; // the revised plan cannot move before approval
  const shrink = ramp(frame, T.shrink, T.shrinkDur);
  const activeAdditional = lerpC(A.additional, B.additional, act);
  const proposalAdditional = lerpC(A.additional, B.additional, shrink);
  return {
    frame,
    balances: DEBTS.map((d) => d.balance),
    confirmedPayments: 0,
    activeTotal: A.required + activeAdditional, activeRequired: A.required, activeAdditional,
    proposalShown: frame >= T.proposal, proposalAdditional, proposalTotal: A.required + proposalAdditional,
    approved, activeIsRevised: act >= 1,
  };
};

/** Throws on any violation; called for every rendered frame and by the frame-by-frame verifier. */
export const verifyFrame = (s: FrameState) => {
  const fail = (m: string) => { throw new Error(`[debt state f${s.frame}] ${m}`); };
  if (s.balances.reduce((a, b) => a + b, 0) !== TOTAL_DEBT) fail("balances changed");
  if (s.confirmedPayments !== 0) fail("unconfirmed payment reduced a balance");
  s.balances.forEach((b, i) => b !== DEBTS[i].balance && fail(`${DEBTS[i].id} balance changed`));
  if (s.activeRequired !== 27000) fail("required payments changed");
  if (s.activeTotal !== s.activeRequired + s.activeAdditional) fail("active plan does not sum");
  if (!s.approved && (s.activeTotal !== PLAN_ORIGINAL.total || s.activeAdditional !== PLAN_ORIGINAL.additional)) fail("revised plan active before approval");
  if (s.proposalTotal !== s.activeRequired + s.proposalAdditional) fail("proposal does not sum");
  if (s.activeAdditional < PLAN_REVISED.additional || s.activeAdditional > PLAN_ORIGINAL.additional) fail("additional out of range");
};

// ---- acceptance (load time) ----
const eq = (l: string, a: number, b: number) => { if (a !== b) throw new Error(`${l}: ${a} !== ${b}`); };
eq("3,200 + 5,250", DEBTS[0].balance + DEBTS[1].balance, 845000);
eq("total debt", TOTAL_DEBT, 845000);
eq("required", PLAN_ORIGINAL.required, 27000);
eq("original additional", PLAN_ORIGINAL.additional, 23000);
eq("revised total", PLAN_REVISED.total, 35000);
eq("revised additional", PLAN_REVISED.additional, 8000);
eq("difference", PLAN_ORIGINAL.total - PLAN_REVISED.total, 15000);
eq("additional reduced", PLAN_ORIGINAL.additional - PLAN_REVISED.additional, 15000);
eq("required unchanged", PLAN_ORIGINAL.required, PLAN_REVISED.required);
if (!(T.pick < T.approve && T.approve <= T.activate && T.proposal < T.approval)) throw new Error("approval ordering");
