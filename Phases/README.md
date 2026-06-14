# SplitGlass — Phase Index

A quick reference to all development phases. Click any phase to see its files, design decisions, and status.

---

## Progress Overview

| Phase | Name | Status | Key Files |
|-------|------|--------|-----------|
| [Phase 1](./Phase-1-Foundation-Auth/README.md) | Foundation & Auth | ✅ Complete | `AuthContext`, `LoginPage`, `SignupPage`, `001_profiles.sql` |
| [Phase 2](./Phase-2-Dashboard-Friends/README.md) | Dashboard & Friends | ✅ Complete | `DashboardPage`, `BalanceCards`, `ActivityFeed`, `FriendSearch` |
| [Phase 3](./Phase-3-Groups/README.md) | Groups | ✅ Complete | `GroupsPage`, `GroupDetailPage`, `useGroups`, `002_groups.sql` |
| [Phase 4](./Phase-4-Expenses-Splits/README.md) | Expenses & Splits | ✅ Complete | `ExpenseForm`, `ExpenseCard`, `useExpenses`, `003_expenses.sql` |
| [Phase 5](./Phase-5-Receipt-Upload/README.md) | Receipt Upload | 🔜 Not Started | `useReceiptUpload`, `ReceiptUpload`, `004_storage.sql` |
| [Phase 6](./Phase-6-Settlements/README.md) | Settlements | 🔜 Not Started | `useSettlements`, `DebtSummary`, `SettleModal`, `005_settlements.sql` |
| [Phase 7](./Phase-7-Security-Polish/README.md) | Security & Polish | 🔜 Not Started | `useRealtime`, `ErrorBoundary`, RLS audit |
| [Phase 8](./Phase-8-Testing-Deployment/README.md) | Testing & Deployment | 🔜 Not Started | Vitest tests, CI/CD, Vercel deploy |

---

## Source Folder Structure

```
src/
├── App.tsx                         # Router (updated each phase)
├── main.tsx                        # Entry point
├── index.css                       # Design tokens & global styles
├── lib/
│   ├── supabase.ts                 # Phase 1 — Supabase client
│   ├── types.ts                    # Phase 1 — All TypeScript types
│   └── utils.ts                    # Phase 1 — Utility functions
├── context/
│   ├── AuthContext.tsx             # Phase 1 — Auth state & actions
│   └── ThemeContext.tsx            # Phase 1 — Dark/light theme
├── hooks/
│   ├── useDashboard.ts             # Phase 2 — Balance & activity
│   ├── useGroups.ts                # Phase 3 — Group CRUD
│   └── useExpenses.ts              # Phase 4 — Expense CRUD
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.tsx      # Phase 1 — Route guards
│   ├── layout/
│   │   ├── GlassCard.tsx           # Phase 1 — Glass container
│   │   ├── Toast.tsx               # Phase 1 — Notifications
│   │   └── Navbar.tsx              # Phase 1 + Phase 3 — Navigation
│   ├── dashboard/
│   │   ├── BalanceCards.tsx        # Phase 2
│   │   ├── ActivityFeed.tsx        # Phase 2
│   │   └── FriendSearch.tsx        # Phase 2
│   ├── groups/
│   │   ├── GroupCard.tsx           # Phase 3
│   │   ├── CreateGroupModal.tsx    # Phase 3
│   │   └── MemberList.tsx          # Phase 3
│   └── expenses/
│       ├── ExpenseCard.tsx         # Phase 4
│       ├── ExpenseForm.tsx         # Phase 4
│       └── ExpenseList.tsx         # Phase 4
└── pages/
    ├── LoginPage.tsx               # Phase 1
    ├── SignupPage.tsx              # Phase 1
    ├── DashboardPage.tsx           # Phase 2
    ├── GroupsPage.tsx              # Phase 3
    └── GroupDetailPage.tsx         # Phase 3 + Phase 4

supabase/migrations/
├── 001_profiles.sql                # Phase 1
├── 002_groups.sql                  # Phase 3
└── 003_expenses.sql                # Phase 4
```
