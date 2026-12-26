# Finium — The Hidden Workload of Personal Finance (40 s) · research verification manifest

## Release status: ⛔ BLOCKED — research not verified

As the brief requires, approval of the research-backed release is blocked until every statistic below is verified at its original source.

- **Where the figures come from:** all three on-screen figures were supplied by the client from Finium's earlier market research (the December 21 Finium Personal Pricing Validation Study).
- **What this production could check:** nothing. The build environment cannot reach federalreserve.gov or finrafoundation.org; a request to allow them was declined. The client's earlier research lives in a private ChatGPT library link, which can't be opened either.
- **What is not verified:** no figure, wording, sample size, methodology or publication date.

While `VERIFIED = false` in `src/workload40/research.ts`, every statistic shows an amber **"Verification pending"** tag next to its source footer. To clear the block:

1. Complete the checklist.
2. Set the flag to `true`.
3. Re-render. The tags disappear and nothing else changes.

## Statistics shown on screen

| # | Scene · frames | Display | On-screen claim | Footer | Matrix | Population label |
|---|---|---|---|---|---|---|
| 1 | 2 · 236–360 | **51%** | "of adults had at least two measured types of debt." | FINRA Foundation · 2024 National Financial Capability Study | 51 of 100 units lit, row-major | "Each square represents 1 in 100 adults" |
| 2 | 3 · 476–570 | **59%** | "experienced a major unexpected expense in the preceding year." | Federal Reserve · 2025 SHED | 59 of 100 units lit | "Each square represents 1 in 100 U.S. adults" |
| 3 | 4 · 662–780 | **16%** | "did not pay all their bills in the previous month." | Federal Reserve · 2025 SHED | 16 of 100 units lit, on a new (flipped) matrix | "Each square represents 1 in 100 U.S. adults" |

- **Statistic 3 carries an extra line:** "Financial pressure has many causes, including insufficient income." It ensures the film doesn't imply that administration alone causes missed bills, and doesn't blame individuals.
- **Mathematical accuracy:** the number on screen is computed from the units that are lit (`litCount`), so the text and the graphic always agree. When complete, the lit count equals the stated value exactly. The schema in `research.ts` asserts that every value is an integer from 0 to 100.
- **Illustrative objects:** the credit card statement, vehicle loan, personal loan, vehicle repair ($640), calendar dates and account balances are fictional. The film labels the obligations "Illustrative obligations · not the measured mix of debt types".

## Supplied, not shown

| Figure | Attributed source | Why it is not on screen |
|---|---|---|
| 77% had at least one of six measured debt types | FINRA, 2024 NFCS | Overlaps with the 51% figure. Adding it would put more text on screen, which the brief warns against. |
| 44% reported no difficulty covering expenses and bills | FINRA, 2024 NFCS | Shows financial strain only when inverted, and the inverted figure isn't one the study necessarily reports. |
| 30% experienced an unexpected vehicle repair or replacement expense | Federal Reserve, 2025 SHED | It would suit the vehicle-repair moment, but stacking a second statistic in scene 3 would crowd it. It can replace the illustrative repair label once verified. |

## Verification checklist (each on-screen figure)

- [ ] Original report opened: the publication itself, not a press summary.
- [ ] Exact metric and question wording recorded; value and rounding confirmed.
- [ ] Survey population confirmed: "adults" or "U.S. adults", and that the base is all respondents, not a subgroup.
- [ ] Sample size and fielding dates recorded.
- [ ] Methodology and limitations noted: self-reported, cross-sectional, weighting.
- [ ] Publication date recorded.
- [ ] **Year labels resolved.** Your brief variously calls the SHED figures "2025 SHED", "2025 SHED, reported in 2026", and earlier "2025 SHED survey". The SHED report released in May 2025 is titled *Economic Well-Being of U.S. Households in 2024*. Confirm which survey wave each figure comes from and make every footer match it.
- [ ] **NFCS.** Confirm the 2024 wave, the six debt types, and that 51% means "two or more types" among all adults.
- [ ] **SHED 16%.** Confirm the wording ("did not pay all of their bills in full" or similar), the one-month window, and the base.
- [ ] Then set `VERIFIED = true` and re-render all three videos and the thumbnail.

## What the evidence does and does not show

These figures establish **financial complexity and financial pressure**. They do **not** measure time spent actively managing finances. The film makes no claim about administrative hours and does not suggest that automation prevents missed bills. Scene 5 is framed as a question: "What if managing money required less management?"

A true administrative-time figure would need a study that measured it directly. The best lead is the BLS American Time Use Survey, which records household financial management as an activity. It has not been investigated.
