import { useState, useId } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, UserPlus, Mail, Lock, User, Wallet, AtSign } from 'lucide-react'
import { useAuth } from '@/phase1/context/AuthContext'
import { useToast } from '@/phase1/components/layout/Toast'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { cn } from '@/phase1/lib/utils'

export function SignupPage() {
  const { signup } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName]     = useState('')
  const [username, setUsername]     = useState('')
  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [showPass, setShowPass]     = useState(false)
  const [isLoading, setIsLoading]   = useState(false)
  const [errors, setErrors]         = useState<Record<string, string>>({})

  const fullNameId = useId()
  const usernameId = useId()
  const emailId    = useId()
  const passwordId = useId()

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (!fullName.trim())                   e.fullName = 'Full name is required.'
    if (!username.trim())                   e.username = 'Username is required.'
    else if (!/^[a-zA-Z0-9_]{3,20}$/.test(username))
                                            e.username = 'Username must be 3–20 alphanumeric characters.'
    if (!email.trim())                      e.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Please enter a valid email address.'
    
    if (!password)                          e.password = 'Password is required.'
    else if (password.length < 8)           e.password = 'Password must be at least 8 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setIsLoading(true)
    try {
      await signup({ fullName, username, email, password })
      toast({ type: 'success', title: 'Account created!', message: 'Welcome to SplitGlass.' })
      navigate('/dashboard')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.'
      toast({ type: 'error', title: 'Signup failed', message: msg })
      if (msg.toLowerCase().includes('username')) {
        setErrors(prev => ({ ...prev, username: msg }))
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-600 shadow-sm mb-6">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">SplitGlass</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Create your account</p>
        </div>

        <GlassCard className="p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Full Name */}
            <div>
              <label htmlFor={fullNameId} className="label">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id={fullNameId}
                  type="text"
                  value={fullName}
                  onChange={e => { setFullName(e.target.value); setErrors(p => ({ ...p, fullName: '' })) }}
                  placeholder="John Doe"
                  autoComplete="name"
                  className={cn('input-glass pl-10', errors.fullName && 'border-red-500 focus:border-red-500 focus:ring-red-500/20')}
                />
              </div>
              {errors.fullName && <p className="input-error">{errors.fullName}</p>}
            </div>

            {/* Username */}
            <div>
              <label htmlFor={usernameId} className="label">Username</label>
              <div className="relative">
                <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id={usernameId}
                  type="text"
                  value={username}
                  onChange={e => { setUsername(e.target.value); setErrors(p => ({ ...p, username: '' })) }}
                  placeholder="johndoe"
                  autoComplete="username"
                  className={cn('input-glass pl-10', errors.username && 'border-red-500 focus:border-red-500 focus:ring-red-500/20')}
                />
              </div>
              {errors.username && <p className="input-error">{errors.username}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor={emailId} className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id={emailId}
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })) }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={cn('input-glass pl-10', errors.email && 'border-red-500 focus:border-red-500 focus:ring-red-500/20')}
                />
              </div>
              {errors.email && <p className="input-error">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor={passwordId} className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id={passwordId}
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })) }}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  className={cn('input-glass pl-10 pr-10', errors.password && 'border-red-500 focus:border-red-500 focus:ring-red-500/20')}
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
              {errors.password && <p className="input-error">{errors.password}</p>}
            </div>

            <button
              type="submit"
              id="signup-submit-btn"
              disabled={isLoading}
              className="btn-primary w-full mt-3"
            >
              {isLoading
                ? <span className="animate-pulse">Creating account…</span>
                : <><UserPlus className="w-4 h-4" /> Create Account</>
              }
            </button>
          </form>

          <div className="divider" />

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  )
}
