/**
 * FINIUM — Financial Autopilot: the shared financial scenario and its event sequence.
 * One deterministic store; every displayed amount is derived from committed events. Integer cents.
 * Pure (no React): verified per rendered frame and by verify.ts across all 1,620 frames.
 */
export const PAYCHECK = 320000;
/** Same Your Funds structure as "Every Dollar Has a Purpose" (keys match src/purpose/Film.tsx FUNDS). */
export const FUND_PLAN = [
  { key: "ess", amt: 145000 },
  { key: "every", amt: 65000 },
  { key: "safe", amt: 35000 },
  { key: "goals", amt: 45000 },
  { key: "grow", amt: 30000 },
] as const;
export type FundKey = (typeof FUND_PLAN)[number]["key"];
export const SAFETY_MIN = 15000; // rule: maintain at least $150 in Safety

export const OBLIGATIONS = [
  { id: "OB-RENT", name: "Rent", amt: 105000, due: "Due Jun 1", icon: "house", receipt: "RNT-0601", t: { identified: 540, reserved: 556, permitted: 572, initiated: 590, confirmed: 616 } },
  { id: "OB-NET", name: "Internet", amt: 6500, due: "Due Jun 3", icon: "wifi", receipt: "NET-0603", t: { identified: 552, reserved: 568, permitted: 584, initiated: 606, confirmed: 640 } },
] as const;
export const SPEND = { id: "TX-GROC", name: "Groceries", amt: 8500, fund: "every" as FundKey, recorded: 790 };
export const REPAIR = { id: "EV-REPAIR", name: "Essential home repair", amt: 20000, fund: "safe" as FundKey, t: { proposed: 960, evaluated: 1010, approvalRequired: 1236, pick: 1290, approved: 1300, initiated: 1306, confirmed: 1330 } };
export const T = { incomeReceived: 330, allocStart: 380, allocStep: 16, allocDur: 22, reconciled: 1400 };
const COUNT = 16; // frames a committed change takes to count on screen

const ramp = (f: number, a: number, d: number) => Math.min(1, Math.max(0, (f - a) / d));
const part = (amt: number, k: number) => Math.round(amt * k);

export type Stage =
  | "idle" | "income_received" | "income_allocated" | "obligation_identified" | "funds_reserved" | "action_permitted" | "payment_initiated" | "payment_confirmed"
  | "spending_recorded" | "unexpected_expense_proposed" | "approval_required" | "approval_received" | "repair_payment_confirmed" | "financial_state_reconciled";
export const TRANSITIONS: { stage: Stage; at: number; note: string }[] = [
  { stage: "income_received", at: T.incomeReceived, note: "Paycheck $3,200 received" },
  { stage: "income_allocated", at: T.allocStart, note: "Allocated to five Funds by your approved priorities" },
  { stage: "obligation_identified", at: OBLIGATIONS[0].t.identified, note: "Rent $1,050 and Internet $65 identified" },
  { stage: "funds_reserved", at: OBLIGATIONS[0].t.reserved, note: "$1,115 reserved inside Essentials (not deducted)" },
  { stage: "action_permitted", at: OBLIGATIONS[0].t.permitted, note: "Recurring payments within your approved rules" },
  { stage: "payment_initiated", at: OBLIGATIONS[0].t.initiated, note: "Payments initiated" },
  { stage: "payment_confirmed", at: OBLIGATIONS[0].t.confirmed, note: "Rent then Internet confirmed; Essentials $1,450 → $335" },
  { stage: "spending_recorded", at: SPEND.recorded, note: "Recorded grocery purchase $85; Everyday $650 → $565" },
  { stage: "unexpected_expense_proposed", at: REPAIR.t.proposed, note: "Repair $200 proposed from Safety; nothing changes" },
  { stage: "approval_required", at: REPAIR.t.approvalRequired, note: "Ask-first rule: approval requested" },
  { stage: "approval_received", at: REPAIR.t.approved, note: "Simulated explicit approval" },
  { stage: "repair_payment_confirmed", at: REPAIR.t.confirmed, note: "Repair confirmed; Safety $350 → $150" },
  { stage: "financial_state_reconciled", at: T.reconciled, note: "$3,200 − $1,400 = $1,800 across Funds" },
];
export const stageAt = (f: number): Stage => TRANSITIONS.reduce<Stage>((s, t) => (f >= t.at ? t.stage : s), "idle");

export type Obl = "pending" | "identified" | "reserved" | "permitted" | "initiated" | "confirmed";
export const oblState = (i: number, f: number): Obl => {
  const t = OBLIGATIONS[i].t;
  return f >= t.confirmed ? "confirmed" : f >= t.initiated ? "initiated" : f >= t.permitted ? "permitted" : f >= t.reserved ? "reserved" : f >= t.identified ? "identified" : "pending";
};

