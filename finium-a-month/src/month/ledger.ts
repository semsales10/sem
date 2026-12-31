/**
 * "A Month with Finium": deterministic, illustrative household ledger.
 * Every figure on screen is derived from EVENTS below, in integer cents.
 * The module verifies itself at load time and throws on any discrepancy.
 */
export type Cents = number;
export const $ = (d: number): Cents => Math.round(d * 100);
export const sum = (xs: Cents[]) => xs.reduce((a, b) => a + b, 0);
export const fmt = (c: Cents, cents = false) => {
  const neg = c < 0; const a = Math.abs(Math.round(c)); const d = Math.floor(a / 100); const r = a % 100;
  return `${neg ? "−" : ""}$${d.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${cents ? "." + String(r).padStart(2, "0") : ""}`;
};

export type FundKey = "essentials" | "groceries" | "transport" | "debt" | "savings" | "children" | "spending" | "safety";
export const FUNDS: { key: FundKey; label: string; short: string; plan: Cents; hue: string; icon: string }[] = [
  { key: "essentials", label: "Essentials", short: "Essentials", plan: $(2800), hue: "#9179CB", icon: "home" },
  { key: "groceries", label: "Groceries", short: "Groceries", plan: $(650), hue: "#4268FF", icon: "cart" },
  { key: "transport", label: "Transportation", short: "Transport", plan: $(350), hue: "#6E8BEF", icon: "car" },
  { key: "debt", label: "Debt", short: "Debt", plan: $(450), hue: "#817B8C", icon: "card" },
  { key: "savings", label: "Savings", short: "Savings", plan: $(600), hue: "#5E9F8F", icon: "target" },
  { key: "children", label: "Children's future", short: "Children", plan: $(200), hue: "#B58ED8", icon: "leaf" },
  { key: "spending", label: "Spending", short: "Spending", plan: $(500), hue: "#5B7FE6", icon: "wallet" },
  { key: "safety", label: "Safety", short: "Safety", plan: $(450), hue: "#C98A4A", icon: "shield" },
];
export const INCOME_TOTAL: Cents = $(6000);
export const PLAN = Object.fromEntries(FUNDS.map((f) => [f.key, f.plan])) as Record<FundKey, Cents>;

/** First and second paycheck funding, by household priority. The second paycheck is never allocated before it arrives. */
export const PAY1: Record<FundKey, Cents> = { essentials: $(1800), groceries: $(325), transport: $(175), debt: $(225), savings: $(150), children: $(100), spending: 0, safety: $(225) };
export const PAY2: Record<FundKey, Cents> = Object.fromEntries(FUNDS.map((f) => [f.key, f.plan - PAY1[f.key]])) as Record<FundKey, Cents>;

/** Loan used to show that a payment is not all principal (illustrative: 6.9% APR, two payments a month). */
export const LOAN_START: Cents = $(12000);
const halfMonthInterest = (bal: Cents) => Math.round((bal * 0.069) / 24);

export type Kind = "income" | "bill" | "debt" | "purchase" | "repair" | "contribution" | "records";
export type Ev = {
  id: string; day: number; frame: number; kind: Kind; label: string; fund?: FundKey; amount: Cents;
  interest?: Cents; principal?: Cents;
};
/* frame = when the film shows the event completing (state changes animate over ~16 frames from there) */
const ev: Ev[] = [
  { id: "pay1", day: 1, frame: 150, kind: "income", label: "Paycheck", amount: $(3000) },
  { id: "housing", day: 1, frame: 282, kind: "bill", label: "Housing payment", fund: "essentials", amount: $(1650) },
  { id: "subs", day: 5, frame: 290, kind: "bill", label: "Subscriptions", fund: "essentials", amount: $(98) },
  { id: "debt1", day: 7, frame: 298, kind: "debt", label: "Loan payment", fund: "debt", amount: $(225) },
  { id: "pay2", day: 15, frame: 205, kind: "income", label: "Paycheck", amount: $(3000) },
  { id: "utilities", day: 16, frame: 318, kind: "bill", label: "Utilities", fund: "essentials", amount: $(395) },
  { id: "insurance", day: 17, frame: 334, kind: "bill", label: "Insurance", fund: "essentials", amount: $(485) },
  { id: "phone", day: 18, frame: 350, kind: "bill", label: "Phone & internet", fund: "essentials", amount: $(172) },
  { id: "debt2", day: 18, frame: 358, kind: "debt", label: "Loan payment", fund: "debt", amount: $(225) },
  { id: "grocery", day: 19, frame: 515, kind: "purchase", label: "Weekly groceries", fund: "groceries", amount: $(83) },
  { id: "repair", day: 21, frame: 650, kind: "repair", label: "Vehicle repair", fund: "safety", amount: $(300) },
  { id: "children", day: 25, frame: 718, kind: "contribution", label: "Children's future", fund: "children", amount: $(200) },
  { id: "savings", day: 30, frame: 738, kind: "contribution", label: "Savings goals", fund: "savings", amount: $(600) },
  { id: "records", day: 30, frame: 755, kind: "records", label: "Monthly records", amount: 0 },
];
// interest / principal split for the two loan payments, from the running balance
{
  let bal = LOAN_START;
  for (const e of ev.filter((x) => x.kind === "debt").sort((a, b) => a.day - b.day)) {
    e.interest = halfMonthInterest(bal); e.principal = e.amount - e.interest; bal -= e.principal;
  }
}
export const EVENTS = ev.slice().sort((a, b) => a.day - b.day || a.frame - b.frame);
export const byId = (id: string) => EVENTS.find((e) => e.id === id)!;
export const BILLS = EVENTS.filter((e) => e.kind === "bill" || e.kind === "debt");
export const LOAN_END: Cents = LOAN_START - sum(EVENTS.filter((e) => e.kind === "debt").map((e) => e.principal!));

