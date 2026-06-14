import { useState, useId } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, Send } from 'lucide-react'
import { useAuth } from '@/phase1/context/AuthContext'
import { useToast } from '@/phase1/components/layout/Toast'
import { GlassCard } from '@/phase1/components/layout/GlassCard'


export function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const { toast } = useToast()

  const [email, setEmail]         = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent]       = useState(false)
  const [error, setError]         = useState('')

  const emailId = useId()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    setIsLoading(true)
    try {
      await resetPassword(email.trim())
      setIsSent(true)
      toast({ type: 'success', title: 'Email sent', message: 'Check your inbox for the reset link.' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send reset link.'
      setError(msg)
      toast({ type: 'error', title: 'Error', message: msg })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md relative z-10 animate-fade-in">
        
        <Link to="/login" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to login
        </Link>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Reset Password</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">We'll send you a link to reset your password</p>
        </div>

        <GlassCard className="p-8">
          {isSent ? (
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-500/20 mb-6">
                <Send className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Check your email</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">
                We've sent a password reset link to <br/>
                <span className="font-medium text-slate-700 dark:text-slate-300">{email}</span>
              </p>
              <button onClick={() => setIsSent(false)} className="text-brand-600 dark:text-brand-400 hover:underline text-sm font-medium">
                Try a different email
              </button>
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
                <label htmlFor={emailId} className="label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id={emailId}
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError('') }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="input-glass pl-10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full mt-2"
              >
                {isLoading ? <span className="animate-pulse">Sending link…</span> : 'Send Reset Link'}
              </button>
            </form>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
