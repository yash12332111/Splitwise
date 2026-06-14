# SplitGlass — Phase-Wise Architecture

## Overview

SplitGlass is a production-ready expense-splitting web app built with React + TypeScript + Tailwind + shadcn/ui on the frontend and Supabase (Auth, PostgreSQL, Storage) on the backend, featuring a premium glassmorphism design system.

---

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                 │
│  React + TypeScript + Tailwind + shadcn/ui          │
│  ┌───────────┐ ┌──────────┐ ┌───────────────────┐  │
│  │ Auth Pages│ │Dashboard │ │ Groups/Expenses   │  │
│  └─────┬─────┘ └────┬─────┘ └────────┬──────────┘  │
│        └─────────────┼────────────────┘             │
│                      │                              │
│              Supabase JS Client                     │
└──────────────────────┼──────────────────────────────┘
                       │ HTTPS
┌──────────────────────┼──────────────────────────────┐
│                 SUPABASE PLATFORM                   │
│  ┌───────────┐ ┌─────┴──────┐ ┌──────────────────┐ │
│  │   Auth    │ │  PostgREST │ │    Storage        │ │
│  │ (JWT)     │ │  (REST API)│ │  (Receipts)       │ │
│  └─────┬─────┘ └─────┬──────┘ └────────┬─────────┘ │
│        └──────────────┼─────────────────┘           │
│              ┌────────┴────────┐                    │
│              │   PostgreSQL    │                    │
│              │  + RLS Policies │                    │
│              └─────────────────┘                    │
└─────────────────────────────────────────────────────┘
```

---

## Project Structure

```
splitglass/
├── public/
├── src/
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components
│   │   ├── auth/                # Login, Signup forms
│   │   ├── dashboard/           # Balance cards, activity feed
│   │   ├── groups/              # Group list, create, detail
│   │   ├── expenses/            # Expense form, list, splits
│   │   ├── settlements/         # Settlement list, settle button
│   │   └── layout/              # Navbar, Sidebar, GlassCard
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── GroupsPage.tsx
│   │   ├── GroupDetailPage.tsx
│   │   ├── ExpensesPage.tsx
│   │   └── SettlementsPage.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useGroups.ts
│   │   ├── useExpenses.ts
│   │   └── useSettlements.ts
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client init
│   │   ├── types.ts             # TypeScript interfaces
│   │   └── utils.ts             # Helpers (ID generator, formatters)
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                # Tailwind + glassmorphism tokens
├── supabase/
│   └── migrations/
│       ├── 001_profiles.sql
│       ├── 002_groups.sql
│       ├── 003_expenses.sql
│       ├── 004_settlements.sql
│       └── 005_rls_policies.sql
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## Database Schema

### Tables

