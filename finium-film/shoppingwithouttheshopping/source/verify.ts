// Frame-by-frame shopping-state verification: node verify.cjs > state-log.csv
import { AT, ORDER, REMAINING, SCENARIO, SELECTED, eligible, stateAt, total, verifyFrame } from "./state";
const rows = ["frame,stage,allocation,projected_remaining,execution_target,order_placed"];
for (let f = 0; f < 960; f++) {
  const s = stateAt(f);
  verifyFrame(s);
  rows.push([f, s.stage, s.allocation, s.projected ?? "", s.executionTarget ?? "", s.orderPlaced ? 1 : 0].join(","));
}
if (stateAt(959).allocation !== 18040) throw new Error("final allocation");
console.log(rows.join("\n"));
console.error(`OK: 960 frames · limit ${SCENARIO.limit / 100} · ${SCENARIO.merchants.map((m) => `${m.name} ${total(m) / 100} ${eligible(m) ? "eligible" : "excluded"}`).join(" · ")} · selected ${SELECTED.name} · order ${ORDER / 100} · allocation 320 → ${REMAINING / 100} only from confirmed f${AT.confirmed} · approval f${AT.approved} < execution f${AT.executed}`);
