import { Sun, Moon, LogOut, LayoutDashboard, Users, Sparkles } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/phase1/context/AuthContext'
import { useTheme } from '@/phase1/context/ThemeContext'
import { useToast } from '@/phase1/components/layout/Toast'
import { cn } from '@/phase1/lib/utils'

export function Navbar() {
  const { profile, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleLogout() {
    await logout()
    toast({ type: 'info', title: 'Signed out', message: 'See you next time!' })
  }

  return (
    <nav className="sticky top-0 z-50 border-b" style={{
      background: theme === 'dark'
        ? 'rgba(10, 10, 26, 0.7)'
        : 'rgba(255, 255, 255, 0.6)',
      borderColor: theme === 'dark'
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(99,102,241,0.08)',
      backdropFilter: 'blur(24px) saturate(1.5)',
      WebkitBackdropFilter: 'blur(24px) saturate(1.5)',
    }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer relative group"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a78bfa)',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)',
            }}
            onClick={() => navigate('/dashboard')}
          >
            <Sparkles className="w-4 h-4 text-white" />
            <div
              className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #6366f1, #2dd4bf)',
                boxShadow: '0 0 30px rgba(139, 92, 246, 0.4)',
              }}
            />
            <Sparkles className="w-4 h-4 text-white absolute z-10" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-base font-black text-gradient leading-tight">SplitGlass</h1>
            <p className="text-[10px] text-white/25 -mt-0.5 font-medium tracking-wide">Split expenses beautifully</p>
          </div>
        </div>

        {/* Nav tabs */}
        <div className="hidden md:flex items-center gap-1 p-1 rounded-xl"
          style={{
            background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(99,102,241,0.04)',
            border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(99,102,241,0.08)'}`,
          }}
        >
          <NavTab
            icon={LayoutDashboard}
            label="Dashboard"
            active={location.pathname === '/dashboard'}
            onClick={() => navigate('/dashboard')}
          />
          <NavTab
            icon={Users}
            label="Groups"
            active={location.pathname.startsWith('/groups')}
            onClick={() => navigate('/groups')}
          />
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* User badge */}
          {profile && (
            <div className="hidden sm:flex items-center gap-2.5 mr-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  boxShadow: `0 0 0 2px ${theme === 'dark' ? '#0a0a1a' : '#f8faff'}, 0 0 0 4px rgba(99, 102, 241, 0.3)`,
                }}
              >
                {profile.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-white/80 leading-tight">{profile.full_name}</p>
                <p className="text-[10px] text-white/30 font-mono tracking-wider">{profile.public_id}</p>
              </div>
            </div>
          )}

          {/* Mobile Groups icon */}
          <button
            onClick={() => navigate('/groups')}
            className={cn(
              'md:hidden w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300',
              location.pathname.startsWith('/groups')
                ? 'bg-white/10 text-white/90'
                : 'text-white/40 hover:bg-white/10 hover:text-white/70'
            )}
            aria-label="Groups"
          >
            <Users className="w-4 h-4" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300',
              'hover:bg-white/10 active:scale-90'
            )}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            id="theme-toggle-btn"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 transition-transform duration-500 hover:rotate-90" />
            ) : (
              <Moon className="w-4 h-4 text-brand-600 transition-transform duration-500 hover:-rotate-12" />
            )}
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300',
              'text-white/40 hover:bg-red-500/10 hover:text-red-400 active:scale-90'
            )}
            aria-label="Sign out"
            id="logout-btn"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  )
}

// ─── Nav Tab ─────────────────────────────────────────────

function NavTab({
  icon: Icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ElementType
  label: string
  active?: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300',
        active
          ? 'text-white/95'
          : 'text-white/35 hover:text-white/65'
      )}
    >
      {active && (
        <div
          className="absolute inset-0 rounded-lg animate-fade-in"
          style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15))',
            boxShadow: '0 0 16px rgba(99, 102, 241, 0.1)',
          }}
        />
      )}
      <Icon className="w-4 h-4 relative z-10" />
      <span className="relative z-10">{label}</span>
    </button>
  )
}
