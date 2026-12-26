/* Run: npx esbuild src/tracking/verify.ts --bundle --platform=node --format=cjs --outfile=/tmp/v.cjs && node /tmp/v.cjs */
import { ALLOCATIONS, PAYCHECK, POLICY, allocatedAt, evaluateTransfer, unallocated, fmt, pct, RESEARCH } from "./money";

let checks = 0;
const ok = (c: boolean, m: string) => { checks++; if (!c) { console.error("FAIL:", m); process.exit(1); } };

// 1. exact conservation: $900 + $350 + $300 + $250 = $1,800
ok(ALLOCATIONS.map((a) => a.cents).join("+") === "90000+35000+30000+25000", "allocation amounts");
ok(ALLOCATIONS.reduce((s, a) => s + a.cents, 0) === PAYCHECK && PAYCHECK === 180000, "sum = $1,800.00");

// 2. conservation at every frame of the animated sequence (sequential allocation, 1,000 steps each)
for (let stage = 0; stage < ALLOCATIONS.length; stage++) {
  for (let i = 0; i <= 1000; i++) {
    const p = i / 1000;
    const alloc = ALLOCATIONS.map((a, k) => (k < stage ? a.cents : k === stage ? allocatedAt(a.cents, p) : 0));
    alloc.forEach((c) => ok(Number.isInteger(c) && c >= 0, "integer cents"));
    ok(alloc.reduce((s, c) => s + c, 0) + unallocated(alloc) === PAYCHECK, "allocated + unallocated = paycheck");
    ok(unallocated(alloc) >= 0, "never over-allocated");
  }
}
ok(unallocated(ALLOCATIONS.map((a) => a.cents)) === 0, "unallocated ends at $0.00");

// 3. policy boundary
const r = evaluateTransfer(POLICY.available, POLICY.protectedMin, POLICY.proposed);
ok(!r.allowed && r.after === 10000 && r.reason === "protected-balance", "$150 transfer from $250 with $150 minimum is blocked");
ok(evaluateTransfer(25000, 15000, 10000).allowed, "$100 transfer (leaves exactly $150) is allowed");
ok(!evaluateTransfer(25000, 15000, 10001).allowed, "$100.01 transfer is blocked");
ok(!evaluateTransfer(25000, 0, 25001).allowed, "overdraw is blocked");

// 4. formatting and research figures
ok(fmt(180000) === "$1,800.00" && fmt(10000) === "$100.00" && fmt(5) === "$0.05", "fmt");
ok(pct(RESEARCH.beforeTenths) === "3.5%" && pct(RESEARCH.afterTenths) === "13.6%" && RESEARCH.months === 40, "research figures");

console.log(`OK: ${checks} checks · $900 + $350 + $300 + $250 = ${fmt(PAYCHECK)} · transfer ${fmt(POLICY.proposed)} from ${fmt(POLICY.available)} leaves ${fmt(r.after)} < ${fmt(POLICY.protectedMin)} → BLOCKED (not executed)`);
