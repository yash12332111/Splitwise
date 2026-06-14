-- ============================================================
-- Migration 002: groups & group_members (FIXED)
-- Fixes:
--   1. Chicken-and-egg: creator can now SELECT their own group
--      immediately after INSERT (before group_members row exists)
--   2. Infinite recursion in group_members SELECT policy
--      via SECURITY DEFINER helper function
-- ============================================================

-- 1. Groups table
CREATE TABLE IF NOT EXISTS groups (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Group members table
CREATE TABLE IF NOT EXISTS group_members (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id  UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  user_id   UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- 3. Enable RLS
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

-- 4. Drop all existing policies (safe re-run)
DROP POLICY IF EXISTS "Members can view group" ON groups;
DROP POLICY IF EXISTS "Auth users create groups" ON groups;
DROP POLICY IF EXISTS "Creator can update group" ON groups;
DROP POLICY IF EXISTS "Creator can delete group" ON groups;
DROP POLICY IF EXISTS "Members view group members" ON group_members;
DROP POLICY IF EXISTS "Members can add members" ON group_members;
DROP POLICY IF EXISTS "Creator can remove members" ON group_members;

-- 5. Security definer helper: avoids recursion in group_members SELECT
CREATE OR REPLACE FUNCTION get_my_group_ids()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT group_id FROM group_members WHERE user_id = auth.uid();
$$;

-- 6. Groups RLS policies
-- FIX: creator can always see own group (needed right after INSERT, before group_members row is inserted)
CREATE POLICY "Members can view group"
  ON groups FOR SELECT
  USING (
    created_by = auth.uid()
    OR id IN (SELECT get_my_group_ids())
  );

CREATE POLICY "Auth users create groups"
  ON groups FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creator can update group"
  ON groups FOR UPDATE
  USING (created_by = auth.uid());

CREATE POLICY "Creator can delete group"
  ON groups FOR DELETE
  USING (created_by = auth.uid());

-- 7. Group members RLS policies (uses helper to avoid recursion)
CREATE POLICY "Members view group members"
  ON group_members FOR SELECT
  USING (group_id IN (SELECT get_my_group_ids()));

CREATE POLICY "Members can add members"
  ON group_members FOR INSERT
  WITH CHECK (
    group_id IN (SELECT id FROM groups WHERE created_by = auth.uid())
    OR user_id = auth.uid()
  );

CREATE POLICY "Creator can remove members"
  ON group_members FOR DELETE
  USING (
    group_id IN (SELECT id FROM groups WHERE created_by = auth.uid())
    AND user_id != auth.uid()
  );
