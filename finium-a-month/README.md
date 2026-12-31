# Finium — A Month with Finium (30 s)

A 30-second product concept film. It follows one fictional family of four through one month of household finance, with every figure driven by a single simulated ledger. Built in Remotion with no characters, no narration, no stock footage and no 3D. It uses the visual system of the 90-second Finium master film.

> Illustrative household simulation. Finium is currently in development.

## Deliverables (`renders/`)

| File | Spec |
|---|---|
| `Finium_AMonth_Vertical_30s.mp4` | 1080×1920, 30 fps, 900 frames, H.264 + AAC 320k |
| `Finium_AMonth_Horizontal_30s.mp4` | 1920×1080, laid out separately for landscape (not a crop) |
| `Finium_AMonth_Vertical_15s.mp4` | 15 s edit: paychecks → grocery approval → repair → month-end + brand |
| `renders/stills/` thumbnail + promo_1…4 | Vertical and landscape |
| `docs/FINANCIAL_SIMULATION_VERIFICATION.md` | 18 automated checks, the full event ledger and the reconciliation |
| `public/audio/month/` | `mix.wav`, `cut15.wav`, `stems/music.flac`, `stems/sfx.flac` |

Loudness: −14.0 LUFS integrated, about −2.0 dBTP, for both the 30 s and the 15 s.

## How the film is built

- **One state.** `src/month/ledger.ts` defines the plan, both paychecks and 14 dated events. The screen reads from that file only. `animState(frame)` in `Film.tsx` replays the events, so each fund card, the "Received / Handled / Allocated, not yet used" strip and every summary come from the same numbers.
- **Self-verifying.** The ledger checks itself on load: income, allocations, the grocery purchase inside the grocery fund, the repair from contingency, $150 left, $800 contributed, $3,250 in bills and debt, a $6,000 reconciliation, no duplicates and no negative balances on any day. A failed check stops the render.
- **Continuous environment.** The household node becomes the programmable hub. The eight purpose-based funds grow out of it and then shrink into a persistent strip that stays on screen through the month. Bills, the purchase, the repair and the contributions all draw money from those same funds along routed paths.

## Composition IDs (Remotion Studio folder "FiniumMonth")

`FiniumAMonthOfFinancialLiving` (vertical), `…Landscape`, `…15`, `FiniumAMonthStill`, `FiniumAMonthStillLandscape` (prop `frame`).

## Components (`src/month/`)

The brief's named components map to the source as follows:

| Brief name | Where it lives |
|---|---|
| HouseholdFinancialEnvironment, MonthlyFinancialTimeline, PurposeBasedFund, FinancialRoutingSystem, FiniumBrandReveal | `components.tsx` (FinancialRoutingSystem is `Route`) |
| IncomeEvent | `Paycheck` |
| RecurringResponsibility, DebtPaymentVisualization | `Bills`, `BillsSummary` |
| PurchaseIntelligence, PurchaseComparison, FinancialApproval | `PurchaseIntelligence`, the baskets, `ApprovalAndReceipt` |
| UnexpectedExpense, AdaptiveFinancialPlan | `Repair` |
| GoalProgress, ChildFinancialFuture, FinancialRecordOrganisation, MonthEndFinancialSummary | `Film.tsx` |

## Render

```bash
bash tools/month_render.sh v h c15
```

```bash
python3 tools/audio/month_score.py
```

## Audio

The score and sound effects are original and synthesised in `tools/audio/month_score.py`: piano, warm pads, filtered pulses and light percussion. It uses no samples and no existing music. Sound effects sit on the ledger's event frames: income, allocation, each bill completing, the basket comparison, approval, the expense, the replanning and the month-end reveal.

## Before publishing

1. Have legal review the agentic-commerce scene ("Approve" purchase), "Paid · reconciled" and "Policy check passed". These depict product capabilities that are still in development; the disclosure is on every frame.
2. The basket merchants are generic descriptions ("Neighbourhood market", "Online grocer", "Weekly delivery"), not real brands.
3. The music is synthesised in code. A licensed track would sound more premium.
