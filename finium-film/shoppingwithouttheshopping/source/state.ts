/**
 * Shopping Without the Shopping — the single shopping scenario and its deterministic workflow.
 * Integer cents. Pure (no React) so it can be verified frame-by-frame outside a render. Fictional.
 */
export type Merchant = { id: string; name: string; items: number; tax: number; delivery: number; basketOk: boolean; deliveryOk: boolean };
export const SCENARIO = {
  instruction: "Find our weekly groceries. Keep it under $150.",
  category: "groceries",
  limit: 15000, // maximum authorized order amount
  allocation: 32000, // starting grocery allocation
  requiresApproval: true,
  basket: [
    { name: "Milk", qty: "2 × 1 gal" },
    { name: "Eggs", qty: "18 ct" },
    { name: "Bread", qty: "2 loaves" },
    { name: "Produce", qty: "Weekly mix" },
    { name: "Household staples", qty: "6 items" },
  ],
  // every total is the same assumed basket + tax + delivery
  merchants: [
    { id: "M-A", name: "Merchant A", items: 13240, tax: 880, delivery: 700, basketOk: true, deliveryOk: true },
    { id: "M-B", name: "Merchant B", items: 12480, tax: 830, delivery: 650, basketOk: true, deliveryOk: true },
    { id: "M-C", name: "Merchant C", items: 14080, tax: 940, delivery: 660, basketOk: true, deliveryOk: true },
  ] as Merchant[],
};
export const total = (m: Merchant) => m.items + m.tax + m.delivery;
export const eligible = (m: Merchant) => m.basketOk && m.deliveryOk && total(m) <= SCENARIO.limit;
export const ELIGIBLE = SCENARIO.merchants.filter(eligible);
/** The proposal is derived: the lowest total among eligible merchants only. */
export const SELECTED = ELIGIBLE.reduce((a, b) => (total(b) < total(a) ? b : a));
export const ORDER = total(SELECTED);
export const REMAINING = SCENARIO.allocation - ORDER;

export const STAGES = ["requested", "parsed", "compared", "proposed", "permission_checked", "awaiting_approval", "approved", "executed", "confirmed"] as const;
export type Stage = (typeof STAGES)[number];
/** Frame at which each stage begins (30 fps). */
export const AT: Record<Stage, number> = {
  requested: 0, parsed: 150, compared: 300, proposed: 430, permission_checked: 570, awaiting_approval: 590, approved: 722, executed: 742, confirmed: 762,
};
export const PICK = 710; // the simulated tap on "Approve order"
export const stageAt = (f: number): Stage => STAGES.reduce<Stage>((s, k) => (f >= AT[k] ? k : s), "requested");
export const reached = (f: number, k: Stage) => f >= AT[k];

export type FrameState = { frame: number; stage: Stage; allocation: number; projected: number | null; executionTarget: string | null; orderPlaced: boolean };
export const stateAt = (f: number): FrameState => {
  const stage = stageAt(f);
  const confirmedK = Math.min(1, Math.max(0, (f - AT.confirmed) / 20));
  return {
    frame: f,
    stage,
    // the current allocation only moves after the confirmed execution event
    allocation: reached(f, "confirmed") ? Math.round(SCENARIO.allocation - ORDER * confirmedK) : SCENARIO.allocation,
    projected: reached(f, "proposed") ? REMAINING : null,
    executionTarget: reached(f, "executed") ? SELECTED.id : null,
    orderPlaced: reached(f, "executed"),
  };
};
export const verifyFrame = (s: FrameState) => {
  const fail = (m: string) => { throw new Error(`[shop f${s.frame}] ${m}`); };
  if (!reached(s.frame, "confirmed") && s.allocation !== SCENARIO.allocation) fail("allocation decreased before confirmation");
  if (s.allocation < REMAINING || s.allocation > SCENARIO.allocation) fail("allocation out of range");
  if (s.orderPlaced && !reached(s.frame, "approved")) fail("order placed before approval");
  if (s.frame >= AT.awaiting_approval && s.frame < AT.approved && s.orderPlaced) fail("order placed while approval pending");
  if (s.executionTarget && !eligible(SCENARIO.merchants.find((m) => m.id === s.executionTarget)!)) fail("ineligible merchant in execution path");
  if (s.projected !== null && s.projected !== 18040) fail("projection wrong");
};

// ---- acceptance (load time)
const eq = (l: string, a: number | string, b: number | string) => { if (a !== b) throw new Error(`${l}: ${a} !== ${b}`); };
const [A, B, C] = SCENARIO.merchants;
eq("limit", SCENARIO.limit, 15000);
eq("A total", total(A), 14820);
eq("B total", total(B), 13960);
eq("C total", total(C), 15680);
eq("A eligible", eligible(A) ? 1 : 0, 1);
eq("B eligible", eligible(B) ? 1 : 0, 1);
eq("C ineligible", eligible(C) ? 1 : 0, 0);
eq("selected", SELECTED.id, "M-B");
eq("order", ORDER, 13960);
eq("allocation", SCENARIO.allocation, 32000);
eq("remaining", REMAINING, 18040);
STAGES.forEach((k, i) => { if (i && AT[k] <= AT[STAGES[i - 1]]) throw new Error(`stage order ${k}`); });
if (!(PICK < AT.approved && AT.approved < AT.executed && AT.executed < AT.confirmed)) throw new Error("approval must precede execution");
