# Phase 6 — Settlements

**Status:** 🔜 Not Started  
**Goal:** Allow users to record debt settlements between group members. Show who owes whom, calculate the minimum number of transactions to settle all debts, and mark them as paid.

---

## Planned Files

### Database Migrations
| File | Purpose |
|------|---------|
| `supabase/migrations/005_settlements.sql` | Creates `settlements` table (group_id, paid_by, paid_to, amount) with RLS |

### Source Files

#### Hooks
| File | Purpose |
|------|---------|
| `src/hooks/useSettlements.ts` | Fetches settlements for a group, `recordSettlement()`, `deleteSettlement()` |
| `src/hooks/useBalanceSummary.ts` | Computes net owed amounts per person within a group using expense + settlement data |

#### Components
| File | Purpose |
|------|---------|
| `src/components/settlements/DebtSummary.tsx` | Visual list of "A owes B ₹X" relationships within a group, with "Settle" button |
| `src/components/settlements/SettleModal.tsx` | Confirmation modal to record a settlement payment |
| `src/components/settlements/SettlementList.tsx` | History list of past settlements in a group |
| `src/components/settlements/SimplifyDebts.tsx` | "Simplify Debts" feature — minimizes transaction count using debt consolidation algorithm |

#### Updated Files
| File | Change |
|------|--------|
| `src/pages/GroupDetailPage.tsx` | Add "Balances" tab alongside "Expenses" in the right panel |
| `src/hooks/useDashboard.ts` | Factor in settlements when calculating net balance on the dashboard |

---

## Implementation Notes

- **Simplify Debts Algorithm:** Uses a min-heap / greedy approach to reduce N pairwise debts to minimum transactions.
- **Settlement Recording:** A settlement is a one-way payment — it reduces the `paid_to` user's debt to the `paid_by` user.
- **Balance Formula:** `net_owed(A→B) = sum(expense_splits where paid_by=B, user=A) - sum(settlements where paid_by=A, paid_to=B)`
