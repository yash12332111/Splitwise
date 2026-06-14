-- ============================================================
-- Migration 004: Supabase Storage — receipts bucket
-- Creates the storage bucket and RLS policies.
-- Run in Supabase SQL Editor.
-- ============================================================

-- 1. Create receipts bucket (private — access via signed URLs)
INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', false)
ON CONFLICT (id) DO NOTHING;

-- 2. Drop existing storage policies (safe re-run)
DROP POLICY IF EXISTS "Group members can upload receipts" ON storage.objects;
DROP POLICY IF EXISTS "Group members can view receipts"  ON storage.objects;
DROP POLICY IF EXISTS "Expense creator can delete receipt" ON storage.objects;

-- 3. Upload policy — authenticated users only (scoped in app by group membership)
CREATE POLICY "Group members can upload receipts"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'receipts');

-- 4. View policy — authenticated users only
CREATE POLICY "Group members can view receipts"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'receipts');

-- 5. Delete policy — any authenticated user (app enforces creator-only)
CREATE POLICY "Expense creator can delete receipt"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'receipts');