```sql
-- 1. profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  public_id TEXT UNIQUE NOT NULL,    -- Format: SG-XXXXXX
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. groups
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id) NOT NULL,
  invite_token UUID UNIQUE DEFAULT gen_random_uuid(), -- Phase 9: Invite by link
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. group_members
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- 4. expenses
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  paid_by UUID REFERENCES profiles(id) NOT NULL,
  split_type TEXT NOT NULL CHECK (split_type IN ('equal','percentage','custom')),
  category TEXT DEFAULT 'general', -- Phase 9: Analytics
  receipt_url TEXT,
  created_by UUID REFERENCES profiles(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. expense_splits
CREATE TABLE expense_splits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  UNIQUE(expense_id, user_id)
);

-- 6. settlements
CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  paid_by UUID REFERENCES profiles(id) NOT NULL,
  paid_to UUID REFERENCES profiles(id) NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### ER Diagram

```mermaid
erDiagram
    PROFILES ||--o{ GROUPS : creates
    PROFILES ||--o{ GROUP_MEMBERS : joins
    GROUPS ||--o{ GROUP_MEMBERS : has
    GROUPS ||--o{ EXPENSES : contains
    PROFILES ||--o{ EXPENSES : pays
    EXPENSES ||--o{ EXPENSE_SPLITS : splits_into
    PROFILES ||--o{ EXPENSE_SPLITS : owes
    GROUPS ||--o{ SETTLEMENTS : settles_in
    PROFILES ||--o{ SETTLEMENTS : pays_or_receives
```

---

## Phase 1 — Foundation & Auth

**Goal:** Project scaffolding, Supabase setup, authentication flow.

### Tasks

| # | Task | Details |
|---|------|---------|
| 1.1 | Scaffold project | `npm create vite@latest ./ -- --template react-ts` |
| 1.2 | Install deps | `tailwindcss`, `@supabase/supabase-js`, `shadcn/ui`, `react-router-dom` |
| 1.3 | Configure Tailwind | Add glassmorphism utilities (`backdrop-blur`, custom gradients) |
| 1.4 | Supabase project | Create project, get `SUPABASE_URL` + `SUPABASE_ANON_KEY` |
| 1.5 | Run migrations | `001_profiles.sql` — profiles table + trigger for public ID |
| 1.6 | RLS for profiles | Users read own profile; public_id searchable by all |
| 1.7 | Auth context | `AuthContext.tsx` — session state, login/logout/signup |
| 1.8 | Signup page | Full Name, Username, Password → creates auth user + profile row |
| 1.9 | Login page | Username + Password → Supabase `signInWithPassword` |
| 1.10 | Protected routes | Redirect unauthenticated users to `/login` |

### Public ID Generator

```typescript
function generatePublicId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SG-${code}`;
}
```

### Auth Flow

```mermaid
sequenceDiagram
    actor U as User
    participant F as Frontend
    participant A as Supabase Auth
    participant DB as PostgreSQL

    U->>F: Fill signup form
    F->>A: signUp(email_from_username, password)
    A-->>F: JWT + user.id
    F->>DB: INSERT INTO profiles (id, full_name, username, public_id)
    DB-->>F: Profile created
    F-->>U: Redirect to Dashboard
```

### Deliverables
- Working signup/login with session persistence
- Protected route wrapper component
- Profiles table with RLS
- Glassmorphism base styles configured

---

## Phase 2 — Dashboard & Friend System

**Goal:** Dashboard with balance summary, activity feed, and friend search.

### Tasks

| # | Task | Details |
|---|------|---------|
| 2.1 | Dashboard layout | Three glass cards: Owed, Owed To You, Net Balance |
| 2.2 | Balance calculation | Aggregate from `expense_splits` and `settlements` |
| 2.3 | Activity feed | Recent expenses + settlements, sorted by `created_at` |
| 2.4 | Friend search | Search by `public_id` (SG-XXXXXX) |
| 2.5 | Friend list | Show friends with names and public IDs |
| 2.6 | Responsive layout | Mobile: stacked cards; Desktop: grid layout |
| 2.7 | Dark/Light toggle | Theme context + Tailwind `dark:` classes |

### Balance Calculation Logic

```typescript
interface UserBalance {
  totalOwed: number;      // What you owe others
  totalOwedToYou: number; // What others owe you
  netBalance: number;     // totalOwedToYou - totalOwed
}

// Query: For current user across all groups
// totalOwed = SUM(expense_splits.amount) WHERE user_id = me AND paid_by != me
//           - SUM(settlements.amount) WHERE paid_by = me
// totalOwedToYou = SUM(expense_splits.amount) WHERE paid_by = me AND user_id != me
//                - SUM(settlements.amount) WHERE paid_to = me
```

### Dashboard Wireframe

```
┌──────────────────────────────────────────────────┐
│  ┌─ Glass Card ─┐ ┌─ Glass Card ─┐ ┌─ Glass ──┐ │
│  │  You Owe     │ │  Owed to You │ │ Net Bal.  │ │
│  │  ₹ 1,250     │ │  ₹ 3,400     │ │ +₹2,150  │ │
│  └──────────────┘ └──────────────┘ └──────────┘  │
│                                                   │
│  ┌─ Activity Feed ──────────────────────────────┐ │
│  │ • Ravi added "Dinner" — ₹800 (Equal split)  │ │
│  │ • You settled ₹500 with Priya               │ │
│  │ • Ankit added "Cab" — ₹350                  │ │
│  └──────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

### Deliverables
- Dashboard with live balance cards
- Activity feed component
- Friend search by public ID
- Dark/Light mode toggle
- Responsive layout

---

## Phase 3 — Groups

**Goal:** Group CRUD, member management via public ID.

### Tasks

| # | Task | Details |
|---|------|---------|
| 3.1 | Run migrations | `002_groups.sql` — groups + group_members tables |
| 3.2 | RLS policies | Users see only groups they belong to |
| 3.3 | Create Group form | Group name + invite members by public ID |
| 3.4 | Groups list page | Glass cards showing group name, member count, balance |
| 3.5 | Group detail page | Members list, expenses list, group balance summary |
| 3.6 | Add/remove members | Search by SG-XXXXXX, add to group |
| 3.7 | useGroups hook | CRUD operations + real-time subscriptions |

### RLS Policies for Groups

```sql
-- Users can view groups they are members of
CREATE POLICY "Members can view group"
  ON groups FOR SELECT
  USING (id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));

-- Only creator can update group
CREATE POLICY "Creator can update group"
  ON groups FOR UPDATE
  USING (created_by = auth.uid());

-- Any authenticated user can create a group
CREATE POLICY "Auth users create groups"
  ON groups FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- Members can view group members
CREATE POLICY "Members view group members"
  ON group_members FOR SELECT
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
```

### Group Flow

```mermaid
sequenceDiagram
    actor U as User
    participant F as Frontend
    participant DB as PostgreSQL

    U->>F: Create Group (name)
    F->>DB: INSERT INTO groups
    DB-->>F: group.id
    F->>DB: INSERT INTO group_members (group_id, user_id=creator)
    U->>F: Add member by SG-XXXXXX
    F->>DB: SELECT id FROM profiles WHERE public_id = 'SG-XXXXXX'
    DB-->>F: member user_id
    F->>DB: INSERT INTO group_members (group_id, user_id)
    DB-->>F: Member added
```

### Deliverables
- Group CRUD with member invites
- Group detail view
- RLS policies for groups and group_members
- useGroups custom hook

---

## Phase 4 — Expenses & Splits

**Goal:** Expense creation with equal/percentage/custom splits, editing support.

### Tasks

| # | Task | Details |
|---|------|---------|
| 4.1 | Run migrations | `003_expenses.sql` — expenses + expense_splits tables |
| 4.2 | RLS policies | Only group members can view/create expenses |
| 4.3 | Expense form | Title, Amount, Paid By (dropdown), Split Type |
| 4.4 | Equal split logic | `amount / memberCount` per person |
| 4.5 | Percentage split | User enters % per person, validate sum = 100 |
| 4.6 | Custom split | User enters amount per person, validate sum = total |
| 4.7 | Expense list | Sorted by date, showing payer and split info |
| 4.8 | Edit expense | Recalculate splits on edit |
| 4.9 | useExpenses hook | CRUD + split calculation helpers |

### Split Calculation

```typescript
type SplitType = 'equal' | 'percentage' | 'custom';

function calculateSplits(
  amount: number,
  members: string[],
  splitType: SplitType,
  values?: Record<string, number>
): Record<string, number> {
  switch (splitType) {
    case 'equal':
      const perPerson = Math.round((amount / members.length) * 100) / 100;
      return Object.fromEntries(members.map(m => [m, perPerson]));

    case 'percentage':
      // values = { userId: percentageValue }
      return Object.fromEntries(
        members.map(m => [m, Math.round(amount * (values![m] / 100) * 100) / 100])
      );

    case 'custom':
      // values = { userId: exactAmount }
      return values!;
  }
}
```

### Deliverables
- Expense CRUD with 3 split types
- Split validation (sums must match)
- Expense editing with recalculation
- RLS policies for expenses and expense_splits

---

## Phase 5 — Receipt Upload

**Goal:** Optional receipt attachment (PNG/JPG/PDF) via Supabase Storage.

### Tasks

| # | Task | Details |
|---|------|---------|
| 5.1 | Create storage bucket | `receipts` bucket in Supabase |
| 5.2 | Storage policies | Only group members can upload/view receipts |
| 5.3 | Upload component | Drag-and-drop or file picker, preview before upload |
| 5.4 | File validation | Accept only PNG, JPG, PDF; max 5MB |
| 5.5 | Link to expense | Store public URL in `expenses.receipt_url` |
| 5.6 | View receipt | Modal/lightbox to view uploaded receipt |

### Upload Flow

```typescript
async function uploadReceipt(file: File, expenseId: string): Promise<string> {
  const ext = file.name.split('.').pop();
  const path = `${expenseId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from('receipts')
    .upload(path, file, { contentType: file.type });

  if (error) throw error;

  const { data } = supabase.storage.from('receipts').getPublicUrl(path);
  return data.publicUrl;
}
```

### Deliverables
- Supabase Storage bucket with policies
- Drag-and-drop upload component
- File type/size validation
- Receipt viewer modal

---

## Phase 6 — Settlements

**Goal:** Debt settlement tracking with automatic balance updates.

### Tasks

| # | Task | Details |
|---|------|---------|
| 6.1 | Run migrations | `004_settlements.sql` — settlements table |
| 6.2 | RLS policies | Only group members can view/create settlements |
| 6.3 | Settle debt UI | Select who to pay, enter amount, confirm |
| 6.4 | Balance recalculation | Update dashboard after settlement |
| 6.5 | Settlement history | List of all settlements in a group |
| 6.6 | useSettlements hook | Create settlement + fetch history |

### Settlement Flow

```mermaid
sequenceDiagram
    actor U as User
    participant F as Frontend
    participant DB as PostgreSQL

    U->>F: Click "Settle Up" with Priya
    F->>F: Show amount owed
    U->>F: Confirm ₹500 settlement
    F->>DB: INSERT INTO settlements (group_id, paid_by, paid_to, amount)
    DB-->>F: Settlement recorded
    F->>F: Recalculate balances
    F-->>U: Updated balance display
```

### Deliverables
- Settlement creation flow
- Balance recalculation logic
- Settlement history view
- RLS policies for settlements

---

## Phase 7 — Security (RLS) & Polish

**Goal:** Comprehensive RLS, final UI polish, dark/light mode, responsiveness.

### Tasks

| # | Task | Details |
|---|------|---------|
| 7.1 | Audit all RLS | Verify every table has correct policies |
| 7.2 | Run `005_rls_policies.sql` | Consolidated RLS migration |
| 7.3 | Glassmorphism polish | Consistent blur, shadows, gradients across all pages |
| 7.4 | Mobile responsiveness | Test all pages at 375px, 768px, 1024px, 1440px |
| 7.5 | Dark/Light mode | Ensure all components respect theme toggle |
| 7.6 | Loading states | Skeleton loaders for all async content |
| 7.7 | Error handling | Toast notifications for all error/success states |
| 7.8 | Edge cases | Empty states, zero balances, single-member groups |

### RLS Summary

| Table | SELECT | INSERT | UPDATE | DELETE |
|-------|--------|--------|--------|--------|
| profiles | Own profile (public_id readable by all) | On signup only | Own profile | — |
| groups | Members only | Auth users | Creator only | Creator only |
| group_members | Group members | Group creator | — | Group creator |
| expenses | Group members | Group members | Creator of expense | Creator of expense |
| expense_splits | Group members | System (via expense) | System | System |
| settlements | Group members | Group members | — | — |

### Deliverables
- All RLS policies verified and tested
- Polished glassmorphism UI across all pages
- Full mobile + desktop responsiveness
- Dark/Light mode working consistently
- Error handling and loading states

---

## Phase 8 — Pro Features (Portfolio Differentiators)

**Goal:** Implement standout features for user retention and technical portfolio signaling.

### Tasks

| # | Task | Details |
|---|------|---------|
| 8.1 | Invite-by-link | Add `invite_token` to groups, create `/join/:token` route, auto-add member after auth |
| 8.2 | Smart Settle (Debt Min) | Refactor `calculateMemberBalances` to minimize pairwise transactions via greedy algorithm |
| 8.3 | Expense Categories | Add `category` to expenses table, update Expense Form |
| 8.4 | Spending Analytics | Build Donut charts (`recharts`) in Group Detail for category breakdowns |
| 8.5 | NLP Quick-Add | Integrate Groq API (Llama 3/Mixtral) to parse natural language strings into expense JSON |

### Deliverables
- Frictionless group onboarding via links
- Graph-theory based debt simplification
- Visual analytics dashboard
- AI-powered quick-add input

---

## Phase 9 — Testing & Deployment

**Goal:** Final testing, build optimization, deployment.

### Tasks

| # | Task | Details |
|---|------|---------|
| 9.1 | E2E test auth flow | Signup → Login → Dashboard |
| 9.2 | E2E test groups | Create → Add members → View |
| 9.3 | E2E test expenses | Create (all 3 split types) → Edit → Delete |
| 9.4 | E2E test settlements | Settle → Verify balance update |
| 9.5 | E2E test receipts | Upload → View → Link to expense |
| 9.6 | Build optimization | `npm run build`, check bundle size |
| 9.7 | Deploy | Vercel / Netlify + Supabase production project |
| 9.8 | Env variables | Set `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` |

### Deployment Architecture

```
┌─────────────┐      ┌──────────────────┐
│   Vercel    │      │    Supabase      │
│  (Frontend) │─────▶│  (Backend/DB)    │
│  React SPA  │      │  Auth + PG + S3  │
└─────────────┘      └──────────────────┘
```

### Deliverables
- All flows tested end-to-end
- Production build optimized
- Deployed and accessible via public URL
- Environment variables configured

---

## Phase Summary

| Phase | Name | Key Output |
|-------|------|------------|
| 1 | Foundation & Auth | Project setup, auth flow, profiles |
| 2 | Dashboard & Friends | Balance cards, activity feed, friend search |
| 3 | Groups | Group CRUD, member management |
| 4 | Expenses & Splits | 3 split types, expense editing |
| 5 | Receipt Upload | Supabase Storage, drag-and-drop upload |
| 6 | Settlements | Debt settlement, balance updates |
| 7 | Security & Polish | RLS audit, glassmorphism polish, responsiveness |
| 8 | Testing & Deployment | E2E tests, production deployment |
| 9 | Pro Features | Invite links, Smart Settle, Analytics, NLP Quick-Add |

---

*Generated from [Problem_statement.md](./Problem_statement.md)*
