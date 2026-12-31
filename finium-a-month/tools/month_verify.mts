// Prints the automated ledger verification as Markdown. Run: node --experimental-strip-types tools/month_verify.mts
import * as L from "../src/month/ledger.ts";
const o: string[] = [];
o.push("# A Month with Finium — financial simulation verification", "", "Generated from `src/month/ledger.ts`. The module runs these checks every time it loads (render, preview, stills); any failure throws and stops the render. Integer cents throughout.", "");
o.push("## Automated checks", "", "| # | Check | Result | Detail |", "|---|---|---|---|");
L.CHECKS.forEach((c, i) => o.push(`| ${i + 1} | ${c.label} | ${c.pass ? "PASS" : "FAIL"} | ${c.detail} |`));
o.push("", `**${L.CHECKS.filter((c) => c.pass).length}/${L.CHECKS.length} passed.**`, "", "## Planned monthly allocation", "", "| Fund | Plan | Paycheck 1 (Day 1) | Paycheck 2 (Day 15) |", "|---|---:|---:|---:|");
for (const f of L.FUNDS) o.push(`| ${f.label} | ${L.fmt(f.plan)} | ${L.fmt(L.PAY1[f.key])} | ${L.fmt(L.PAY2[f.key])} |`);
o.push(`| **Total** | **${L.fmt(L.sum(L.FUNDS.map((f) => f.plan)))}** | **${L.fmt(L.sum(Object.values(L.PAY1)))}** | **${L.fmt(L.sum(Object.values(L.PAY2)))}** |`, "");
o.push("## Event ledger (the only source of figures on screen)", "", "| Day | Event | From fund | Amount | Note |", "|---:|---|---|---:|---|");
for (const e of L.EVENTS) o.push(`| ${e.day} | ${e.label} | ${e.fund ?? "—"} | ${e.amount ? L.fmt(e.amount, true) : "—"} | ${e.kind === "debt" ? `principal ${L.fmt(e.principal!, true)} · interest ${L.fmt(e.interest!, true)}` : e.kind === "income" ? "received" : ""} |`);
const s = L.stateAtDay(30);
o.push("", "## Month-end state (Day 30)", "", "| Fund | Funded | Used | Remaining |", "|---|---:|---:|---:|");
for (const f of L.FUNDS) o.push(`| ${f.label} | ${L.fmt(s.funded[f.key])} | ${L.fmt(s.used[f.key])} | ${L.fmt(s.funded[f.key] - s.used[f.key])} |`);
o.push(`| **Total** | **${L.fmt(s.received)}** | **${L.fmt(s.handled)}** | **${L.fmt(s.remaining)}** |`, "", "Remaining = groceries, transport and discretionary money still allocated but not yet spent in the film, plus the $150 contingency.", "");
o.push("## On-screen month-end outcomes", "", ...L.OUTCOMES.map((x) => `- **${L.fmt(x.value)}**: ${x.label}`), "", "## Reconciliation shown on screen", "", "| Line | Amount |", "|---|---:|", ...L.RECONCILE.map((r) => `| ${r.label} | ${L.fmt(r.value)} |`), `| **Total** | **${L.fmt(L.sum(L.RECONCILE.map((r) => r.value)))}** |`, "");
o.push("## Claims deliberately avoided", "", "- No time saved, no money \"saved by Finium\", no comparison with a previous month, no extra income.", "- Goal progress is labelled as contributions, not investment returns.", "- The loan bar shows principal reduction only; the interest part of each payment is shown.", "- Allocations (planned) are kept visually distinct from executed payments (Paid · reconciled, receipts).", "- The second paycheck is not allocated before Day 15.", "- Records are \"prepared for your review\"; no tax filing, advice or investment execution is depicted.", "- Every screen carries \"Illustrative household simulation · Finium is currently in development.\"");
console.log(o.join("\n"));
