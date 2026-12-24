# FINIUM — One Financial Life (26 s product-concept film)

Compositions (in `src/Root.tsx`):
- `FiniumOneFinancialLife`: 1080×1920, 780 frames.
- `FiniumOneFinancialLifeLandscape`: 1920×1080, 780 frames. It has its own radial layout and is not a crop of the vertical.
- `FiniumOneFinancialLife15`: 1080×1920, 450 frames. A re-timed edit that reads from the same master timeline.

The film is silent. No voice is used, and no instrumental track was supplied.

## Files
- `components.tsx`: FinancialAccountCard, LiabilityCard, FinancialHub (the real Finium mark), ConnectionPath (path-length draw plus masked dotted flow), RelationshipCard and RelationshipLabel, AccountStateIndicator (isolated → connected), FinancialStateSummary, PermissionIndicator, ConceptDisclosure. AnimatedCurrency, BrandEndCard (master-film Wordmark, undistorted) and ClipHeadline are reused from `../purpose/components.tsx`.
- `Film.tsx`: data (`ACCOUNTS`, `CATS`, `RELS`), timing helpers, per-format `layout()`, `OneFilm`, and `OneCut15` with its `CUT` table.

## Figures (fictional, integer cents)
| Account | Balance |
|---|---|
| Checking | $4,200 |
| Savings | $1,800 |
| Investments | $600 |
| Credit card (owed) | $450 |
| Auto loan (owed) | $4,800 |

- Cash $6,000 = Checking + Savings.
- Investments $600.
- Outstanding debt $5,250 = Credit card + Auto loan.

Each category value is the sum of the balances whose pulse has arrived. `assertEq` checks the category totals at module load, and checks every rendered frame from 600 onward. A failure stops the render.

The S2 pulses run from account to hub, meaning information becoming connected, not money moving. The film shows no transfers, returns, projections or invented savings. "Connected with your permission" makes no claim about moving money.

## Timeline (frames)
| Frames | Scene |
|---|---|
| 0–119 | Five isolated cards, each with its own status rhythm, and a camera pull-back. "Your money lives everywhere." |
| 120–239 | Porcelain → lavender. Cards move into the network and the hub reveals. Connections stagger 11 f apart; each one adds a settle, an outline, a pulse to the hub and "Connected". "What if it all worked together?" |
| 240–449 | Five relationships unfold one by one, 34 f apart: Recurring obligations, Cash reserve + Financial goal, Financial plan, Upcoming repayment, Long-term position. "Not just connected accounts. A **connected** financial life." |
| 450–629 | Three summaries grow out of the hub. Accounts become secondary and pulse their balances into the categories. Permission indicator. "One place to understand your financial life." |
| 630–689 | A synchronised pulse runs across every connection. "One financial life." |
| 690–779 | Cards converge; Finium blue; finium Personal, tagline and waitlist CTA. |