export type State = {
  frame: number; stage: Stage;
  received: number; unallocated: number;
  funds: Record<FundKey, number>; // committed allocation remaining
  reservedUnpaid: number; // inside Essentials, not deducted
  paid: { rent: number; net: number; groceries: number; repair: number };
  spent: number;
  repairProposal: null | { amount: number; safetyAfter: number }; // never modifies committed state
  repairApproved: boolean;
};
export const stateAt = (f: number): State => {
  const received = f >= T.incomeReceived ? PAYCHECK : 0;
  const allocated = FUND_PLAN.map((p, i) => part(p.amt, ramp(f, T.allocStart + i * T.allocStep, T.allocDur)));
  // committed payments only count from their confirmed event
  const rent = part(OBLIGATIONS[0].amt, ramp(f, OBLIGATIONS[0].t.confirmed, COUNT));
  const net = part(OBLIGATIONS[1].amt, ramp(f, OBLIGATIONS[1].t.confirmed, COUNT));
  const groceries = part(SPEND.amt, ramp(f, SPEND.recorded, COUNT));
  const repair = part(REPAIR.amt, ramp(f, REPAIR.t.confirmed, COUNT));
  const reserved = OBLIGATIONS.reduce((s, o) => s + (f >= o.t.reserved ? o.amt : 0), 0);
  const paidEss = rent + net;
  const funds: Record<FundKey, number> = {
    ess: allocated[0] - paidEss,
    every: allocated[1] - groceries,
    safe: allocated[2] - repair,
    goals: allocated[3],
    grow: allocated[4],
  };
  return {
    frame: f, stage: stageAt(f), received,
    unallocated: received - allocated.reduce((a, b) => a + b, 0),
    funds,
    reservedUnpaid: reserved - OBLIGATIONS.reduce((s, o) => s + (f >= o.t.confirmed ? o.amt : 0), 0),
    paid: { rent, net, groceries, repair },
    spent: rent + net + groceries + repair,
    repairProposal: f >= REPAIR.t.proposed && f < REPAIR.t.confirmed ? { amount: REPAIR.amt, safetyAfter: FUND_PLAN[2].amt - REPAIR.amt } : null,
    repairApproved: f >= REPAIR.t.approved,
  };
};

export const verifyFrame = (s: State) => {
  const fail = (m: string) => { throw new Error(`[autopilot f${s.frame}] ${m}`); };
  const fundSum = Object.values(s.funds).reduce((a, b) => a + b, 0);
  if (s.received && fundSum + s.unallocated + s.spent !== s.received) fail(`does not reconcile: ${fundSum}+${s.unallocated}+${s.spent}`);
  if (!s.received && (fundSum || s.spent)) fail("money before income");
  if (s.reservedUnpaid < 0) fail("paid more than reserved");
  if (s.paid.repair > 0 && !s.repairApproved) fail("repair paid before approval");
  if (s.frame >= REPAIR.t.approved === false && s.paid.repair) fail("repair before approval");
  if (s.frame >= T.allocStart + 4 * T.allocStep + T.allocDur && s.funds.safe < SAFETY_MIN) fail("Safety below protected minimum");
  if (s.repairProposal && s.funds.safe !== FUND_PLAN[2].amt && s.frame > T.allocStart + 4 * T.allocStep + T.allocDur) fail("proposal modified Safety");
  if (s.frame >= 600 && (s.funds.goals !== 45000 || s.funds.grow !== 30000)) fail("Goals / Growth changed");
  if (s.paid.repair && (s.funds.ess !== 33500 || s.funds.every !== 56500)) fail("repair used another Fund");
};

// ---- acceptance at load
const eq = (l: string, a: number, b: number) => { if (a !== b) throw new Error(`${l}: ${a} !== ${b}`); };
eq("allocation sum", FUND_PLAN.reduce((s, p) => s + p.amt, 0), PAYCHECK);
eq("essential payments", OBLIGATIONS.reduce((s, o) => s + o.amt, 0), 111500);
const END = stateAt(1619);
eq("essentials", END.funds.ess, 33500);
eq("everyday", END.funds.every, 56500);
eq("safety", END.funds.safe, 15000);
eq("goals", END.funds.goals, 45000);
eq("growth", END.funds.grow, 30000);
eq("spent", END.spent, 140000);
eq("remaining", Object.values(END.funds).reduce((a, b) => a + b, 0), 180000);
eq("reconciliation", PAYCHECK - END.spent, 180000);
if (!(REPAIR.t.pick < REPAIR.t.approved && REPAIR.t.approved < REPAIR.t.initiated && REPAIR.t.initiated < REPAIR.t.confirmed)) throw new Error("approval order");
OBLIGATIONS.forEach((o) => { const t = o.t; if (!(t.identified < t.reserved && t.reserved < t.permitted && t.permitted < t.initiated && t.initiated < t.confirmed)) throw new Error(`${o.id} order`); });
