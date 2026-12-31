# A Month with Finium — financial simulation verification

Generated from `src/month/ledger.ts`. The module runs these checks every time it loads (render, preview, stills); any failure throws and stops the render. Integer cents throughout.

## Automated checks

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | Total income equals $6,000 | PASS | $6,000 |
| 2 | Planned monthly allocations equal $6,000 | PASS | Essentials $2,800 + Groceries $650 + Transport $350 + Debt $450 + Savings $600 + Children $200 + Spending $500 + Safety $450 |
| 3 | First paycheck allocation equals $3,000 | PASS | essentials $1,800, groceries $325, transport $175, debt $225, savings $150, children $100, safety $225 |
| 4 | Second paycheck allocation equals $3,000 | PASS | essentials $1,000, groceries $325, transport $175, debt $225, savings $450, children $100, spending $500, safety $225 |
| 5 | Bills total $2,800 (= Essentials plan) | PASS | Housing payment $1,650 + Subscriptions $98 + Utilities $395 + Insurance $485 + Phone & internet $172 |
| 6 | Debt payments total $450 (= Debt plan) | PASS | 2 × $225 |
| 7 | Bills and debt payments total $3,250 | PASS | $3,250 |
| 8 | Loan principal reduced by less than payments (interest shown) | PASS | principal $381.55 + interest $68.45 = $450.00 |
| 9 | Grocery purchase is inside the grocery allocation | PASS | $83 of $650; $567 left |
| 10 | Repair is paid from the contingency buffer | PASS | Safety fund |
| 11 | Remaining contingency equals $150 | PASS | $450 − $300 = $150 |
| 12 | Savings and children's contributions untouched by the repair | PASS | full $600 and $200 contributed |
| 13 | Goal contributions equal $800 | PASS | $600 + $200 |
| 14 | Month-end reconciliation equals $6,000 | PASS | $2,800 + $450 + $650 + $350 + $500 + $600 + $200 + $300 + $150 |
| 15 | No duplicated transactions | PASS | 14 unique events |
| 16 | No negative balances on any day | PASS | 30 days × 8 funds replayed |
| 17 | Nothing spent before income arrived | PASS | handled ≤ received every day |
| 18 | Second paycheck not allocated before Day 15 | PASS | Day 14 funded = $3,000 |

**18/18 passed.**

## Planned monthly allocation

| Fund | Plan | Paycheck 1 (Day 1) | Paycheck 2 (Day 15) |
|---|---:|---:|---:|
| Essentials | $2,800 | $1,800 | $1,000 |
| Groceries | $650 | $325 | $325 |
| Transportation | $350 | $175 | $175 |
| Debt | $450 | $225 | $225 |
| Savings | $600 | $150 | $450 |
| Children's future | $200 | $100 | $100 |
| Spending | $500 | $0 | $500 |
| Safety | $450 | $225 | $225 |
| **Total** | **$6,000** | **$3,000** | **$3,000** |

## Event ledger (the only source of figures on screen)

| Day | Event | From fund | Amount | Note |
|---:|---|---|---:|---|
| 1 | Paycheck | — | $3,000.00 | received |
| 1 | Housing payment | essentials | $1,650.00 |  |
| 5 | Subscriptions | essentials | $98.00 |  |
| 7 | Loan payment | debt | $225.00 | principal $190.50 · interest $34.50 |
| 15 | Paycheck | — | $3,000.00 | received |
| 16 | Utilities | essentials | $395.00 |  |
| 17 | Insurance | essentials | $485.00 |  |
| 18 | Phone & internet | essentials | $172.00 |  |
| 18 | Loan payment | debt | $225.00 | principal $191.05 · interest $33.95 |
| 19 | Weekly groceries | groceries | $83.00 |  |
| 21 | Vehicle repair | safety | $300.00 |  |
| 25 | Children's future | children | $200.00 |  |
| 30 | Savings goals | savings | $600.00 |  |
| 30 | Monthly records | — | — |  |

## Month-end state (Day 30)

| Fund | Funded | Used | Remaining |
|---|---:|---:|---:|
| Essentials | $2,800 | $2,800 | $0 |
| Groceries | $650 | $83 | $567 |
| Transportation | $350 | $0 | $350 |
| Debt | $450 | $450 | $0 |
| Savings | $600 | $600 | $0 |
| Children's future | $200 | $200 | $0 |
| Spending | $500 | $0 | $500 |
| Safety | $450 | $300 | $150 |
| **Total** | **$6,000** | **$4,433** | **$1,567** |

Remaining = groceries, transport and discretionary money still allocated but not yet spent in the film, plus the $150 contingency.

## On-screen month-end outcomes

- **$3,250**: Recurring bills and debt payments handled
- **$800**: Contributed toward goals and children's futures
- **$300**: Unexpected repair covered
- **$150**: Contingency funds remaining

## Reconciliation shown on screen

| Line | Amount |
|---|---:|
| Bills and recurring obligations | $2,800 |
| Debt payments | $450 |
| Groceries (allocated) | $650 |
| Transportation (allocated) | $350 |
| Discretionary spending (allocated) | $500 |
| Savings | $600 |
| Children's future | $200 |
| Unexpected repair | $300 |
| Remaining contingency | $150 |
| **Total** | **$6,000** |

## Claims deliberately avoided

- No time saved, no money "saved by Finium", no comparison with a previous month, no extra income.
- Goal progress is labelled as contributions, not investment returns.
- The loan bar shows principal reduction only; the interest part of each payment is shown.
- Allocations (planned) are kept visually distinct from executed payments (Paid · reconciled, receipts).
- The second paycheck is not allocated before Day 15.
- Records are "prepared for your review"; no tax filing, advice or investment execution is depicted.
- Every screen carries "Illustrative household simulation · Finium is currently in development."
