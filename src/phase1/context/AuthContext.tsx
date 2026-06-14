import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/phase1/lib/supabase'
import type { Profile } from '@/phase1/lib/types'
import { generatePublicId } from '@/phase1/lib/utils'

// ─── Types ───────────────────────────────────────────────

interface SignupPayload {
  fullName: string
  username: string
  email: string
  password: string
}

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: Profile | null
  isLoading: boolean
  signup: (payload: SignupPayload) => Promise<void>
  loginWithEmail: (email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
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
  const fetchOrRepairProfile = useCallback(async (user: User) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error && error.code === 'PGRST116') {
      // Profile missing — attempt repair if we have metadata
      const metaFullName = user.user_metadata?.full_name
      const metaUsername = user.user_metadata?.username
      
      const fallbackFullName = metaFullName || user.email?.split('@')[0] || user.phone || 'New User'
      let fallbackUsername = metaUsername || `user_${user.id.slice(0, 8)}`

      let inserted = false
      let attempts = 0
      while (!inserted && attempts < 5) {
        attempts++
        const publicId = generatePublicId()
        const { data: created, error: insertErr } = await supabase
          .from('profiles')
          .insert({ id: user.id, full_name: fallbackFullName, username: fallbackUsername, public_id: publicId })
          .select()
          .single()
        
        if (!insertErr) {
          setProfile(created ?? null)
          inserted = true
        } else if (insertErr.code === '23505') {
          if (insertErr.message.includes('username')) {
            fallbackUsername = `${fallbackUsername}${Math.floor(Math.random() * 1000)}`
          }
        } else {
          break // Other error, give up
        }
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
        fetchOrRepairProfile(session.user).finally(() => setIsLoading(false))
      } else {
        setIsLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchOrRepairProfile(session.user)
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [fetchOrRepairProfile])

  // ── Signup (Email + Password) ───────────────────────────
  const signup = useCallback(async ({ fullName, username, email, password }: SignupPayload) => {
    // 1. Check username availability
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username.toLowerCase())
      .maybeSingle()

    if (existing) {
      throw new Error('Username is already taken. Please choose another.')
    }

    // 2. Create auth user with email & password, passing metadata
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          username: username.toLowerCase().trim()
        }
      }
    })
    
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
      } else if (profileError.code === '23505') {
        if (profileError.message.includes('username')) {
          throw new Error('That username is already taken. (Note: Your email was registered, you can now log in and we will assign a fallback username).')
        }
        // Otherwise, it was public_id collision, loop will retry
      } else {
        throw new Error('Failed to create profile: ' + profileError.message)
      }
    }
    if (!inserted) throw new Error('Could not generate a unique ID. Please try again.')
  }, [])

  // ── Login with Email ─────────────────────────────────────
  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error('Invalid email or password.')
  }, [])

  // ── Password Reset ───────────────────────────────────────
  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw new Error(error.message)
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(error.message)
  }, [])

  // ── Logout ──────────────────────────────────────────────
  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }, [])

  return (
    <AuthContext.Provider value={{
      session, user, profile, isLoading,
      signup, loginWithEmail, resetPassword, updatePassword, logout
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
