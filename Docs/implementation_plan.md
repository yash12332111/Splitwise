# SplitGlass — Phase-Wise Implementation Plan

> Derived from [`architecture.md`](./architecture.md)  
> Stack: React + TypeScript + Tailwind + shadcn/ui + Supabase

---

## Master Timeline

| Phase | Name | Est. Duration | Depends On |
|-------|------|---------------|------------|
| 1 | Foundation & Auth | 3–4 days | — |
| 2 | Dashboard & Friends | 2–3 days | Phase 1 |
| 3 | Groups | 2–3 days | Phase 1 |
| 4 | Expenses & Splits | 3–4 days | Phase 3 |
| 5 | Receipt Upload | 1–2 days | Phase 4 |
| 6 | Settlements | 2–3 days | Phase 4 |
| 7 | Security & Polish | 2–3 days | Phases 1–6 |
| 8 | Testing & Deployment | 2–3 days | Phase 7 |
| 9 | Pro Features | 3–5 days | Phase 8 |

---

## Phase 1 — Foundation & Auth

**Goal:** Bootstrap the project, configure Supabase, and implement full authentication.

### Task Checklist

- [ ] 1.1 Scaffold project with `npm create vite@latest ./ -- --template react-ts`
- [ ] 1.2 Install all dependencies: `tailwindcss`, `@supabase/supabase-js`, `shadcn/ui`, `react-router-dom`
- [ ] 1.3 Configure Tailwind with glassmorphism tokens (`backdrop-blur`, gradients, glass card utilities)
- [ ] 1.4 Create Supabase project; save `SUPABASE_URL` + `SUPABASE_ANON_KEY` to `.env.local`
- [ ] 1.5 Run `001_profiles.sql` — profiles table with DB trigger for `public_id` generation
- [ ] 1.6 Apply RLS on `profiles`: own profile writable; `public_id` readable by all authenticated users
- [ ] 1.7 Implement `AuthContext.tsx` — session state, login, logout, signup methods
- [ ] 1.8 Build `SignupPage.tsx` — Full Name, Username, Password fields → create auth user + profile row
- [ ] 1.9 Build `LoginPage.tsx` — Username + Password → `supabase.auth.signInWithPassword`
- [ ] 1.10 Implement protected route HOC — redirect unauthenticated users to `/login`

### Acceptance Criteria

- User can sign up, see Dashboard, refresh, and stay logged in (session persistence).
- Unauthenticated users visiting `/dashboard` are redirected to `/login`.
- Each new user has a unique `SG-XXXXXX` public ID in the `profiles` table.

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E1.1 | Duplicate username at signup | Show inline error: "Username already taken." Check before calling `supabase.auth.signUp`. |
| E1.2 | Public ID collision (`SG-XXXXXX`) | DB trigger retries generation up to 5 times with a `UNIQUE` constraint. Raise error if all attempts collide. |
| E1.3 | Network failure during profile INSERT after auth user created | Auth user exists but profile row is missing — orphaned account. Detect on next login by checking `profiles` existence; re-run INSERT if missing. |
| E1.4 | User submits signup form twice (double-click) | Disable submit button on first click; re-enable only on error. |
| E1.5 | Invalid email format used internally (username-to-email mapping) | Sanitise username to create a valid synthetic email e.g. `{username}@splitglass.app`. Validate username is alphanumeric only. |
| E1.6 | Session token expired mid-session | Supabase auto-refreshes; if refresh fails, force logout and redirect to `/login`. |
| E1.7 | Browser with cookies/localStorage disabled | Auth will fail silently. Show a clear error: "Please enable cookies to use SplitGlass." |
| E1.8 | Password too short | Enforce minimum 8 characters client-side before calling Supabase. |

---

## Phase 2 — Dashboard & Friends

**Goal:** Render live balance summary cards, activity feed, and friend search by public ID.

### Task Checklist

- [ ] 2.1 Build Dashboard layout — three glass cards: *You Owe*, *Owed to You*, *Net Balance*
- [ ] 2.2 Implement balance calculation query (aggregate `expense_splits` minus `settlements`)
- [ ] 2.3 Build activity feed — recent expenses + settlements sorted by `created_at DESC`
- [ ] 2.4 Build friend search input — lookup profile by `public_id` (SG-XXXXXX)
- [ ] 2.5 Build friend list display — names, avatars, public IDs
- [ ] 2.6 Implement responsive layout — stacked cards on mobile, grid on desktop
- [ ] 2.7 Add Dark/Light mode toggle with `ThemeContext` + Tailwind `dark:` classes

