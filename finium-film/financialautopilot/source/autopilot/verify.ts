// Frame-by-frame Financial Autopilot state verification.
// node verify.cjs > state-log.csv   (with VERIFY_MD=1 the markdown report goes to stderr)
import { FUND_PLAN, OBLIGATIONS, PAYCHECK, REPAIR, SPEND, TRANSITIONS, stateAt, verifyFrame } from "./state";
const N = 1620;
const keys = FUND_PLAN.map((p) => p.key);
const rows = [`frame,stage,received,unallocated,${keys.join(",")},reserved_unpaid,spent,repair_proposed,repair_approved,reconciles`];
for (let f = 0; f < N; f++) {
  const s = stateAt(f);
  verifyFrame(s);
  const sum = keys.reduce((a, k) => a + s.funds[k], 0) + s.unallocated + s.spent;
  if (sum !== s.received) throw new Error(`f${f} does not reconcile`);
  rows.push([f, s.stage, s.received, s.unallocated, ...keys.map((k) => s.funds[k]), s.reservedUnpaid, s.spent, s.repairProposal ? 1 : 0, s.repairApproved ? 1 : 0, 1].join(","));
}
const end = stateAt(N - 1);
if (end.spent !== 140000 || end.received - end.spent !== 180000) throw new Error("final reconciliation");
if (process.env.VERIFY_MD) {
  const d = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  const md = [
    "# Finium — Financial Autopilot · financial state transition verification", "",
    "All values are fictional. Every frame of the 54 s master (1,620 frames) was evaluated by `verify.ts` and by the film itself (`verifyFrame` runs inside every rendered frame, so a completed render is a passed check).", "",
    "## Stage transitions", "", "| Frame | Time | Stage | What changes |", "|---:|---:|---|---|",
    ...TRANSITIONS.map((t) => `| ${t.at} | ${(t.at / 30).toFixed(2)} s | \`${t.stage}\` | ${t.note} |`), "",
    "## Per-item timeline (frames)", "", "| Item | Identified | Reserved | Permission checked | Initiated | Confirmed | Receipt |", "|---|---:|---:|---:|---:|---:|---|",
    ...OBLIGATIONS.map((o) => `| ${o.name} ${d(o.amt)} | ${o.t.identified} | ${o.t.reserved} | ${o.t.permitted} | ${o.t.initiated} | ${o.t.confirmed} | ${o.receipt} |`),
    `| ${SPEND.name} ${d(SPEND.amt)} (recorded purchase) | — | — | — | — | ${SPEND.recorded} | transaction record |`,
    `| Repair ${d(REPAIR.amt)} | proposed ${REPAIR.t.proposed} | evaluated ${REPAIR.t.evaluated} | approval required ${REPAIR.t.approvalRequired}, approved ${REPAIR.t.approved} | ${REPAIR.t.initiated} | ${REPAIR.t.confirmed} | illustrative |`, "",
    "## Final state (frame 1619)", "", "| Fund | Allocated | Final |", "|---|---:|---:|",
    ...FUND_PLAN.map((p) => `| ${p.key} | ${d(p.amt)} | ${d(end.funds[p.key])} |`), "",
    `Received ${d(PAYCHECK)} − confirmed spending ${d(end.spent)} (Rent 1,050 + Internet 65 + Groceries 85 + Repair 200) = remaining allocated ${d(end.received - end.spent)}.`, "",
    "## Invariants checked on every frame", "",
    "- Funds + unallocated + confirmed spending = received (exact, in cents)",
    "- No Fund holds money before the paycheck is received",
    "- Reserved obligations are not deducted until their payment is confirmed (no double deduction)",
    "- No repair payment before explicit approval; approval precedes initiation and confirmation",
    "- Safety never falls below the protected $150 once allocation is complete",
    "- A proposal never modifies Safety; only the confirmed payment does",
    "- Goals and Long-term growth unchanged after allocation; the repair draws on Safety only", "",
    "Result: **PASS** — 1,620 / 1,620 frames.",
  ];
  console.error(md.join("\n"));
} else console.error(`OK: ${N} frames reconcile · final ${keys.map((k) => end.funds[k] / 100).join("/")} · spent ${end.spent / 100} · remaining ${(end.received - end.spent) / 100} · approval f${REPAIR.t.approved} < confirm f${REPAIR.t.confirmed}`);
console.log(rows.join("\n"));
