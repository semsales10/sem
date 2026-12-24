# FINIUM — A Life Beyond Debt (30s concept film)

Comps: `FiniumALifeBeyondDebt` (1080×1920, 900f), `FiniumALifeBeyondDebtLandscape` (1920×1080, its own layout), `FiniumALifeBeyondDebt15` (450f: obligations → plan → expense → revised plan → brand).

Files: `state.ts` (the single financial state, in integer cents, plus the per-frame `verifyFrame`), `components.tsx` (DebtObligationCard, OutstandingBalance, RequiredPaymentCard, RepaymentAllocationBar, FinancialPriorityIndicator, DebtRepaymentHub, UnexpectedExpenseCard, PlanComparison, ApprovalRequest, ScheduleConfirmation, ProductConceptDisclosure; FinancialFlowPath, BrandEndCard and ClipHeadline come from the shared kit), `Film.tsx` (timeline and both layouts), `verify.ts` (frame-by-frame verifier).

Verification: every rendered frame calls `verifyFrame(stateAt(f))`, so any violation fails the render. Separately, `npx esbuild src/debt/verify.ts --bundle --platform=node --format=cjs --outfile=verify.cjs && node verify.cjs > state-log.csv` checks all 900 frames and writes the state of each one.

Checks: 3,200 + 5,250 = 8,450. Required payments = 270. Plans 500 → 350, with additional repayment 230 → 80 and a difference of exactly 150. Required payments are unchanged. The active plan equals the original on every frame before approval (frame 700). Balances never change, because confirmed payments are 0.

No payoff dates, interest or payments are modelled. Silent (no authorized soundtrack supplied). Product concept — in development.
