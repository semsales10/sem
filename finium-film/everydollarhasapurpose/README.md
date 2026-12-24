# FINIUM — Every Dollar Has a Purpose (30 s product-concept film)

Compositions (registered in `src/Root.tsx`, folder FiniumFlagship):

| id | size | frames |
|---|---|---|
| `FiniumEveryDollarHasAPurpose` | 1080×1920 | 900 (30 s) |
| `FiniumEveryDollarHasAPurposeLandscape` | 1920×1080 | 900 (30 s) — own layout, not a crop |
| `FiniumEveryDollarHasAPurpose15` | 1080×1920 | 450 (15 s) — re-timed from the master timeline |

Pass `{ audio: false }` for a silent export.

## Files
- `components.tsx` — PaycheckCard, FiniumAllocationHub (the real Finium mark from `film/components/brand.tsx`), PurposeFundCard, AnimatedCurrency, FinancialFlowPath (pathLength / stroke-dashoffset draw + masked moving dashes), FlowParticle, RuleChip, FundingProgress, AllocationSummary, ProductConceptDisclosure, BrandEndCard (master-film Wordmark, proportions untouched), Badge, ClipHeadline.
- `Film.tsx` — timeline `T`, data (`PAY`, `FUNDS`, `RULES`), per-format `layout()`, `PurposeFilm`, and `PurposeCut15` plus its `CUT` table.

## Money rules
- Every amount is stored as integer cents. `fundValue(i, f)` gives each fund's value at frame f.
- Unallocated is always `PAY − Σ funds`. `assertEq` runs on every rendered frame and throws if the figures stop reconciling, or if the five targets stop summing to $3,200.
- Targets: Essentials $1,450 · Everyday spending $650 · Safety $350 · Goals $450 · Long-term growth $300.
- The copy never shows separate bank accounts, investment purchases, a "safe/available balance" or guaranteed outcomes.
- Everyday spending reads "Allocated for everyday spending: $650".

## Timeline (frames @30 fps)
| frames | scene |
|---|---|
| 0–119 | Paycheck +$3,200 (in by f8). Balance $412.18 → $3,612.18. Three responsibilities with lines that stop short. "You just got paid. Now what?" |
| 120–239 | Paycheck moves up; porcelain → lavender gradient; hub 85%→100% with expanding ring; pulse down the link; "Meet Your Funds."; five $0.00 cards staggered 6 f apart |
| 240–509 | Paths draw one by one (40 f apart). Each pulse arrives, then the value counts up, progress fills, the card bumps, and unallocated falls. "Money that knows where to go." |
| 510–689 | Compact cards. Four rule chips with checks, linked to their funds. Protected-balance badge on Safety; trip-goal % on Goals. "Your priorities. Automatically coordinated." |
| 690–809 | Rules collapse into "Plan complete". Summary card $3,200 / $3,200 / $0. Funds grouped in one panel. "Every dollar has a purpose." ("purpose" in lavender) |
| 810–899 | Brand blue; connections converge; finium Personal, tagline, waitlist CTA (held ≈2.3 s) |

## Audio
No voice. A restrained excerpt of the project's own original master-film score (`public/audio/score.wav`, generated in code for this project; no third-party music). The cut is 0–26 s crossfaded into the score's outro, loudness-normalised to −18 LUFS. Files: `public/audio/purpose/score30.wav`, `score15.wav`. The film is fully readable muted.
