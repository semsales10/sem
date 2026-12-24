# Finium — Financial Autopilot · financial state transition verification

All values are fictional. Every frame of the 54 s master (1,620 frames) was evaluated by `verify.ts` and by the film itself (`verifyFrame` runs inside every rendered frame, so a completed render is a passed check).

## Stage transitions

| Frame | Time | Stage | What changes |
|---:|---:|---|---|
| 330 | 11.00 s | `income_received` | Paycheck $3,200 received |
| 380 | 12.67 s | `income_allocated` | Allocated to five Funds by your approved priorities |
| 540 | 18.00 s | `obligation_identified` | Rent $1,050 and Internet $65 identified |
| 556 | 18.53 s | `funds_reserved` | $1,115 reserved inside Essentials (not deducted) |
| 572 | 19.07 s | `action_permitted` | Recurring payments within your approved rules |
| 590 | 19.67 s | `payment_initiated` | Payments initiated |
| 616 | 20.53 s | `payment_confirmed` | Rent then Internet confirmed; Essentials $1,450 → $335 |
| 790 | 26.33 s | `spending_recorded` | Recorded grocery purchase $85; Everyday $650 → $565 |
| 960 | 32.00 s | `unexpected_expense_proposed` | Repair $200 proposed from Safety; nothing changes |
| 1236 | 41.20 s | `approval_required` | Ask-first rule: approval requested |
| 1300 | 43.33 s | `approval_received` | Simulated explicit approval |
| 1330 | 44.33 s | `repair_payment_confirmed` | Repair confirmed; Safety $350 → $150 |
| 1400 | 46.67 s | `financial_state_reconciled` | $3,200 − $1,400 = $1,800 across Funds |

## Per-item timeline (frames)

| Item | Identified | Reserved | Permission checked | Initiated | Confirmed | Receipt |
|---|---:|---:|---:|---:|---:|---|
| Rent $1,050.00 | 540 | 556 | 572 | 590 | 616 | RNT-0601 |
| Internet $65.00 | 552 | 568 | 584 | 606 | 640 | NET-0603 |
| Groceries $85.00 (recorded purchase) | — | — | — | — | 790 | transaction record |
| Repair $200.00 | proposed 960 | evaluated 1010 | approval required 1236, approved 1300 | 1306 | 1330 | illustrative |

## Final state (frame 1619)

| Fund | Allocated | Final |
|---|---:|---:|
| ess | $1,450.00 | $335.00 |
| every | $650.00 | $565.00 |
| safe | $350.00 | $150.00 |
| goals | $450.00 | $450.00 |
| grow | $300.00 | $300.00 |

Received $3,200.00 − confirmed spending $1,400.00 (Rent 1,050 + Internet 65 + Groceries 85 + Repair 200) = remaining allocated $1,800.00.

## Invariants checked on every frame

- Funds + unallocated + confirmed spending = received (exact, in cents)
- No Fund holds money before the paycheck is received
- Reserved obligations are not deducted until their payment is confirmed (no double deduction)
- No repair payment before explicit approval; approval precedes initiation and confirmation
- Safety never falls below the protected $150 once allocation is complete
- A proposal never modifies Safety; only the confirmed payment does
- Goals and Long-term growth unchanged after allocation; the repair draws on Safety only

Result: **PASS** — 1,620 / 1,620 frames.
