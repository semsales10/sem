# FINIUM — THE HIDDEN WORKLOAD OF PERSONAL FINANCE (40 s, research-backed)

Composition `FiniumHiddenFinancialWorkload`: 1,200 frames at 30fps, 1080×1920. `FiniumHiddenFinancialWorkloadLandscape` (1920×1080) uses its own layout, and `FiniumHiddenFinancialWorkload15` is the 15s research cut.

The earlier 25s film was renamed to `FiniumHiddenFinancialWorkload25*`. Its source is unchanged in `src/workload/`.

**Release status: blocked until the research is verified.** See `finium-hidden-financial-workload-research-verification-manifest.md`.

## Scenes

| Scene | Frames | What happens |
|---|---|---|
| 1 · The invisible work | 0–149 | A paycheck transaction is suspended in porcelain space. Six responsibilities emerge from it: accounts, bills, debt, savings, subscriptions, planning. Each card is continuously animated. Connector paths draw while the camera pulls back. |
| 2 · Multiple obligations | 150–359 | The cards dissolve into 100 units that travel into a 10×10 matrix. Exactly 51 light up, and the on-screen 51% counts up with them. Three lit units lift out and become illustrative obligations with repayment schedules. |
| 3 · Life changes | 360–569 | The obligations collapse into an organized lane timeline. An amber vehicle-repair expense arrives from outside and later commitments shift around it. 59 of 100 units light. |
| 4 · Recurring obligations | 570–779 | The matrix flips into a new matrix. Housing, utilities, insurance, debt payments and subscriptions land on calendar dates while "today" advances: scheduled, then due soon, then recorded. 16 of 100 units light, with a line noting that financial pressure has many causes. |
| 5 · A better possibility | 780–1049 | The units fly back into the six cards, which arrive tangled and fragmented. They then align around a neutral coordination hub, and the connectors straighten and pulse in sync. "What if managing money required less management?" |
| 6 · Brand | 1050–1199 | The cards converge into the hub, and a blue field blooms from it. finium Personal, "A new way to live financially.", "Join the waitlist — finium.si", and "Product concept — in development.". The brand and CTA hold together for 2.9s. |

## Audio

- Original score and sound design: `tools/audio/workload40.py`, deterministic numpy synthesis. It uses restrained piano, warm pads, a subtle rhythm and an F-major resolution. Sound effects are timed to the film's frames: units lighting, the amber event, calendar chips, the brand chime.
- Mastered with two-pass ffmpeg loudnorm to about −14 LUFS integrated, true peak below −1 dBTP. The measured values are in the delivery notes.
- The 15s cut's audio is assembled from the same master at the cut's real-time segments, with 0.2s crossfades, then normalized again.

## Source

- `research.ts`: statistics, footers, populations, and the `VERIFIED` gate.
- `components.tsx`: FinancialResponsibilityCard (six live visualizations), ResearchStatistic, PopulationMatrix, FinancialCalendar, FinancialTimeline, AnimatedConnector, ResearchSourceFooter, FiniumEndCard, plus TransactionCard, ObligationCard, UnexpectedExpenseCard, CoordinationHub, EditorialBackground and EditorialKicker.
- `Film.tsx`: the timeline `T`, the vertical and landscape layouts, the explicit per-unit lighting states, and `CUT15`. The cut uses real-time segments only, so picture and sound stay in sync.
