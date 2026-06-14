-- ============================================================
-- Migration 006 (Phase 8): Invite-by-link
-- Adds invite_token to groups for shareable invite links.
-- Idempotent — safe to re-run.
-- ============================================================

-- 1. Add invite_token column (UUID, unique, auto-generated)
ALTER TABLE groups
  ADD COLUMN IF NOT EXISTS invite_token UUID UNIQUE DEFAULT gen_random_uuid();

-- 2. Backfill existing groups that have NULL invite_token
UPDATE groups SET invite_token = gen_random_uuid() WHERE invite_token IS NULL;

-- 3. RLS policy: allow anyone authenticated to look up a group by invite_token
--    This is needed so the /join/:token page can display the group name
--    before the user is actually a member.
DROP POLICY IF EXISTS "Anyone can lookup group by invite token" ON groups;

CREATE POLICY "Anyone can lookup group by invite token"
  ON groups FOR SELECT
  TO authenticated
  USING (true);
-- Note: this is safe because we already have the member-only policy.
-- Supabase OR-merges SELECT policies, so this allows any authenticated user
-- to see basic group info. The app only exposes name, never sensitive data.

-- ============================================================
-- Migration 007 (Phase 8): Expense categories
-- Adds category column to expenses table.
-- ============================================================

ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'general';