/** Ledger state after applying every event up to and including `day` (no animation). */
export const stateAtDay = (day: number) => {
  const funded = Object.fromEntries(FUNDS.map((f) => [f.key, 0])) as Record<FundKey, Cents>;
  const used = { ...funded }; let received = 0;
  for (const e of EVENTS) {
    if (e.day > day) continue;
    if (e.id === "pay1") { received += e.amount; for (const f of FUNDS) funded[f.key] += PAY1[f.key]; }
    else if (e.id === "pay2") { received += e.amount; for (const f of FUNDS) funded[f.key] += PAY2[f.key]; }
    else if (e.fund) used[e.fund] += e.amount;
  }
  const handled = sum(Object.values(used));
  return { funded, used, received, handled, remaining: received - handled };
};

// ------------------------------------------------------------------ outcomes (all derived)
export const BILLS_TOTAL = sum(EVENTS.filter((e) => e.kind === "bill").map((e) => e.amount));
export const DEBT_TOTAL = sum(EVENTS.filter((e) => e.kind === "debt").map((e) => e.amount));
export const GOALS_TOTAL = sum(EVENTS.filter((e) => e.kind === "contribution").map((e) => e.amount));
export const REPAIR = byId("repair").amount;
const END = stateAtDay(30);
export const SAFETY_LEFT = END.funded.safety - END.used.safety;
export const GROCERY_LEFT = END.funded.groceries - END.used.groceries;
export const OUTCOMES = [
  { value: BILLS_TOTAL + DEBT_TOTAL, label: "Recurring bills and debt payments handled" },
  { value: GOALS_TOTAL, label: "Contributed toward goals and children's futures" },
  { value: REPAIR, label: "Unexpected repair covered" },
  { value: SAFETY_LEFT, label: "Contingency funds remaining" },
];
export const RECONCILE = [
  { label: "Bills and recurring obligations", value: BILLS_TOTAL },
  { label: "Debt payments", value: DEBT_TOTAL },
  { label: "Groceries (allocated)", value: PLAN.groceries },
  { label: "Transportation (allocated)", value: PLAN.transport },
  { label: "Discretionary spending (allocated)", value: PLAN.spending },
  { label: "Savings", value: byId("savings").amount },
  { label: "Children's future", value: byId("children").amount },
  { label: "Unexpected repair", value: REPAIR },
  { label: "Remaining contingency", value: SAFETY_LEFT },
];

/** Illustrative long-term goals (contributions to date before this month; not returns). */
export const GOALS = {
  savings: { label: "Family savings goal", start: $(4200), target: $(12000) },
  children: { label: "Children's future", start: $(2400), target: $(10000) },
};
/** Monthly record, derived from the same events. */
const TXNS = EVENTS.filter((e) => e.kind !== "records");
export const RECORDS = [
  { label: "Transactions reconciled", value: String(TXNS.length) },
  { label: "Receipts matched", value: String(TXNS.filter((e) => e.kind === "purchase" || e.kind === "repair").length) },
  { label: "Bills and statements filed", value: String(TXNS.filter((e) => e.kind === "bill" || e.kind === "debt").length) },
];

