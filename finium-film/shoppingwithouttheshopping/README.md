# FINIUM — Shopping Without the Shopping (32s concept film)

Comps: `FiniumShoppingWithoutTheShopping` (1080×1920, 960f), `FiniumShoppingWithoutTheShoppingLandscape` (1920×1080, its own layout), `FiniumShoppingWithoutTheShopping15` (450f: instruction → comparison → permission check → approval → brand).

Files: `state.ts` (the shared SCENARIO in integer cents, eligibility, the derived selection, the stage machine requested → parsed → compared → proposed → permission_checked → awaiting_approval → approved → executed → confirmed, and the per-frame `verifyFrame`), `components.tsx` (DelegatedTaskCard, ShoppingBasket, ProductItemRow, UserPreferenceChip, SearchProgress, MerchantComparisonCard, TotalPriceBreakdown, SpendingAuthority, FinancialAllocationCard, PolicyEvaluation, ApprovalRequest, ExecutionConfirmation, ActivitySummary, TransactionReceipt, ConceptDisclosure; BrandEndCard comes from the shared kit), `Film.tsx` (timeline and both layouts), `verify.ts`.

Verified on every rendered frame and by `verify.ts` across all 960 frames:
- The limit is $150. A $148.20 and B $139.60 are eligible; C $156.80 is excluded.
- The selected merchant is the lowest eligible total, B, and it is derived, not hard-coded.
- The execution target can only be an eligible merchant.
- No order is placed before approval (f722); execution follows at f742.
- The allocation stays at $320 until confirmation (f762), then settles at $180.40.

The totals are the same assumed basket plus tax plus delivery (A 132.40+8.80+7.00, B 124.80+8.30+6.50, C 140.80+9.40+6.60). They are fictional, not live prices.

Silent (no authorized soundtrack supplied). Product concept — in development.
