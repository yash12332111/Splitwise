# Phase 7 — Security & Polish

**Status:** 🔜 Not Started  
**Goal:** Harden RLS policies, add real-time updates via Supabase subscriptions, improve error handling, and add UX polish (animations, empty states, responsive improvements).

---

## Planned Files

### Source Files

#### Hooks
| File | Purpose |
|------|---------|
| `src/hooks/useRealtime.ts` | Supabase Realtime subscriptions — live updates for expenses, group members, settlements |

#### Components
| File | Purpose |
|------|---------|
| `src/components/layout/ErrorBoundary.tsx` | React error boundary to catch render errors gracefully |
| `src/components/layout/OfflineBanner.tsx` | Banner shown when the user loses internet connection |
| `src/components/common/EmptyState.tsx` | Reusable empty state component with configurable icon + message |
| `src/components/common/ConfirmDialog.tsx` | Reusable confirmation dialog replacing native `window.confirm()` |

#### Updated Files
| File | Change |
|------|--------|
| `src/hooks/useExpenses.ts` | Add Realtime subscription for live expense updates |
| `src/hooks/useGroups.ts` | Add Realtime subscription for live group member updates |
| `src/pages/GroupDetailPage.tsx` | Use `ConfirmDialog` instead of `window.confirm()` |
| All pages | Wrap in `ErrorBoundary` |

### Security Audit
| Task | Status |
|------|--------|
| Audit all RLS policies for gaps | 🔜 |
| Verify no cross-group data leakage | 🔜 |
| Test RLS with multiple user sessions | 🔜 |
| Add input sanitisation on all text fields | 🔜 |
| Rate limiting on auth endpoints | 🔜 |

---

## Implementation Notes

- **Realtime:** Use `supabase.channel()` with `postgres_changes` for live expense/member updates.
- **Optimistic Updates:** Update local state immediately, then sync with DB — roll back on error.
- **Accessibility:** Add `aria-label` to all interactive elements, ensure keyboard navigation.
