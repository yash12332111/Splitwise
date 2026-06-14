# Phase 8 — Testing & Deployment

**Status:** 🔜 Not Started  
**Goal:** Write unit/integration tests, set up CI/CD pipeline, deploy the frontend to production, and configure Supabase for production environment.

---

## Planned Files

### Tests
| File | Purpose |
|------|---------|
| `src/__tests__/utils.test.ts` | Unit tests for `calculateSplits`, `roundMoney`, `formatCurrency`, `isValidPublicId` |
| `src/__tests__/auth.test.tsx` | Integration tests for login/signup flow using mock Supabase |
| `src/__tests__/expenses.test.tsx` | Tests for expense creation, split calculation, and edit/delete |
| `src/__tests__/settlements.test.ts` | Tests for the simplify-debts algorithm |

### CI/CD
| File | Purpose |
|------|---------|
| `.github/workflows/ci.yml` | GitHub Actions — run lint + tests on every PR |
| `.github/workflows/deploy.yml` | GitHub Actions — deploy to Vercel/Netlify on merge to `main` |

### Configuration
| File | Purpose |
|------|---------|
| `vitest.config.ts` | Vitest configuration for running tests |
| `src/test/setup.ts` | Test setup — mock Supabase client, env vars |

---

## Deployment Checklist

| Task | Status |
|------|--------|
| Set production Supabase URL in env | 🔜 |
| Enable email confirmation (optional — depends on auth strategy) | 🔜 |
| Configure Supabase Site URL for production domain | 🔜 |
| Set up Vercel / Netlify project | 🔜 |
| Configure custom domain | 🔜 |
| Run all migrations on production Supabase project | 🔜 |
| Enable Supabase Row Level Security audit | 🔜 |
| Set up Supabase backups | 🔜 |
| Performance audit (Lighthouse) | 🔜 |
| Cross-browser testing | 🔜 |

---

## Implementation Notes

- **Testing framework:** Vitest + React Testing Library
- **Mocking:** `vi.mock('@/lib/supabase')` with a mock client for unit tests
- **E2E:** Consider Playwright for end-to-end flows (signup → create group → add expense → settle)
- **Hosting:** Vercel recommended (zero-config Vite support)
