import { useState, useId, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/phase1/context/AuthContext'
import { useToast } from '@/phase1/components/layout/Toast'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { cn } from '@/phase1/lib/utils'
import { supabase } from '@/phase1/lib/supabase'

export function ResetPasswordPage() {
  const { updatePassword } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [password, setPassword]   = useState('')
  const [showPass, setShowPass]   = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError]         = useState('')

  const passwordId = useId()

  useEffect(() => {
    // Check if we actually have a hash from Supabase email link
    const hash = window.location.hash
    if (!hash || !hash.includes('access_token')) {
      // In a real app, you might want to redirect them away if there's no token.
      // But for local testing, we might just let it be.
      // We will check auth state.
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) {
          setError('Invalid or expired password reset link.')
        }
      })
    }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setIsLoading(true)
    try {
      await updatePassword(password)
      setIsSuccess(true)
      toast({ type: 'success', title: 'Password updated', message: 'Your password has been changed successfully.' })
      setTimeout(() => navigate('/dashboard'), 2000)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update password.'
      setError(msg)
      toast({ type: 'error', title: 'Error', message: msg })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md relative z-10 animate-fade-in">

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Create New Password</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Enter your new password below</p>
        </div>

        <GlassCard className="p-8">
          {isSuccess ? (
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-500/20 mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Password Updated!</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">
                Redirecting you to the dashboard...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Global error */}
              {error && (
                <div className="rounded-xl px-4 py-3 text-sm font-medium bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 border border-red-200 dark:border-red-500/20">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor={passwordId} className="label">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id={passwordId}
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError('') }}
                    placeholder="Min. 8 characters"
                    className={cn('input-glass pl-10 pr-10')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(v => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !!error}
                className="btn-primary w-full mt-2"
              >
                {isLoading ? <span className="animate-pulse">Updating…</span> : 'Update Password'}
              </button>
            </form>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
