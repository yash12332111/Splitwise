-- ============================================================
-- Migration 005: settlements
-- Safe to run multiple times (idempotent).
-- Depends on: 001_profiles.sql, 002_groups.sql (get_my_group_ids fn)
-- ============================================================

-- 1. Settlements table
CREATE TABLE IF NOT EXISTS settlements (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id   UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  paid_by    UUID REFERENCES profiles(id) NOT NULL,
  paid_to    UUID REFERENCES profiles(id) NOT NULL,
  amount     NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ DEFAULT now(),
  -- E6.2: prevent settling with self
  CONSTRAINT settlements_no_self_payment CHECK (paid_by != paid_to)
);

-- 2. Enable RLS
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;

-- 3. Drop existing policies (safe re-run)
DROP POLICY IF EXISTS "Group members can view settlements"  ON settlements;
DROP POLICY IF EXISTS "Group members can create settlement" ON settlements;

-- 4. RLS policies
-- SELECT: any member of the group can view settlements
CREATE POLICY "Group members can view settlements"
  ON settlements FOR SELECT
  USING (group_id IN (SELECT get_my_group_ids()));

-- INSERT: any group member can record a settlement (they must be the payer)
CREATE POLICY "Group members can create settlement"
  ON settlements FOR INSERT
  WITH CHECK (
    group_id IN (SELECT get_my_group_ids())
    AND paid_by = auth.uid()
  );

-- No UPDATE or DELETE policies — settlements are an immutable ledger (per spec)
