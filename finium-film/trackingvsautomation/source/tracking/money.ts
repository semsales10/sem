/**
 * Tracking vs. Automating — all money is integer cents. Pure TypeScript (no React), so it can be tested on its own.
 * Every figure is illustrative; nothing here represents live money movement.
 */
export type Cents = number;
const assertCents = (c: Cents, what: string) => { if (!Number.isInteger(c) || c < 0) throw new Error(`${what} must be non-negative integer cents, got ${c}`); };

export const PAYCHECK: Cents = 180000;

export type Purpose = { key: "essentials" | "savings" | "debt" | "spending"; label: string; cents: Cents; rule: string; icon: "home" | "piggy" | "card" | "cart" };
export const ALLOCATIONS: Purpose[] = [
  { key: "essentials", label: "Essentials", cents: 90000, rule: "Essentials first.", icon: "home" },
  { key: "savings", label: "Savings", cents: 35000, rule: "Fund savings.", icon: "piggy" },
  { key: "debt", label: "Debt payments", cents: 30000, rule: "Prepare scheduled debt funding.", icon: "card" },
  { key: "spending", label: "Spending", cents: 25000, rule: "Allocate remaining spending.", icon: "cart" },
];

/** Allocated cents for one purpose at progress p ∈ [0,1]. Integer, monotonic, exact at p = 1. */
export const allocatedAt = (target: Cents, p: number): Cents => Math.floor(target * Math.min(1, Math.max(0, p)));
/** Unallocated cents given the per-purpose allocated amounts. Conservation holds by construction. */
export const unallocated = (allocated: Cents[]): Cents => PAYCHECK - allocated.reduce((a, b) => a + b, 0);

/** Policy evaluation for a proposed transfer against a protected minimum balance. */
export type PolicyResult = { allowed: boolean; after: Cents; reason: "ok" | "protected-balance" | "insufficient-funds" };
export const evaluateTransfer = (available: Cents, protectedMin: Cents, amount: Cents): PolicyResult => {
  [available, protectedMin, amount].forEach((c, i) => assertCents(c, ["available", "protectedMin", "amount"][i]));
  if (amount > available) return { allowed: false, after: available, reason: "insufficient-funds" };
  const after = available - amount;
  return after < protectedMin ? { allowed: false, after, reason: "protected-balance" } : { allowed: true, after, reason: "ok" };
};
export const POLICY = { available: 25000, protectedMin: 15000, proposed: 15000 };
export const POLICY_RESULT = evaluateTransfer(POLICY.available, POLICY.protectedMin, POLICY.proposed);

export const TRACKING = { balanceBefore: 214000, incomeBefore: 180000, spent: 124000 };

/** Research (Thaler & Benartzi 2004). Rates kept in tenths of a percent to stay integer. */
export const RESEARCH = {
  title: "Save More Tomorrow: Using Behavioral Economics to Increase Employee Saving",
  authors: "Richard H. Thaler & Shlomo Benartzi",
  journal: "Journal of Political Economy, 112(S1), S164–S187 (2004)",
  doi: "https://doi.org/10.1086/380085",
  beforeTenths: 35, afterTenths: 136, months: 40,
  footer: "Thaler & Benartzi · Journal of Political Economy · 2004",
  /** Figures confirmed against the paper's published abstract; full text not reviewed in this production. */
  VERIFIED: true,
};

export const fmt = (c: Cents) => `$${Math.floor(c / 100).toLocaleString("en-US")}.${String(c % 100).padStart(2, "0")}`;
export const pct = (tenths: number) => `${Math.floor(tenths / 10)}.${tenths % 10}%`;

// ---- load-time invariants (also exercised by verify.ts)
ALLOCATIONS.forEach((a) => assertCents(a.cents, a.label));
if (ALLOCATIONS.reduce((s, a) => s + a.cents, 0) !== PAYCHECK) throw new Error("allocations must sum to the paycheck exactly");
if (POLICY_RESULT.allowed || POLICY_RESULT.after !== 10000 || POLICY_RESULT.reason !== "protected-balance") throw new Error("proposed transfer must be blocked by the protected minimum");
