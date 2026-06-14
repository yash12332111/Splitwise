# Phase 2 — Dashboard & Friends

**Status:** ✅ Complete  
**Goal:** Build the main dashboard with live balance summary cards, an activity feed, and a friend search system using `SG-XXXXXX` public IDs.

---

## Source Files

### Hooks
| File | Purpose |
|------|---------|
| [`src/hooks/useDashboard.ts`](../../../src/hooks/useDashboard.ts) | Fetches user balance (totalOwed, totalOwedToYou, netBalance) and recent activity feed from Supabase |

### Components — Dashboard
| File | Purpose |
|------|---------|
| [`src/components/dashboard/BalanceCards.tsx`](../../../src/components/dashboard/BalanceCards.tsx) | Three glass cards showing "You Owe", "Owed to You", "Net Balance" with colour-coded values and skeleton loaders |
| [`src/components/dashboard/ActivityFeed.tsx`](../../../src/components/dashboard/ActivityFeed.tsx) | Recent expense/settlement activity list with relative timestamps |
| [`src/components/dashboard/FriendSearch.tsx`](../../../src/components/dashboard/FriendSearch.tsx) | Search bar to look up users by their `SG-XXXXXX` public ID |

### Pages
| File | Purpose |
|------|---------|
| [`src/pages/DashboardPage.tsx`](../../../src/pages/DashboardPage.tsx) | Main dashboard page — assembles BalanceCards + ActivityFeed + FriendSearch |

---

## Key Design Decisions

- **Balance Calculation:** Done client-side in `useDashboard.ts` by aggregating `expense_splits` — sums up amounts where `paid_by != user` (you owe) and `paid_by = user` (owed to you).
- **Skeleton Loaders:** All data-dependent UI shows `.skeleton` shimmer cards while loading.
- **Friend Search:** Looks up `profiles` table by `public_id` — only works for exact `SG-XXXXXX` match.
- **Route:** `/dashboard` — protected, requires login.