### Acceptance Criteria

- Balance cards update in real-time when an expense or settlement is added.
- Searching a valid `SG-XXXXXX` returns the correct user profile.
- Activity feed shows the latest 20 items.
- Dark/Light toggle persists to `localStorage`.

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E2.1 | User has no expenses or settlements yet | Show zero balances and empty state illustration (not blank whitespace). |
| E2.2 | Searching own public ID | Show friendly message: "That's you!" — don't add self as friend. |
| E2.3 | Searching a non-existent public ID | Show "No user found with that ID." |
| E2.4 | Net balance is exactly zero | Display "All settled up! 🎉" with a neutral colour, not red/green. |
| E2.5 | Large numbers (₹1,000,000+) | Use locale-aware formatting (`Intl.NumberFormat`) to prevent overflow. |
| E2.6 | Floating-point rounding drift in balance totals | Round all monetary values to 2 decimal places using `Math.round(val * 100) / 100`. |
| E2.7 | Activity feed with 0 items | Show empty state: "No recent activity. Add an expense to get started." |
| E2.8 | Rapid dark/light toggles causing flash of unstyled content | Read `localStorage` theme before first render; apply class to `<html>` in `index.html` script tag. |
| E2.9 | User is both payer and split member in same expense | Exclude payer's own split from "you owe" aggregation; only sum splits where `user_id != paid_by`. |

---

## Phase 3 — Groups

**Goal:** Full group CRUD with member management via public ID lookup.

### Task Checklist

- [ ] 3.1 Run `002_groups.sql` — create `groups` and `group_members` tables
- [ ] 3.2 Apply RLS: members see only their groups; only creator can update/delete
- [ ] 3.3 Build Create Group form — group name + invite members by `SG-XXXXXX`
- [ ] 3.4 Build Groups list page — glass cards with group name, member count, group balance
- [ ] 3.5 Build Group detail page — members list, expense list, group balance summary
- [ ] 3.6 Build Add/Remove member flow — search by public ID, confirm, add to `group_members`
- [ ] 3.7 Implement `useGroups` hook — CRUD + real-time Supabase subscription

### Acceptance Criteria

- Creator is auto-added as a member on group creation.
- A group with at least 2 members can have expenses added.
- Non-members cannot see or access a group (RLS enforced).
- Real-time update when another member adds an expense.

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E3.1 | Creating a group with an empty name | Client-side validation: "Group name is required." |
| E3.2 | Adding the same member twice | `UNIQUE(group_id, user_id)` constraint at DB level; show "User is already in this group." |
| E3.3 | Adding a non-existent public ID as member | Show "No user found" inline before INSERT. |
| E3.4 | Group with only 1 member (creator alone) | Allow creation but show warning: "Add at least one more member to split expenses." Disable "Add Expense" until 2+ members. |
| E3.5 | Deleting a group that has expenses | `ON DELETE CASCADE` handles DB cleanup; show confirm dialog: "This will permanently delete all expenses and settlements." |
| E3.6 | Non-creator tries to delete/update group | Button hidden in UI + RLS blocks at DB level. |
| E3.7 | Very long group name overflowing card | Truncate with CSS `text-overflow: ellipsis`; show full name in tooltip. |
| E3.8 | Member removed while they have unsettled balances | Block removal: "Settle all debts before removing a member." Check outstanding balance before DELETE. |
| E3.9 | Real-time subscription fires for a group the user just left | Unsubscribe from channel immediately after the user is removed from the group. |

---

## Phase 4 — Expenses & Splits

**Goal:** Expense creation with equal, percentage, and custom split modes; edit and delete support.

### Task Checklist

- [ ] 4.1 Run `003_expenses.sql` — create `expenses` and `expense_splits` tables
- [ ] 4.2 Apply RLS: group members can view/create; only expense creator can edit/delete
- [ ] 4.3 Build Expense form — Title, Amount, Paid By (dropdown), Split Type selector
- [ ] 4.4 Implement equal split: `Math.round((amount / memberCount) * 100) / 100`
- [ ] 4.5 Implement percentage split — per-user % inputs that must sum to exactly 100
- [ ] 4.6 Implement custom split — per-user amount inputs that must sum to total amount
- [ ] 4.7 Build Expense list — sorted by date, show payer + split type + amount
- [ ] 4.8 Build Edit Expense flow — recalculate + update all `expense_splits` rows atomically
- [ ] 4.9 Implement `useExpenses` hook — CRUD + split calculation helpers

