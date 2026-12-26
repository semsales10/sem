# FINIUM — FIVE FINANCIAL RESPONSIBILITIES YOU COULD DELEGATE (30 s)

`FiniumFiveFinancialResponsibilities`: 900 frames at 30fps, 1080×1920. `…Landscape` (1920×1080) uses its own layout. `…15` is the 15s cut, `…Clip1`–`…Clip5` are the standalone clips (150 frames each), and `…Carousel` holds seven 1080×1350 slides.

The film is **silent by design**. The brief allows a soundtrack only if an authorized one is supplied, and none was. Each file carries a silent AAC track so it plays on every platform. There is no narration and there are no characters.

## One system, five responsibilities

The five task cards never leave the frame. They start as an incomplete network around the Finium hub. Each card in turn opens into the stage and runs its demonstration, then closes back into a strip of chips connected to the hub. At the end, all five return to the network, now complete.

| # | Frames | Principal transformation | States shown | What is not shown |
|---|---|---|---|---|
| Hook | 0–89 | Five task cards and an incomplete dashed network; "5 financial responsibilities you could delegate."; card 1 moves forward and opens | — | — |
| 1 | 90–209 | Three fictional transactions fly into the Groceries, Utilities and Dining buckets, followed by a "Change category" review option | Identified → Organized | "Categorizing records only — no money is moved." |
| 2 | 210–329 | The transaction rows become markers on a timeline, expected future markers appear, and the three charges consolidate into "Streaming subscription — $15/month" | Identified → Awaiting review | "Detection only — nothing is cancelled or changed." |
| 3 | 330–449 | A $955.00 bills allocation connects to Rent ($900) and Internet ($55). A permission check appears, then a stepper: Identified, then Prepared, while Authorized and Paid stay locked | Identified → Prepared | "Prepared, not paid — no payment is sent without your authorization." |
| 4 | 450–569 | Emergency reserve: $200 planned plus a dashed $100 proposal, shown against your approved rule; the proposal turns solid and the total counts to $300 | Proposed → Planned | "Planned inside Finium — no external bank transfer is made." |
| 5 | 570–689 | Merchants A $72, B $68 and C $79, with bars on a zero baseline; B is highlighted, then "Recommended option — $68" with Approve and Not now buttons, neither pressed | Awaiting approval | "Fictional merchants and comparable baskets — nothing is purchased." |
| Control | 690–785 | Deep navy. The five cards connect to the hub through an authorization ring. Pills appear: Your priorities, Your boundaries, Your decisions. "Delegate the work. Keep the control." | Each card keeps its state | No security or automation guarantees |
| Brand | 786–899 | A blue bloom from the hub; finium Personal, the tagline, "Join the waitlist — finium.si" and "Product concept — in development." | — | The brand and CTA hold together for 2.1s |

A disclosure stays on screen from frame 10 to 785: "Product concept — in development · All amounts and merchants are fictional."

Load-time checks stop the render if a figure is wrong. They confirm that:

- the bill allocation equals the bills ($955.00)
- $200 + $100 = $300
- Merchant B is the lowest total

## Source

- `components.tsx`:
  - The required components: ResponsibilityCounter, TransactionClassificationCard, RecurringSubscriptionCard, BillPreparationCard, SavingsAllocationCard, MerchantComparisonCard, AuthorizationBoundary, FinancialWorkflowHub, ProductConceptDisclosure, plus KineticHeadline and BrandEndCard from the shared kit.
  - Supporting pieces: TaskCard (one card in two forms, compact and stage) and StatePill.
- `Film.tsx`: the keyframed card choreography and three layouts (vertical, landscape, 1080×1350 carousel). It also defines `CUT15`, `DelegateClip` and `CAROUSEL`.
