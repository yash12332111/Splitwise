# Phase 3 — Groups

**Status:** ✅ Complete  
**Goal:** Create and manage expense groups. Users can create groups, invite members by `SG-XXXXXX` ID, view group details, and remove members.

---

## Database Migrations

| File | Purpose |
|------|---------|
| [`supabase/migrations/002_groups.sql`](../../../supabase/migrations/002_groups.sql) | Creates `groups` and `group_members` tables. Includes `get_my_group_ids()` SECURITY DEFINER function to avoid RLS recursion. Full RLS policies for view/create/update/delete. |

---

## Source Files

### Hooks
| File | Purpose |
|------|---------|
| [`src/hooks/useGroups.ts`](../../../src/hooks/useGroups.ts) | `useGroups()` — lists all groups for the current user, `createGroup()`, `deleteGroup()`. `useGroupDetail()` — single group with member list, `addMember()`, `removeMember()` |

### Components — Groups
| File | Purpose |
|------|---------|
| [`src/components/groups/GroupCard.tsx`](../../../src/components/groups/GroupCard.tsx) | Clickable glass card for each group — shows name, member count, creator crown badge, net balance pill |
| [`src/components/groups/CreateGroupModal.tsx`](../../../src/components/groups/CreateGroupModal.tsx) | Modal to create a new group — name input + invite members by public ID with live profile lookup and chips |
| [`src/components/groups/MemberList.tsx`](../../../src/components/groups/MemberList.tsx) | Member list panel — shows all group members with avatars, creator crown, "you" label. Creator can add/remove members |

### Pages
| File | Purpose |
|------|---------|
| [`src/pages/GroupsPage.tsx`](../../../src/pages/GroupsPage.tsx) | `/groups` — grid of all user's groups with empty state and skeleton loaders |
| [`src/pages/GroupDetailPage.tsx`](../../../src/pages/GroupDetailPage.tsx) | `/groups/:id` — group header, member panel (left), expenses panel (right). Updated in Phase 4 |

### Updated Files
| File | Change |
|------|--------|
| [`src/App.tsx`](../../../src/App.tsx) | Added `/groups` and `/groups/:id` routes |
| [`src/components/layout/Navbar.tsx`](../../../src/components/layout/Navbar.tsx) | Added "Groups" nav tab with active-route detection and mobile icon button |

---

## Key Design Decisions

- **RLS Recursion Fix:** The `group_members` SELECT policy originally caused infinite recursion (querying `group_members` to check if you're in `group_members`). Fixed by using a `SECURITY DEFINER` function `get_my_group_ids()` that bypasses RLS.
- **Chicken-and-Egg Fix:** After creating a group, the `groups` SELECT policy requires the creator to be in `group_members` — but the `group_members` row doesn't exist yet. Fixed by adding `OR created_by = auth.uid()` to the groups SELECT policy.
- **Routes:** `/groups` and `/groups/:id` — both protected.