### Acceptance Criteria

- All three split types save correctly to `expense_splits`.
- Editing an expense deletes old splits and inserts new ones in the same transaction.
- Percentages must sum to 100 before form submit is enabled.
- Custom amounts must sum to total before form submit is enabled.

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E4.1 | Expense amount = 0 or negative | DB `CHECK (amount > 0)`; client validation: "Amount must be greater than zero." |
| E4.2 | Equal split rounding leaves ₹0.01 remainder | Assign the remainder to the payer's own split to ensure sum is exact. |
| E4.3 | Percentage split doesn't sum to 100 | Disable submit; show live counter "Total: 97% — needs 3% more." |
| E4.4 | Custom split doesn't sum to total | Disable submit; show live deficit/surplus indicator. |
| E4.5 | Member added to group after expense was created | Existing expense splits are not retroactively changed. Only future expenses include new members. |
| E4.6 | Only 1 group member when creating expense | Show error: "You need at least 2 members to split an expense." |
| E4.7 | Payer is not included in the split | Payer must always be included in the split distribution. |
| E4.8 | Edit expense while another user is viewing it | Last-write wins. Real-time subscription updates the other user's view automatically. |
| E4.9 | Delete expense with associated settlement already recorded | Block deletion with warning, or cascade with explicit user confirmation dialog. |
| E4.10 | Very large number of members (50+) | Paginate member list in split form; use virtualization if > 20 rows. |
| E4.11 | Expense title contains XSS payload | React's built-in escaping handles display; Supabase parameterised queries prevent SQL injection. |

---

## Phase 5 — Receipt Upload

**Goal:** Optional receipt attachment (PNG/JPG/PDF) stored in Supabase Storage.

### Task Checklist

- [ ] 5.1 Create `receipts` bucket in Supabase Storage (private)
- [ ] 5.2 Apply storage policies — only group members can upload/view; path scoped to `expenseId/`
- [ ] 5.3 Build drag-and-drop upload component with file preview before upload
- [ ] 5.4 Validate file type (PNG, JPG, PDF only) and size (max 5 MB) client-side
- [ ] 5.5 On successful upload, store public URL in `expenses.receipt_url`
- [ ] 5.6 Build receipt viewer — image lightbox for PNG/JPG; new tab link for PDF

### Acceptance Criteria

- Only accepted file types can be selected (enforced by `accept` attribute + JS validation).
- Files > 5 MB are rejected with a clear error before upload starts.
- Receipt URL persists with the expense and is accessible to all group members.

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E5.1 | File has `.jpg` extension but wrong MIME type | Validate against `file.type` (MIME), not just the file extension. |
| E5.2 | Upload fails mid-transfer (network drop) | Show error toast; don't save `receipt_url` to expense. Allow retry. |
| E5.3 | Replacing receipt on existing expense | Delete old file from Storage before uploading the new one. |
| E5.4 | Receipt URL exposed to non-group members | Use Supabase Storage RLS or signed URLs with short TTL to restrict access. |
| E5.5 | PDF viewer not supported on all browsers | Fallback to "Download PDF" button if `<embed>` fails to render. |
| E5.6 | Expense deleted but receipt file remains in Storage | On expense DELETE, trigger a cleanup call to remove the corresponding Storage file. |
| E5.7 | Concurrent uploads for the same expense ID | Use `Date.now()` in the file path to prevent overwriting: `{expenseId}/{timestamp}.{ext}`. |
| E5.8 | Mobile drag-and-drop not supported | Provide a tap-to-pick fallback `<input type="file">` alongside the drag zone. |

---

## Phase 6 — Settlements

**Goal:** Record debt settlements between group members and auto-update all balance views.

### Task Checklist

- [ ] 6.1 Run `004_settlements.sql` — create `settlements` table
- [ ] 6.2 Apply RLS: group members can view/create settlements; no update/delete
- [ ] 6.3 Build Settle Up UI — select payee from group, show calculated amount owed, confirm
- [ ] 6.4 After INSERT, recalculate and refresh dashboard balance cards
- [ ] 6.5 Build Settlement history view — list of all settlements in a group with date + amount
- [ ] 6.6 Implement `useSettlements` hook — create settlement + fetch group history

