# FINIUM — Bills Without the Work (30 s product-concept film)

Compositions (in `src/Root.tsx`):
- `FiniumBillsWithoutTheWork`: 1080×1920, 900 frames.
- `FiniumBillsWithoutTheWorkLandscape`: 1920×1080, 900 frames. It has its own layout and is not a crop of the vertical.
- `FiniumBillsWithoutTheWork15`: 1080×1920, 450 frames. A re-timed edit that reads from the same master timeline.

The film is silent. No voice is used, and no soundtrack was supplied.

## Files
- `components.tsx`:
  - BillNotification / RecurringObligationCard: one shared element that morphs from a notification into a panel row.
  - MonthlyObligationsPanel, ReserveBalanceCard, RemainingReserve, BillStatusPill, WorkflowProgress, CalendarIndicator, SubscriptionPriceChange, ApprovalRequestCard, SimulatedApproval, PaymentConfirmation, PermissionIndicator, BillsDisclosure.
  - BrandEndCard and ClipHeadline are reused from `../purpose/components.tsx`, and ConnectionPath from `../one/components.tsx`.
- `Film.tsx`:
  - Data: `OBLIGATIONS`, each with a fixed id and amount.
  - State machine: `statusOf(i, f)`.
  - Money: `reservedSum` / `paidSum`.
  - Per-format `layout()`, `BillsFilm`, and `BillsCut15` with its `CUT` table.

## Figures (fictional, integer cents)
| Bill | Amount |
|---|---|
| Rent | $1,050 |
| Electricity | $95 |
| Internet | $65 |
| Insurance | $140 |
| Streaming | $20 (was $15) |

- Total: $1,370.
- Essentials Fund: $1,450 → reserved $1,370, remaining $80.
- Fund balance = $1,450 − paid. "Reserved" counts unpaid bills only.
- When Rent and Internet are confirmed ($1,115), the balance becomes $335, reserved becomes $255, and remaining stays $80. Nothing is deducted twice.
- The film asserts every frame that nothing is paid before it is reserved. From frame 420 it asserts that reserved = $1,370 and remaining = $80.
- At load it asserts the order: permission indicator < authorized < initiated < confirmed, for both example payments.
- Streaming ends as "Cancellation request sent". It is not marked cancelled, and its $20 stays reserved.

## State sequence
| Bill | States |
|---|---|
| All | Identified → Reserved (as the fund pulse arrives) → Ready for payment |
| Rent, Internet | Authorized → Payment initiated → Confirmed, then a receipt, then moved under "Paid this month" |
| Electricity, Insurance | Scheduled · reserved |
| Streaming | Scheduled · reserved → Price change → Awaiting your decision → (simulated approval of "Request cancellation") → Cancellation request sent |

## Timeline (frames)
| Frames | Scene |
|---|---|
| 0–119 | Notifications; camera pulls out. "Bills. Renewals. Due dates." / "Every single month." |
| 120–269 | Shared-element morph into the panel; total $1,370; calendar lights the due dates. "One coordinated financial plan." |
| 270–449 | Essentials Fund; paths and pulses reserve each bill. "Money set aside. Before it's needed." |
| 450–599 | Permission indicator, two authorized payments, receipts, rows reordered. "Authorized. Initiated. Confirmed." |
| 600–779 | Price change, approval request (held about 2.5 s), simulated choice, request sent. "Routine work, coordinated. Important decisions, yours." |
| 780–899 | Panel recedes; the Fund settles; brand close with "Bills without the work." and the CTA (about 2 s). |
