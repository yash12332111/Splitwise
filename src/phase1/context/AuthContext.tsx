import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/phase1/lib/supabase'
import type { Profile } from '@/phase1/lib/types'
import { generatePublicId, usernameToEmail } from '@/phase1/lib/utils'

// ─── Types ───────────────────────────────────────────────

interface SignupPayload {
  fullName: string
  username: string
  password: string
}

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: Profile | null
  isLoading: boolean
  signup: (payload: SignupPayload) => Promise<void>
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

// ─── Context ─────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null)

// ─── Provider ────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Fetch profile from DB; if missing (orphaned account), attempt to recreate it
  const fetchOrRepairProfile = useCallback(async (userId: string, meta?: { fullName?: string; username?: string }) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error && error.code === 'PGRST116') {
      // Profile missing — attempt repair if we have metadata
      if (meta?.fullName && meta?.username) {
        const publicId = generatePublicId()
        const { data: created } = await supabase
          .from('profiles')
          .insert({ id: userId, full_name: meta.fullName, username: meta.username, public_id: publicId })
          .select()
          .single()
        setProfile(created ?? null)
      }
    } else if (!error && data) {
      setProfile(data as Profile)
    }
  }, [])

  // Bootstrap session on mount
  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchOrRepairProfile(session.user.id).finally(() => setIsLoading(false))
      } else {
        setIsLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchOrRepairProfile(session.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [fetchOrRepairProfile])

  // ── Signup ──────────────────────────────────────────────
  const signup = useCallback(async ({ fullName, username, password }: SignupPayload) => {
    // 1. Check username availability
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username.toLowerCase())
      .maybeSingle()

    if (existing) {
      throw new Error('Username is already taken. Please choose another.')
    }

    const email = usernameToEmail(username)

    // 2. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({ email, password })
    if (authError) throw new Error(authError.message)
    if (!authData.user) throw new Error('Signup failed. Please try again.')

    // 3. Insert profile row (with retry for public_id collision)
    let inserted = false
    let attempts = 0
    while (!inserted && attempts < 5) {
      attempts++
      const publicId = generatePublicId()
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        full_name: fullName.trim(),
        username: username.toLowerCase().trim(),
        public_id: publicId,
      })
      if (!profileError) {
        inserted = true
      } else if (profileError.code !== '23505') {
        // Non-unique-violation error — fail immediately
        throw new Error('Failed to create profile. Please try again.')
      }
      // code 23505 = unique violation on public_id → retry
    }
    if (!inserted) throw new Error('Could not generate a unique ID. Please try again.')
  }, [])

  // ── Login ───────────────────────────────────────────────
  const login = useCallback(async (username: string, password: string) => {
    const email = usernameToEmail(username)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error('Invalid username or password.')
  }, [])

  // ── Logout ──────────────────────────────────────────────
  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }, [])

  return (
    <AuthContext.Provider value={{ session, user, profile, isLoading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