### Acceptance Criteria

- Settlement amount cannot exceed what is actually owed.
- Dashboard balance updates immediately after settlement.
- Settlement history is read-only (no edit/delete).

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E6.1 | User tries to settle more than they owe | Cap input at actual owed amount; show "Maximum settleable amount: ₹X." |
| E6.2 | User tries to settle with themselves | Filter out self from payee dropdown; `paid_by != paid_to` enforced at DB level. |
| E6.3 | Settlement amount = 0 | DB `CHECK (amount > 0)`; disable confirm button if amount is 0. |
| E6.4 | Two users simultaneously settling the same debt | Both settlements are recorded (immutable ledger). Balances recalculate correctly from totals. |
| E6.5 | Group has no outstanding balances | Hide "Settle Up" button; show "All settled! 🎉" state. |
| E6.6 | Balance goes negative after settlement (over-settled) | Warn user: "This will result in {Person} owing you ₹X." Require explicit confirmation. |
| E6.7 | Very long settlement history (100+ entries) | Paginate history list (20 per page) with a "Load more" button. |

---

## Phase 7 — Security & Polish

**Goal:** Full RLS audit, glassmorphism UI consistency, responsiveness, and UX polish.

### Task Checklist

- [ ] 7.1 Audit all 6 tables for correct SELECT/INSERT/UPDATE/DELETE RLS policies
- [ ] 7.2 Run consolidated `005_rls_policies.sql` migration
- [ ] 7.3 Apply consistent glassmorphism — `backdrop-blur`, box-shadow, gradient borders across all pages
- [ ] 7.4 Test responsiveness at 375px, 768px, 1024px, 1440px viewports
- [ ] 7.5 Verify dark/light mode on every page and component
- [ ] 7.6 Add skeleton loaders for all async data (balances, expense list, group list)
- [ ] 7.7 Add toast notifications for all success/error states
- [ ] 7.8 Implement empty states for all lists (groups, expenses, settlements, activity feed)

### RLS Audit Checklist

| Table | SELECT | INSERT | UPDATE | DELETE | Verified |
|-------|--------|--------|--------|--------|----------|
| `profiles` | Own + public_id open | Signup only | Own | — | ☐ |
| `groups` | Members only | Auth users | Creator | Creator | ☐ |
| `group_members` | Group members | Creator | — | Creator | ☐ |
| `expenses` | Group members | Group members | Creator | Creator | ☐ |
| `expense_splits` | Group members | System | System | System | ☐ |
| `settlements` | Group members | Group members | — | — | ☐ |

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E7.1 | User guesses another group's UUID and calls API directly | RLS `USING` clause blocks the query at Postgres level regardless of client. |
| E7.2 | Anon key exposed in frontend JS bundle | Anon key is safe to expose publicly; RLS is the true security boundary. Document this. |
| E7.3 | User disables JavaScript to bypass client validation | All critical validation (amount > 0, split sums) must also exist as DB `CHECK` constraints. |
| E7.4 | Skeleton loaders flicker on fast connections | Add a minimum display time of 200ms to skeletons to prevent jarring flicker. |
| E7.5 | Toast notification queue overflow (rapid actions) | Limit to 3 visible toasts; queue the rest with auto-dismiss after 4 seconds. |
| E7.6 | Dark mode not applied to shadcn/ui dialog overlays | Ensure `dark` class is on `<html>` not `<body>`; shadcn reads from root element. |
| E7.7 | Glassmorphism blur not supported on older browsers | Add `@supports (backdrop-filter: blur())` fallback with solid semi-transparent background. |

---

## Phase 8 — Pro Features & Edge Cases

**Goal:** Implement standout portfolio features and thoroughly handle edge cases for a production-ready feel.

### Tasks

| # | Task | Details |
|---|------|---------|
| 8.1 | Invite-by-link DB | Run migration to add `invite_token` (UUID) to `groups` |
| 8.2 | Invite-by-link UI | Create `/join/:token` route. Unauth -> redirect to signup -> after signup, insert into `group_members` |
| 8.3 | Smart Settle (Debt Min) | Update `calculateMemberBalances` to minimize transactions. Edge case: rounding errors causing infinite loops. |
| 8.4 | Expense Categories | DB migration for `category` string. Update Expense form to select category. |
| 8.5 | Analytics Dashboard | Add `recharts` library. Create visual pie charts of expenses by category in Group View. |
| 8.6 | NLP Quick-Add Input | Add AI text input. Use Groq API for ultra-fast NLP parsing into structured JSON. |

