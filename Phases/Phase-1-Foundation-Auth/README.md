# Phase 1 — Foundation & Auth

**Status:** ✅ Complete  
**Goal:** Scaffold the project, set up Supabase, build authentication (signup/login with username), and establish the glassmorphism design system.

---

## Database Migrations

| File | Purpose |
|------|---------|
| [`supabase/migrations/001_profiles.sql`](../../supabase/migrations/001_profiles.sql) | Creates the `profiles` table linked to `auth.users`, with RLS policies for read/insert/update |

---

## Source Files

### Core Setup
| File | Purpose |
|------|---------|
| [`src/main.tsx`](../../src/main.tsx) | React app entry point |
| [`src/App.tsx`](../../src/App.tsx) | Router setup with protected/public routes (updated each phase) |
| [`src/index.css`](../../src/index.css) | Global CSS — glassmorphism design tokens, buttons, inputs, badges, skeleton loaders |
| [`src/vite-env.d.ts`](../../src/vite-env.d.ts) | Vite environment type declarations |
| [`index.html`](../../index.html) | HTML shell with font imports |
| [`vite.config.ts`](../../vite.config.ts) | Vite config with `@/` path alias |
| [`tailwind.config.ts`](../../tailwind.config.ts) | Tailwind config with custom brand/accent colors and animations |
| [`.env`](../../.env) | Supabase URL + anon key (gitignored) |
| [`.env.example`](../../.env.example) | Environment variable template |

### Library
| File | Purpose |
|------|---------|
| [`src/lib/supabase.ts`](../../src/lib/supabase.ts) | Supabase client initialisation |
| [`src/lib/types.ts`](../../src/lib/types.ts) | All TypeScript interfaces for the entire app (`Profile`, `Group`, `Expense`, etc.) |
| [`src/lib/utils.ts`](../../src/lib/utils.ts) | Utility functions: `cn`, `formatCurrency`, `roundMoney`, `formatRelativeTime`, `generatePublicId`, `isValidPublicId`, `usernameToEmail`, `calculateSplits` |

### Context
| File | Purpose |
|------|---------|
| [`src/context/AuthContext.tsx`](../../src/context/AuthContext.tsx) | Auth state, `login()`, `signup()` (username → synthetic email), `logout()`, profile fetching with `SG-XXXXXX` public ID collision-retry |
| [`src/context/ThemeContext.tsx`](../../src/context/ThemeContext.tsx) | Dark/light theme toggle persisted to `localStorage` |

### Components — Auth
| File | Purpose |
|------|---------|
| [`src/components/auth/ProtectedRoute.tsx`](../../src/components/auth/ProtectedRoute.tsx) | Route guards — `ProtectedRoute` (redirect to `/login`) and `PublicRoute` (redirect to `/dashboard`) |

### Components — Layout
| File | Purpose |
|------|---------|
| [`src/components/layout/GlassCard.tsx`](../../src/components/layout/GlassCard.tsx) | Reusable glassmorphism card container with optional `hover` effect |
| [`src/components/layout/Toast.tsx`](../../src/components/layout/Toast.tsx) | Toast notification system — `ToastProvider` + `useToast()` hook |
| [`src/components/layout/Navbar.tsx`](../../src/components/layout/Navbar.tsx) | Top navigation bar with logo, nav tabs, user badge, theme toggle, logout (updated in Phase 3 to add Groups tab) |

### Pages
| File | Purpose |
|------|---------|
| [`src/pages/LoginPage.tsx`](../../src/pages/LoginPage.tsx) | Login form — username + password with glass UI |
| [`src/pages/SignupPage.tsx`](../../src/pages/SignupPage.tsx) | Signup form — full name, username, password with validation |

---

## Key Design Decisions

- **Username Auth:** Supabase Auth requires email. We convert `username → username@splitglass.app` (synthetic email) so users never see email in the UI.
- **Public ID:** `SG-XXXXXX` format generated client-side using `generatePublicId()` with a collision-retry loop on signup.
- **Email Confirmation:** Must be **disabled** in Supabase Auth settings for the synthetic email flow to work.
- **Glassmorphism:** All cards use `backdrop-filter: blur(20px)` with a semi-transparent background defined in `index.css` as `.glass-card`.
