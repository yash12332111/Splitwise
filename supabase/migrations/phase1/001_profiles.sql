-- ============================================================
-- Migration 001: profiles
-- Creates the profiles table linked to Supabase auth.users
-- and sets up RLS policies for Phase 1.
-- Safe to run multiple times (idempotent).
-- ============================================================

-- 1. Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  username    TEXT UNIQUE NOT NULL,
  public_id   TEXT UNIQUE NOT NULL CHECK (public_id ~ '^SG-[A-Z2-9]{6}$'),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 3. Drop existing policies (safe re-run)
DROP POLICY IF EXISTS "Users read own profile" ON profiles;
DROP POLICY IF EXISTS "Public ID searchable by authenticated users" ON profiles;
DROP POLICY IF EXISTS "Users update own profile" ON profiles;
DROP POLICY IF EXISTS "Users insert own profile" ON profiles;

-- 4. RLS: Users can read their own profile
CREATE POLICY "Users read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- 5. RLS: Allow all authenticated users to lookup by public_id
--    (needed for friend search and group member invite)
CREATE POLICY "Public ID searchable by authenticated users"
  ON profiles FOR SELECT
  USING (auth.role() = 'authenticated');

-- 6. RLS: Users can update only their own profile
CREATE POLICY "Users update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 7. RLS: Profile can be inserted only for the authenticated user's own ID
CREATE POLICY "Users insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
