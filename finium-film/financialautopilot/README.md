# FINIUM — FINANCIAL AUTOPILOT

A 54 s product-concept film: one continuous, fictional financial month in which income, purpose-based Funds, recurring obligations, everyday spending, an unexpected expense, your rules and one explicit approval all work as one system.

Silent. No narration, characters or music; no soundtrack was supplied. The files carry a silent AAC track so players and platforms accept them.

## Deliverables (`out/autopilot/`)

| File | Format |
|---|---|
| `finium-financial-autopilot-vertical.mp4` | 54 s master · 1080×1920 · 30 fps |
| `finium-financial-autopilot-horizontal.mp4` | 54 s master · 1920×1080, with its own layout |
| `finium-financial-autopilot-30s-vertical.mp4` | 30 s cut: income → allocation → bills → unexpected expense → approval → updated state → CTA |
| `finium-financial-autopilot-15s-vertical.mp4` | 15 s cut: income → Funds → adaptive event → user control → brand |
| `finium-financial-autopilot-thumbnail.png` | The approval moment, 1080×1920 |
| `finium-financial-autopilot-state-log.csv` | Every frame's committed financial state |
| `finium-financial-autopilot-verification-report.md` | Stage transitions, invariants and the PASS result |

## Scenario (all values fictional; source of truth `state.ts`)

- Paycheck $3,200 → Essentials $1,450 · Everyday spending $650 · Safety $350 · Goals $450 · Long-term growth $300.
- Rent $1,050 and Internet $65 are identified, reserved inside Essentials, permission-checked, initiated and confirmed with receipts. Essentials goes from $1,450 to $335, deducted once, on confirmation.
- A recorded grocery purchase of $85 takes Everyday spending from $650 to $565. The Summer trip goal keeps its $450.
- An essential home repair of $200 is proposed from Safety. The rules are to preserve $150 and ask first. The proposal does not change Safety. The execution path stops at the authorization boundary until a simulated approval. After confirmation, Safety goes from $350 to $150.
- Reconciled: $3,200 − $1,400 = $1,800 across Funds.

## Source

- `state.ts`: the scenario, an event-sourced `stateAt(frame)`, and `verifyFrame`. It is pure TypeScript, with no React.
- `components.tsx`: FiniumAutopilotHub, FinancialEventCard, FinancialAccountCard, IncomeAllocation, PurposeFundCard, RecurringObligation, SpendingEvent, GoalCard, UnexpectedEventCard, ProtectedReserve, ScenarioEvaluation, PermissionManifest, AuthorizationChecks, UserApproval, SimulatedExecution, AuthorizationGate, AllocationReconciliation, FinancialActivityHistory and ProductConceptDisclosure. KineticHeadline, FinancialFlowPath, DataPulse and BrandEndCard are re-exported from the shared kit.
- `Film.tsx`:
  - `AutopilotFilm` builds separate vertical and landscape layouts.
  - `AutopilotCut30` and `AutopilotCut15` re-time master frames.
  - The cuts never show a number that the state does not explain.
- The Your Funds identities come from `../purpose/Film` (Every Dollar Has a Purpose), so the Fund names, colours and icons are identical.

```bash
npx remotion render src/index.ts FiniumFinancialAutopilot out/autopilot/vertical.mp4
```

```bash
npx esbuild src/autopilot/verify.ts --bundle --platform=node --format=cjs --outfile=verify.cjs && node verify.cjs > state-log.csv
```

Disclosure, shown on screen throughout: *Product concept — in development. Finium Personal is prelaunch. All account information, values, workflows and outcomes are fictional examples.*
