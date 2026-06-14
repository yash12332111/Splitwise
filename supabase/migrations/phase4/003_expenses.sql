-- ============================================================
-- Migration 003: expenses & expense_splits
-- Safe to run multiple times (idempotent).
-- Depends on: 001_profiles.sql, 002_groups.sql (get_my_group_ids fn)
-- ============================================================

-- 1. Expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id    UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  title       TEXT NOT NULL,
  amount      NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  paid_by     UUID REFERENCES profiles(id) NOT NULL,
  split_type  TEXT NOT NULL CHECK (split_type IN ('equal','percentage','custom')),
  receipt_url TEXT,
  created_by  UUID REFERENCES profiles(id) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- 2. Expense splits table
CREATE TABLE IF NOT EXISTS expense_splits (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE NOT NULL,
  user_id    UUID REFERENCES profiles(id) NOT NULL,
  amount     NUMERIC(12,2) NOT NULL,
  UNIQUE(expense_id, user_id)
);

-- 3. Enable RLS
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies (safe re-run)
DROP POLICY IF EXISTS "Group members can view expenses" ON expenses;
DROP POLICY IF EXISTS "Group members can create expenses" ON expenses;
DROP POLICY IF EXISTS "Creator can update expense" ON expenses;
DROP POLICY IF EXISTS "Creator can delete expense" ON expenses;
DROP POLICY IF EXISTS "Group members can view splits" ON expense_splits;
DROP POLICY IF EXISTS "Group members can create splits" ON expense_splits;
DROP POLICY IF EXISTS "Creator can delete splits" ON expense_splits;

-- 5. Helper function: avoids recursion in expense_splits SELECT
--    (depends on get_my_group_ids from migration 002)
CREATE OR REPLACE FUNCTION get_my_expense_ids()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT id FROM expenses
  WHERE group_id IN (SELECT get_my_group_ids());
$$;

-- 6. Expenses RLS policies
CREATE POLICY "Group members can view expenses"
  ON expenses FOR SELECT
  USING (group_id IN (SELECT get_my_group_ids()));

CREATE POLICY "Group members can create expenses"
  ON expenses FOR INSERT
  WITH CHECK (
    group_id IN (SELECT get_my_group_ids())
    AND auth.uid() = created_by
  );

CREATE POLICY "Creator can update expense"
  ON expenses FOR UPDATE
  USING (created_by = auth.uid());

CREATE POLICY "Creator can delete expense"
  ON expenses FOR DELETE
  USING (created_by = auth.uid());

-- 7. Expense splits RLS policies
CREATE POLICY "Group members can view splits"
  ON expense_splits FOR SELECT
  USING (expense_id IN (SELECT get_my_expense_ids()));

CREATE POLICY "Group members can create splits"
  ON expense_splits FOR INSERT
  WITH CHECK (expense_id IN (SELECT get_my_expense_ids()));

CREATE POLICY "Creator can delete splits"
  ON expense_splits FOR DELETE
  USING (
    expense_id IN (
      SELECT id FROM expenses WHERE created_by = auth.uid()
    )
  );
