# Phase 4 — Expenses & Splits

**Status:** ✅ Complete  
**Goal:** Add, edit, and delete expenses within groups. Support three split modes: Equal, Percentage, and Custom. Show per-user share on each expense card.

---

## Database Migrations

| File | Purpose |
|------|---------|
| [`supabase/migrations/003_expenses.sql`](../../../supabase/migrations/003_expenses.sql) | Creates `expenses` and `expense_splits` tables. Includes `get_my_expense_ids()` SECURITY DEFINER function. Full RLS policies for group-member-scoped access. |

---

## Source Files

### Hooks
| File | Purpose |
|------|---------|
| [`src/hooks/useExpenses.ts`](../../../src/hooks/useExpenses.ts) | `useExpenses(groupId)` — fetches all expenses with splits and payer profiles. `createExpense()` inserts expense + splits atomically (rolls back on split failure). `updateExpense()` replaces old splits. `deleteExpense()` cascades via FK. |

### Components — Expenses
| File | Purpose |
|------|---------|
| [`src/components/expenses/ExpenseCard.tsx`](../../../src/components/expenses/ExpenseCard.tsx) | Collapsible expense card — shows title, amount, payer, split type badge, "your share" highlighted in red/green. Expands to show full per-member breakdown. Creator gets Edit/Delete buttons. Emoji auto-detected from title keywords. |
| [`src/components/expenses/ExpenseForm.tsx`](../../../src/components/expenses/ExpenseForm.tsx) | Create/Edit expense modal — title input, amount, paid-by dropdown (group members), 3 split mode tabs (Equal/Percentage/Custom) with live validation counters. Disabled submit until split is valid. |
| [`src/components/expenses/ExpenseList.tsx`](../../../src/components/expenses/ExpenseList.tsx) | Expense list container — header with "Add Expense" button, skeleton loaders, empty state, and wires up ExpenseForm for create/edit. |

### Updated Files
| File | Change |
|------|--------|
| [`src/pages/GroupDetailPage.tsx`](../../../src/pages/GroupDetailPage.tsx) | Right panel replaced from placeholder to live `ExpenseList` component. `canAddExpense` gating (requires ≥2 members). |

---

## Key Design Decisions

- **Atomic Create:** `createExpense()` inserts to `expenses` first, then inserts all `expense_splits`. If splits fail, the expense is rolled back (deleted).
- **Split Validation:**
  - `equal` — always valid (auto-calculated with rounding remainder assigned to first member)
  - `percentage` — submit disabled until percentages sum exactly to 100%
  - `custom` — submit disabled until per-member amounts sum to total expense amount
- **Payer Display:** `expense_splits` stores everyone's *share*, not what they owe. Balance is derived by combining `paid_by` + `splits` — if you paid, others owe you their share; if someone else paid, you owe them your share.
- **RLS Safety:** `get_my_expense_ids()` SECURITY DEFINER function avoids recursion when checking split access via expense → group → group_members chain.
- **Emoji Detection:** `getExpenseEmoji()` maps common keywords (food, cab, hotel, etc.) to relevant emojis for visual scanning.
