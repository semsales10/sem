/** "Everything responds": the illustrative numbers on the phone, in integer cents. Verified at load time. */
export const INCOME_BEFORE = 420000;
export const INCOME_AFTER = 480000;
export const RAISE = INCOME_AFTER - INCOME_BEFORE;

export type Area = { key: string; label: string; sub: string; icon: string; add: number; before: number; after: number; target: number; unit: "goal" | "month" };
/** Where the extra $600 a month goes, per the household's own rules. Progress shows saved balances, not returns. */
export const AREAS: Area[] = [
  { key: "savings", label: "Emergency savings", sub: "Goal · 6 months of costs", icon: "shield", add: 20000, before: 1116000, after: 1136000, target: 1800000, unit: "goal" },
  { key: "retire", label: "Retirement", sub: "Monthly contribution", icon: "leaf", add: 15000, before: 45000, after: 60000, target: 90000, unit: "month" },
  { key: "home", label: "Household", sub: "Bills & responsibilities", icon: "home", add: 10000, before: 265000, after: 275000, target: 275000, unit: "month" },
  { key: "plan", label: "Home deposit", sub: "Long-term plan", icon: "target", add: 15000, before: 1840000, after: 1855000, target: 6000000, unit: "goal" },
];

export const fmt = (c: number, cents = false) => {
  const a = Math.abs(Math.round(c)); const d = Math.floor(a / 100); const r = a % 100;
  return `${c < 0 ? "−" : ""}$${d.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${cents ? "." + String(r).padStart(2, "0") : ""}`;
};

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const CHECKS: [string, boolean][] = [
  ["Raise = $600 a month", RAISE === 60000],
  ["Every area's increase adds up to the raise", sum(AREAS.map((a) => a.add)) === RAISE],
  ["Each area's after = before + increase", AREAS.every((a) => a.after === a.before + a.add)],
  ["No area exceeds its target", AREAS.every((a) => a.after <= a.target)],
];
for (const [l, ok] of CHECKS) if (!ok) throw new Error(`Plan check failed: ${l}`);
