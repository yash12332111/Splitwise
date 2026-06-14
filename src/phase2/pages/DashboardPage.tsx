import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Navbar } from '@/phase1/components/layout/Navbar'
import { BalanceCards } from '@/phase2/components/dashboard/BalanceCards'
import { ActivityFeed } from '@/phase2/components/dashboard/ActivityFeed'
import { FriendSearch } from '@/phase2/components/dashboard/FriendSearch'
import { useDashboard } from '@/phase2/hooks/useDashboard'
import { useAuth } from '@/phase1/context/AuthContext'
import { getPendingInvite, clearPendingInvite } from '@/phase8/pages/JoinGroupPage'

export function DashboardPage() {
  const { profile } = useAuth()
  const { balance, activities, isLoading } = useDashboard()
  const navigate = useNavigate()

  // Phase 8: If user just signed up/logged in via invite link, redirect them
  useEffect(() => {
    const pendingToken = getPendingInvite()
    if (pendingToken) {
      clearPendingInvite()
      navigate(`/join/${pendingToken}`, { replace: true })
    }
  }, [navigate])
  return (
    <div className="min-h-screen relative bg-slate-50 dark:bg-slate-950">

      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 relative z-10">
        {/* Welcome header */}
        <div className="animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Welcome back, <span className="text-brand-600 dark:text-brand-400">{profile?.full_name ?? '…'}</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
            Here's your expense summary
          </p>
        </div>

        {/* Balance Cards */}
        <BalanceCards balance={balance} isLoading={isLoading} />

        {/* Activity Feed + Friend Search — side-by-side on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activity Feed — takes 2/3 on desktop */}
          <div className="lg:col-span-2">
            <ActivityFeed activities={activities} isLoading={isLoading} />
          </div>

          {/* Friend Search — takes 1/3 on desktop */}
          <div className="lg:col-span-1">
            <FriendSearch />
          </div>
        </div>
      </main>
    </div>
  )
}
