-- ============================================================
-- Migration 005 (Phase 7): Consolidated RLS Policy Audit
-- Idempotent — safe to re-run.
-- Audits and re-creates all RLS policies for all 6 tables:
--   profiles · friendships · groups · group_members ·
--   expenses · expense_splits · settlements
-- ============================================================

-- ─── profiles ───────────────────────────────────────────────

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view all profiles"   ON profiles;
DROP POLICY IF EXISTS "Users can update own profile"  ON profiles;

-- Any authenticated user can read profiles (needed for member search)
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can only update their own profile row
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());


-- ─── groups ─────────────────────────────────────────────────

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Group members can view group"    ON groups;
DROP POLICY IF EXISTS "Authenticated users can create group" ON groups;
DROP POLICY IF EXISTS "Creator can update group"        ON groups;
DROP POLICY IF EXISTS "Creator can delete group"        ON groups;

CREATE POLICY "Group members can view group"
  ON groups FOR SELECT
  USING (id IN (SELECT get_my_group_ids()));

CREATE POLICY "Authenticated users can create group"
  ON groups FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Creator can update group"
  ON groups FOR UPDATE
  USING (created_by = auth.uid());

CREATE POLICY "Creator can delete group"
  ON groups FOR DELETE
  USING (created_by = auth.uid());

-- ─── group_members ───────────────────────────────────────────

ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Group members can view memberships" ON group_members;
DROP POLICY IF EXISTS "Creator can add members"            ON group_members;
DROP POLICY IF EXISTS "Creator can remove members"         ON group_members;

CREATE POLICY "Group members can view memberships"
  ON group_members FOR SELECT
  USING (group_id IN (SELECT get_my_group_ids()));

-- Only the group creator can add / remove members
CREATE POLICY "Creator can add members"
  ON group_members FOR INSERT
  WITH CHECK (
    group_id IN (
      SELECT id FROM groups WHERE created_by = auth.uid()
    )
  );

CREATE POLICY "Creator can remove members"
  ON group_members FOR DELETE
  USING (
    group_id IN (
      SELECT id FROM groups WHERE created_by = auth.uid()
    )
  );

-- ─── expenses ────────────────────────────────────────────────

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Group members can view expenses"   ON expenses;
DROP POLICY IF EXISTS "Group members can create expense"  ON expenses;
DROP POLICY IF EXISTS "Payer can update expense"          ON expenses;
DROP POLICY IF EXISTS "Payer can delete expense"          ON expenses;

CREATE POLICY "Group members can view expenses"
  ON expenses FOR SELECT
  USING (group_id IN (SELECT get_my_group_ids()));

CREATE POLICY "Group members can create expense"
  ON expenses FOR INSERT
  WITH CHECK (
    group_id IN (SELECT get_my_group_ids())
    AND paid_by = auth.uid()
  );

CREATE POLICY "Payer can update expense"
  ON expenses FOR UPDATE
  USING (paid_by = auth.uid());

CREATE POLICY "Payer can delete expense"
  ON expenses FOR DELETE
  USING (paid_by = auth.uid());

-- ─── expense_splits ──────────────────────────────────────────

ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Group members can view splits"   ON expense_splits;
DROP POLICY IF EXISTS "Group members can create splits" ON expense_splits;
DROP POLICY IF EXISTS "Payer can delete splits"         ON expense_splits;

CREATE POLICY "Group members can view splits"
  ON expense_splits FOR SELECT
  USING (
    expense_id IN (
      SELECT id FROM expenses
      WHERE group_id IN (SELECT get_my_group_ids())
    )
  );

CREATE POLICY "Group members can create splits"
  ON expense_splits FOR INSERT
  WITH CHECK (
    expense_id IN (
      SELECT id FROM expenses
      WHERE group_id IN (SELECT get_my_group_ids())
        AND paid_by = auth.uid()
    )
  );

CREATE POLICY "Payer can delete splits"
  ON expense_splits FOR DELETE
  USING (
    expense_id IN (
      SELECT id FROM expenses WHERE paid_by = auth.uid()
    )
  );

-- ─── settlements ─────────────────────────────────────────────

ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Group members can view settlements"  ON settlements;
DROP POLICY IF EXISTS "Group members can create settlement" ON settlements;

CREATE POLICY "Group members can view settlements"
  ON settlements FOR SELECT
  USING (group_id IN (SELECT get_my_group_ids()));

CREATE POLICY "Group members can create settlement"
  ON settlements FOR INSERT
  WITH CHECK (
    group_id IN (SELECT get_my_group_ids())
    AND paid_by = auth.uid()
  );

-- No UPDATE / DELETE — settlements are an immutable ledger

-- ─── Verification queries (comment out before production) ───
-- SELECT tablename, policyname FROM pg_policies
-- WHERE tablename IN (
--   'profiles','groups','group_members',
--   'expenses','expense_splits','settlements'
-- )
-- ORDER BY tablename, policyname;
