// Frame-by-frame financial state verification: node verify.cjs > state-log.csv
import { DEBTS, PLAN_ORIGINAL, PLAN_REVISED, T, TOTAL_DEBT, stateAt, verifyFrame } from "./state";
const rows = ["frame,cc_balance,loan_balance,total_debt,confirmed_payments,active_total,active_required,active_additional,proposal_shown,proposal_total,proposal_additional,approved"];
let checked = 0;
for (let f = 0; f < 900; f++) {
  const s = stateAt(f);
  verifyFrame(s);
  if (f < T.approve && s.activeTotal !== PLAN_ORIGINAL.total) throw new Error(`f${f}: revised plan active before approval`);
  checked++;
  rows.push([f, s.balances[0], s.balances[1], s.balances[0] + s.balances[1], s.confirmedPayments, s.activeTotal, s.activeRequired, s.activeAdditional, s.proposalShown ? 1 : 0, s.proposalTotal, s.proposalAdditional, s.approved ? 1 : 0].join(","));
}
const end = stateAt(899);
if (end.activeTotal !== PLAN_REVISED.total || end.activeAdditional !== PLAN_REVISED.additional) throw new Error("final plan is not the approved revision");
console.log(rows.join("\n"));
console.error(`OK: ${checked} frames verified · debt ${TOTAL_DEBT / 100} (${DEBTS.map((d) => d.balance / 100).join(" + ")}) · required ${PLAN_ORIGINAL.required / 100} · plan ${PLAN_ORIGINAL.total / 100} → ${PLAN_REVISED.total / 100} (additional ${PLAN_ORIGINAL.additional / 100} → ${PLAN_REVISED.additional / 100}) · first revised frame ${T.activate} after approval at ${T.approve} · balances never change`);
