# Finium — Tracking vs. Automating Your Money (35 s) · research manifest

## Status: figures confirmed against the paper's abstract · full-text check recommended before final sign-off

| Field | Value |
|---|---|
| Title | Save More Tomorrow™: Using Behavioral Economics to Increase Employee Saving |
| Authors | Richard H. Thaler and Shlomo Benartzi |
| Publication | *Journal of Political Economy*, vol. 112, no. S1 (February 2004), pp. S164–S187 |
| DOI | https://doi.org/10.1086/380085 |
| Figures used | Average savings rate of participants rose from **3.5% to 13.6% over 40 months**, in the **first implementation** of the program. |
| Program | Employees committed in advance to put part of their future salary increases toward retirement saving. |
| Population | Employees of a single U.S. company who joined the plan in its first implementation. |

### How the figures were checked

- **Confirmed.** A web search returned the paper's indexed abstract on RePEc/EconPapers. It states that the average saving rates of SMarT participants "increased from 3.5 percent to 13.6 percent over the course of 40 months", and calls the results of the first implementation "very encouraging".
- **Not done.** This production could not open the full text: the publisher's site isn't reachable from the build environment. Before final sign-off, a person should open the PDF and confirm:
  - the 3.5% and 13.6% values and the 40-month window
  - that they describe the first implementation
- **A discrepancy to know about.** Thaler's March 2004 U.S. Senate testimony describes the same result over a different timeline: 3.5% to 9.4%, then 13.6% "after two more years". The film uses the paper's own wording, "over 40 months". If the full text describes the timeline differently, change the caption to match it.

### Limitations, and how the film handles them

- **It is not a causal estimate.**
  - What the study shows: the result compares the same employees before and after they joined.
  - The limit: the U.S. Department of Labor's CLEAR review notes that the comparison with employees who declined did not control for pre-existing differences between the groups.
  - How the film handles it: it says "a study … found" and "average participant savings rate", never "automation raises savings by X".
- **It is not about Finium, or about automation in general.**
  - What the study shows: results from a 2004 workplace retirement program.
  - How the film handles it: the chart carries "Historical research · 2004" and "Not a Finium result". The program is described as employees committing in advance to save part of future pay raises.
- **It is kept separate from the Finium illustration.**
  - What the study shows: one historical program's outcome.
  - How the film handles it: the research scene removes the illustrative $1,800 plan from view (the panel fades to 10%) and shows only the historical chart. The illustration returns afterwards.
- **The chart is drawn to scale.**
  - What the study shows: two averages, 3.5% and 13.6%.
  - How the film handles it: the bars start at a zero baseline on a 0–15% axis, with heights exactly in proportion (3.5 : 13.6). The on-screen count is computed from the bar's growth.

### Illustrative figures (not research)

- **Paycheck and allocations.** A $1,800 paycheck split into Essentials $900, Savings $350, Debt payments $300 and Spending $250. All amounts are integer cents.
- **Tracking panel.** Balances and transactions.
- **Policy scenario.** Available funds $250, protected minimum $150, proposed transfer $150. The transfer would leave $100, so it is blocked and never executed.
- **Labelling.** The film labels the plan "Illustrative allocation plan" and shows no live money movement.

### Automated checks (`src/tracking/verify.ts`)

```
OK: 24033 checks · $900 + $350 + $300 + $250 = $1,800.00 · transfer $150.00 from $250.00 leaves $100.00 < $150.00 → BLOCKED (not executed)
```

The checks cover:

- Exact conservation at every animation step: allocated plus unallocated always equals $1,800.00, and the total is never over-allocated.
- The blocked case.
- The boundary cases: $100.00 is allowed, $100.01 is blocked, and an overdraw is blocked.
- Number formatting, and the research figures.

The film also asserts these invariants when it loads, so a render fails if any of them break.
