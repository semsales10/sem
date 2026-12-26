# FINIUM — TRACKING VS. AUTOMATING YOUR MONEY (35 s)

Composition `FiniumTrackingVsAutomation`: 1,050 frames at 30fps, 1080×1920. `FiniumTrackingVsAutomationLandscape` (1920×1080) uses its own layout, and `FiniumTrackingVsAutomation15` is the 15s comparison cut. No characters, no narration.

## Scenes

| Scene | Frames | What happens |
|---|---|---|
| 1 · Two approaches | 0–119 | One $1,800 paycheck enters and divides into two identical copies. Two environments assemble on either side of a thin animated diamond boundary: "Tracking your money." and "Automating your money." The core line plays: "Seeing your money is not the same as managing it." |
| 2 · Tracking | 120–299 | The tracking panel takes focus and the paycheck docks into it. The balance counts from $2,140.00 to $3,940.00, the cash-flow line extends, a new transaction row slides in, and the spending overview updates. Then the four tasks that are still manual appear. "Tracking tells you what happened." |
| 3 · Automation | 300–509 | The automation panel takes focus and the same paycheck enters the income object. Tokens route through the rules engine into four purpose containers, one at a time by priority. Each rule lights as it runs, and each container fills exactly. The counter shows allocated + unallocated = $1,800.00 at every frame, and the validation states tick through. "Automation coordinates what happens next." |
| 4 · Research | 510–719 | The savings container morphs into the historical chart: zero baseline, bars at 3.5% and 13.6%, "Historical research · 2004 / Not a Finium result", the source line and the first-implementation qualifier. |
| 5 · Control | 720–899 | A proposed $150 transfer from $250 of available funds approaches a policy boundary that enforces a $150 protected minimum. The boundary engages, the policy check shows $250 − $150 = $100, and the result reads "Blocked — Protected balance". The transfer withdraws marked "Not executed", and available funds stay at $250.00. "Automation does not mean surrendering control." Then: "Your rules. Your permissions." |
| 6 · Brand | 900–1049 | Both environments converge into one system. "Beyond tracking. Toward automated financial living." A blue bloom leads to finium Personal, "A new way to live financially.", "Join the waitlist — finium.si" and "Product concept — in development.". |

## Source

- `money.ts`: all amounts in integer cents. It holds the allocations, `allocatedAt`, `unallocated`, `evaluateTransfer` and the policy scenario, plus load-time invariants.
- `verify.ts`: 24,033 checks covering conservation, the policy boundary, formatting and the research figures. To run it:

  ```bash
  npx esbuild src/tracking/verify.ts --bundle --platform=node --format=cjs --outfile=/tmp/v.cjs && node /tmp/v.cjs
  ```
- `components.tsx`: TrackingPanel, AutomationPanel, PaycheckEvent, AllocationRoute, PurposeContainer, MoneyConservationCounter, PolicyBoundary, PolicyScenario and HistoricalResearchChart. ResearchSourceFooter and FiniumEndCard are re-exported from the shared editorial kit.
- `Film.tsx`: the timeline `T`, keyframed panel choreography for both formats, and `CUT15`. The cut uses real-time segments only, so the audio stays in sync.
- `tools/audio/tracking.py`: original score and sound design, deterministic. It is mastered to about −14 LUFS with true peak below −1 dBTP.
