/** Every amount in the film is an integer number of cents. These figures are illustrative, not real transfers. */
export type Cents = number;
export const $c = (dollars: number): Cents => Math.round(dollars * 100);
export const sum = (xs: Cents[]) => xs.reduce((a, b) => a + b, 0);
export const fmt = (c: Cents, opts: { cents?: boolean } = {}) => {
  const neg = c < 0; const a = Math.abs(Math.round(c));
  const d = Math.floor(a / 100); const r = a % 100;
  const s = d.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg ? "−" : ""}$${s}${opts.cents === false ? "" : "." + r.toString().padStart(2, "0")}`;
};
/** Count toward a target in whole cents (no float drift; lands exactly on the target). */
export const countTo = (target: Cents, t: number) => Math.round(target * Math.min(1, Math.max(0, t)));
const check = (label: string, a: number, b: number) => {
  if (a !== b) throw new Error(`Arithmetic check failed: ${label}: ${a} !== ${b}`);
};

// ---- Scene 06: paycheck allocation
export const PAYCHECK: Cents = $c(3000);
export const ALLOC = [
  { key: "essentials", label: "Essentials", amount: $c(1500), hue: "#9179CB" },
  { key: "everyday", label: "Everyday spending", amount: $c(500), hue: "#5B7FE6" },
  { key: "safety", label: "Safety", amount: $c(400), hue: "#4E9C86" },
  { key: "goals", label: "Financial goals", amount: $c(350), hue: "#C98A4A" },
  { key: "debt", label: "Debt payments", amount: $c(250), hue: "#817B8C" },
] as const;
check("allocation total", sum(ALLOC.map((a) => a.amount)), PAYCHECK);

// ---- Scene 07: unexpected repair, proposed (not approved) adjustment
export const REPAIR: Cents = $c(300);
export const SAFETY_BEFORE: Cents = $c(400);
export const SAFETY_AFTER: Cents = SAFETY_BEFORE - REPAIR; // $100
export const RESERVE_MIN: Cents = $c(100); // user's protected-reserve rule (illustrative)
export const PROPOSAL_ALLOWED = SAFETY_AFTER >= RESERVE_MIN;
export const ALLOC_AFTER = [
  ...ALLOC.map((a) => ({ ...a, amount: a.key === "safety" ? SAFETY_AFTER : a.amount })),
  { key: "repair", label: "Repair", amount: REPAIR, hue: "#D9826B" },
];
check("safety after", SAFETY_AFTER, $c(100));
check("proposal total", sum(ALLOC_AFTER.map((a) => a.amount)), PAYCHECK);
check("others unchanged", sum(ALLOC_AFTER.filter((a) => !["safety", "repair"].includes(a.key)).map((a) => a.amount)), sum(ALLOC.filter((a) => a.key !== "safety").map((a) => a.amount)));
if (!PROPOSAL_ALLOWED) throw new Error("Scene 07 proposal must respect the protected reserve");

// ---- Scene 03 / 05 / 08 / 09 illustrative values
export const TAP_AMOUNT: Cents = $c(24.6);
export const ENERGY_BILL: Cents = $c(142.6);
export const RECEIPT_ITEMS: Cents[] = [320, 285, 410, 540, 890, 425, 195, 330, 675, 260, 380, 190, 940, 315];
export const RECEIPT_TOTAL: Cents = sum(RECEIPT_ITEMS); // printed on the reconstructed receipt texture
check("receipt total", RECEIPT_TOTAL, 6155);
export const SPEND_LIMIT: Cents = $c(500);
export const BIG_PURCHASE: Cents = $c(620);
export const NEEDS_APPROVAL = BIG_PURCHASE > SPEND_LIMIT;
if (!NEEDS_APPROVAL) throw new Error("Scene 09 action must exceed the limit");

// ---- Scene 04 dashboard (illustrative)
export const ACCOUNTS = [
  { label: "Everyday account", amount: $c(2486.15) },
  { label: "Savings", amount: $c(6120.0) },
  { label: "Investments", amount: $c(14382.4) },
];
export const SPEND_CATS = [
  { label: "Housing", amount: $c(1250) }, { label: "Groceries", amount: $c(412.3) }, { label: "Transport", amount: $c(186.5) },
  { label: "Utilities", amount: $c(142.6) }, { label: "Leisure", amount: $c(220.0) },
];
export const TXNS = [
  { label: "Grocery market", amount: -$c(61.55) }, { label: "Salary", amount: $c(3000) }, { label: "Energy bill", amount: -ENERGY_BILL },
  { label: "Coffee", amount: -$c(4.2) }, { label: "Streaming", amount: -$c(11.99) },
];