// ------------------------------------------------------------------ verification (throws at load)
export const CHECKS: { label: string; pass: boolean; detail: string }[] = [];
const chk = (label: string, pass: boolean, detail: string) => { CHECKS.push({ label, pass, detail }); if (!pass) throw new Error(`Ledger check failed: ${label} (${detail})`); };
chk("Total income equals $6,000", sum(EVENTS.filter((e) => e.kind === "income").map((e) => e.amount)) === INCOME_TOTAL, fmt(INCOME_TOTAL));
chk("Planned monthly allocations equal $6,000", sum(FUNDS.map((f) => f.plan)) === INCOME_TOTAL, FUNDS.map((f) => `${f.short} ${fmt(f.plan)}`).join(" + "));
chk("First paycheck allocation equals $3,000", sum(Object.values(PAY1)) === $(3000), Object.entries(PAY1).filter(([, v]) => v).map(([k, v]) => `${k} ${fmt(v)}`).join(", "));
chk("Second paycheck allocation equals $3,000", sum(Object.values(PAY2)) === $(3000), Object.entries(PAY2).map(([k, v]) => `${k} ${fmt(v)}`).join(", "));
chk("Bills total $2,800 (= Essentials plan)", BILLS_TOTAL === $(2800) && BILLS_TOTAL === PLAN.essentials, BILLS.filter((b) => b.kind === "bill").map((b) => `${b.label} ${fmt(b.amount)}`).join(" + "));
chk("Debt payments total $450 (= Debt plan)", DEBT_TOTAL === $(450) && DEBT_TOTAL === PLAN.debt, "2 × $225");
chk("Bills and debt payments total $3,250", BILLS_TOTAL + DEBT_TOTAL === $(3250), fmt(BILLS_TOTAL + DEBT_TOTAL));
chk("Loan principal reduced by less than payments (interest shown)", LOAN_START - LOAN_END < DEBT_TOTAL, `principal ${fmt(LOAN_START - LOAN_END, true)} + interest ${fmt(DEBT_TOTAL - (LOAN_START - LOAN_END), true)} = ${fmt(DEBT_TOTAL, true)}`);
chk("Grocery purchase is inside the grocery allocation", byId("grocery").fund === "groceries" && byId("grocery").amount <= PLAN.groceries && GROCERY_LEFT === PLAN.groceries - byId("grocery").amount, `${fmt(byId("grocery").amount)} of ${fmt(PLAN.groceries)}; ${fmt(GROCERY_LEFT)} left`);
chk("Repair is paid from the contingency buffer", byId("repair").fund === "safety", "Safety fund");
chk("Remaining contingency equals $150", SAFETY_LEFT === $(150), `${fmt(PLAN.safety)} − ${fmt(REPAIR)} = ${fmt(SAFETY_LEFT)}`);
chk("Savings and children's contributions untouched by the repair", END.used.savings === PLAN.savings && END.used.children === PLAN.children, "full $600 and $200 contributed");
chk("Goal contributions equal $800", GOALS_TOTAL === $(800), "$600 + $200");
chk("Month-end reconciliation equals $6,000", sum(RECONCILE.map((r) => r.value)) === INCOME_TOTAL, RECONCILE.map((r) => fmt(r.value)).join(" + "));
chk("No duplicated transactions", new Set(EVENTS.map((e) => e.id)).size === EVENTS.length && new Set(EVENTS.map((e) => `${e.day}|${e.label}|${e.amount}`)).size === EVENTS.length, `${EVENTS.length} unique events`);
{
  // replay day by day: no fund may ever go negative, and nothing is spent before its money has arrived
  let neg = 0; let early = 0;
  for (let d = 1; d <= 30; d++) {
    const s = stateAtDay(d);
    for (const f of FUNDS) { if (s.funded[f.key] - s.used[f.key] < 0) neg++; }
    if (s.handled > s.received) early++;
  }
  chk("No negative balances on any day", neg === 0, "30 days × 8 funds replayed");
  chk("Nothing spent before income arrived", early === 0, "handled ≤ received every day");
}
chk("Second paycheck not allocated before Day 15", stateAtDay(14).received === $(3000) && sum(Object.values(stateAtDay(14).funded)) === $(3000), "Day 14 funded = $3,000");
