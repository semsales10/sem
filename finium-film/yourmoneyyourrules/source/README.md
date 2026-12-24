# FINIUM — Your Money. Your Rules. (28s concept film)

Comps: `FiniumYourMoneyYourRules` (1080×1920, 840f), `FiniumYourMoneyYourRulesLandscape` (1920×1080), `FiniumYourMoneyYourRules15` (450f re-timed cut).
Files: `components.tsx` (PermissionManifest, AuthorizationRule, PermissionToggle, SpendingLimit, ProtectedBalanceCard, ProposedActionCard, PolicyEvaluation, ApprovalRequest, BlockedActionIndicator, IllustrativeExecutionReceipt, AuditHistory, FiniumBrandEndCard), `Film.tsx` (timeline + layouts).

Logic: one `evaluate()` policy (LIMIT = 15000 cents, RESERVE = 100000) decides each action's outcome; the action states, payment path and activity record all read from it. Load-time asserts: outcomes are authorized / blocked / approval; authorization precedes execution; block precedes any execution; money moved = $124.60 only. The post-boundary path can only draw for an authorized action. Approve is never selected; Decline is a simulated, explicit choice.

Timeline: S1 0–149 manifest · S2 150–299 $124.60 checked → authorized → executed → receipt · S3 300–479 $185.00 exceeds $150 → blocked at the boundary, "No money moved" · S4 480–659 $12.99/month pending → Decline → "No subscription authorized" · S5 660–749 activity record + protected $1,000 · S6 750–839 brand (CTA held ~2.8s).
Silent (no authorized soundtrack supplied). Product concept — in development.