### Edge Cases to Handle in Phase 8

**Invite-by-Link Edge Cases:**
- *Invalid/Expired Token:* Handle gracefully with a "Group not found or invite expired" toast.
- *Already a Member:* If user is already in `group_members`, just redirect to group page without error.
- *Auth Redirection:* After signing up from an invite link, ensure the original token is stored in `localStorage` to complete the join flow post-auth.

**Smart Settle Edge Cases:**
- *Floating Point Math:* Ensure all pairwise matchings use strict rounding to 2 decimal places to prevent leftover fractions (e.g. ₹0.01 debts).
- *Circular Debts:* Ensure the greedy algorithm successfully collapses circular paths (A -> B -> C -> A).

**Analytics Edge Cases:**
- *Empty State:* Display a placeholder "No spending data yet" when a group has 0 expenses.
- *Uncategorized Expenses:* Fallback nicely for legacy expenses that do not have a category assigned.

---

## Phase 9 — Testing & Deployment

**Goal:** End-to-end testing, production build, and Vercel + Supabase deployment.

### Task Checklist

- [ ] 9.1 E2E test: Signup → Login → Dashboard (full auth flow)
- [ ] 9.2 E2E test: Create Group → Add 2 members → View group detail
- [ ] 9.3 E2E test: Create expense (all 3 split types) → Edit → Delete
- [ ] 9.4 E2E test: Upload receipt → View receipt → Delete expense (verify Storage cleanup)
- [ ] 9.5 E2E test: Settle debt → Verify dashboard balance update
- [ ] 9.6 Run `npm run build`; verify bundle size < 500 KB gzipped
- [ ] 9.7 Deploy frontend to Vercel; configure env vars
- [ ] 9.8 Configure Supabase production project (separate from dev); run all migrations in order

### Deployment Checklist

- [ ] `.env.local` is in `.gitignore` — never committed
- [ ] `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` added to Vercel environment variables
- [ ] Supabase Auth → Site URL set to the production Vercel domain
- [ ] CORS on Supabase allows the Vercel deployment domain
- [ ] `npm run build` passes with 0 TypeScript errors

### Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| E9.1 | Vercel deployment uses dev Supabase env vars | Use Vercel environment scopes (Production / Preview / Development) to separate configs. |
| E9.2 | Build fails due to TypeScript strict errors | Run `tsc --noEmit` in CI before deploying; fix all type errors. |
| E9.3 | Supabase free tier limits hit (500 MB DB, 1 GB Storage) | Document limits in README; monitor via Supabase dashboard. |
| E9.4 | Old JS bundles cached in browser after redeployment | Vite outputs content-hash filenames; Vercel CDN handles cache invalidation automatically. |
| E9.5 | Deep-link to `/groups/abc` returns 404 on Vercel | Add `vercel.json` rewrite: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`. |
| E9.6 | RLS not enabled on production tables | Verify via Supabase dashboard → Table Editor → RLS toggle for each table after migration. |
| E9.7 | API rate limiting on Supabase free tier | Add 300ms debounce on search inputs; implement client-side caching with `useMemo`. |

---

## Cross-Cutting Concerns

These apply to **all phases** throughout development.

### Error Handling Strategy
- **Network errors**: Catch all Supabase errors, show descriptive toast, log to console.
- **Unexpected nulls**: Use TypeScript strict null checks; never assume a DB row exists.
- **Concurrent mutations**: Use optimistic UI updates with rollback on failure.

### Performance
- Paginate all list queries to 20 items; implement infinite scroll or "Load more".
- Memoize expensive balance calculations with `useMemo`.
- Debounce friend/member search inputs by 300ms.

### Accessibility
- All interactive elements must have `aria-label` where icon-only.
- Colour contrast ratio ≥ 4.5:1 for all text (WCAG AA).
- Full keyboard navigation for modals and dropdowns.

### Code Quality
- All components typed with TypeScript interfaces from `lib/types.ts`.
- No `any` types without explicit comment justification.
- Custom hooks abstract all Supabase calls — pages contain no direct Supabase imports.

---

*Implementation Plan generated from [`architecture.md`](./architecture.md)*
