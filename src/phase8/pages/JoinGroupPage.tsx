import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Users, LogIn, UserPlus, Check, AlertCircle, Loader2 } from 'lucide-react'
import { supabase } from '@/phase1/lib/supabase'
import { useAuth } from '@/phase1/context/AuthContext'
import { useToast } from '@/phase1/components/layout/Toast'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { Navbar } from '@/phase1/components/layout/Navbar'

// ── localStorage key for pending invite tokens ─────────────
const PENDING_INVITE_KEY = 'splitglass_pending_invite'

export function savePendingInvite(token: string) {
  localStorage.setItem(PENDING_INVITE_KEY, token)
}

export function getPendingInvite(): string | null {
  return localStorage.getItem(PENDING_INVITE_KEY)
}

export function clearPendingInvite() {
  localStorage.removeItem(PENDING_INVITE_KEY)
}

// ── JoinGroupPage component ────────────────────────────────

interface GroupPreview {
  id: string
  name: string
}

export function JoinGroupPage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()

  const [group, setGroup]       = useState<GroupPreview | null>(null)
  const [status, setStatus]     = useState<'loading' | 'not_found' | 'ready' | 'already_member' | 'joining' | 'joined'>('loading')

  // ── Fetch group by invite_token ──────────────────────────
  const lookupGroup = useCallback(async () => {
    if (!token) { setStatus('not_found'); return }

    const { data, error } = await supabase
      .from('groups')
      .select('id, name')
      .eq('invite_token', token)
      .maybeSingle()

    if (error || !data) {
      setStatus('not_found')
      return
    }

    setGroup(data)

    // If user is logged in, check if they're already a member
    if (user) {
      const { data: existing } = await supabase
        .from('group_members')
        .select('id')
        .eq('group_id', data.id)
        .eq('user_id', user.id)
        .maybeSingle()

      if (existing) {
        setStatus('already_member')
        // Auto-redirect to the group page after a brief moment
        setTimeout(() => navigate(`/groups/${data.id}`), 1500)
        return
      }
    }

    setStatus('ready')
  }, [token, user, navigate])

  useEffect(() => { lookupGroup() }, [lookupGroup])

  // ── Join handler ─────────────────────────────────────────
  async function handleJoin() {
    if (!user || !group) return

    setStatus('joining')
    try {
      const { error } = await supabase
        .from('group_members')
        .insert({ group_id: group.id, user_id: user.id })

      if (error) {
        // Duplicate key means they're already a member
        if (error.code === '23505') {
          setStatus('already_member')
          setTimeout(() => navigate(`/groups/${group.id}`), 1000)
          return
        }
        throw error
      }

      clearPendingInvite()
      setStatus('joined')
      toast({ type: 'success', title: `Joined "${group.name}"!` })
      setTimeout(() => navigate(`/groups/${group.id}`), 1200)
    } catch (err: any) {
      toast({ type: 'error', title: 'Failed to join group', message: err.message })
      setStatus('ready')
    }
  }

  // ── Save token for post-auth redirect (unauthenticated users) ──
  function handleAuthRedirect(path: '/login' | '/signup') {
    if (token) savePendingInvite(token)
    navigate(path)
  }

  // ── Render ───────────────────────────────────────────────
  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-md mx-auto px-4 py-16 animate-fade-in">
        {/* ── Loading ─────────────────────── */}
        {status === 'loading' && (
          <GlassCard className="text-center py-16">
            <Loader2 className="w-10 h-10 animate-spin text-brand-400 mx-auto mb-4" />
            <p className="text-sm text-white/50">Looking up invite…</p>
          </GlassCard>
        )}

        {/* ── Not Found ──────────────────── */}
        {status === 'not_found' && (
          <GlassCard className="text-center py-16">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-white/80 mb-2">Invalid Invite</h2>
            <p className="text-sm text-white/40 mb-6">
              This invite link is invalid or has expired.
            </p>
            <Link to="/dashboard" className="btn-secondary inline-flex">
              Go to Dashboard
            </Link>
          </GlassCard>
        )}

        {/* ── Ready to join ──────────────── */}
        {(status === 'ready' || status === 'joining') && group && (
          <GlassCard className="text-center py-10 space-y-6">
            {/* Group avatar */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white mx-auto"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              {group.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-white/35 mb-1">You've been invited to join</p>
              <h2 className="text-2xl font-bold text-white/90">{group.name}</h2>
            </div>

            {user ? (
              /* Authenticated — show Join button */
              <button
                onClick={handleJoin}
                disabled={status === 'joining'}
                className="btn-primary w-full py-3 text-sm"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 15px rgba(16,185,129,0.35)' }}
                id="join-group-btn"
              >
                {status === 'joining'
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Joining…</>
                  : <><Users className="w-4 h-4" /> Join Group</>
                }
              </button>
            ) : (
              /* Unauthenticated — show Login / Signup options */
              <div className="space-y-3">
                <p className="text-sm text-white/50">Sign in or create an account to join this group.</p>
                <button
                  onClick={() => handleAuthRedirect('/login')}
                  className="btn-primary w-full py-3 text-sm"
                  id="invite-login-btn"
                >
                  <LogIn className="w-4 h-4" /> Log In
                </button>
                <button
                  onClick={() => handleAuthRedirect('/signup')}
                  className="btn-secondary w-full py-3 text-sm"
                  id="invite-signup-btn"
                >
                  <UserPlus className="w-4 h-4" /> Create Account
                </button>
              </div>
            )}
          </GlassCard>
        )}

        {/* ── Already a member ───────────── */}
        {status === 'already_member' && group && (
          <GlassCard className="text-center py-10 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
              <Check className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-lg font-bold text-white/80">You're already a member!</h2>
            <p className="text-sm text-white/40">Redirecting to <strong>{group.name}</strong>…</p>
          </GlassCard>
        )}

        {/* ── Just joined ────────────────── */}
        {status === 'joined' && group && (
          <GlassCard className="text-center py-10 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto animate-scale-in">
              <Check className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-lg font-bold text-white/80">Welcome to {group.name}!</h2>
            <p className="text-sm text-white/40">Redirecting…</p>
          </GlassCard>
        )}
      </main>
    </div>
  )
}
