import { Receipt, ArrowRightLeft, Inbox, Sparkles } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { formatCurrency, formatRelativeTime } from '@/phase1/lib/utils'
import { useAuth } from '@/phase1/context/AuthContext'
import type { ActivityItem } from '@/phase2/hooks/useDashboard'

interface ActivityFeedProps {
  activities: ActivityItem[]
  isLoading: boolean
}

export function ActivityFeed({ activities, isLoading }: ActivityFeedProps) {
  const { user } = useAuth()

  if (isLoading) {
    return (
      <GlassCard>
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/35 mb-5">
          Recent Activity
        </h2>
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex items-center gap-3">
              <div className="skeleton w-9 h-9 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3.5 w-3/4 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
              <div className="skeleton h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      </GlassCard>
    )
  }

  if (activities.length === 0) {
    return (
      <GlassCard className="text-center py-12">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5 animate-glow-pulse"
          style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))',
            border: '1px solid rgba(99,102,241,0.15)',
          }}
        >
          <Inbox className="w-7 h-7 text-brand-400" />
        </div>
        <p className="text-white/55 text-sm font-semibold">
          No recent activity
        </p>
        <p className="text-white/25 text-xs mt-1.5">
          Add an expense to get started.
        </p>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/35">
          Recent Activity
        </h2>
        <Sparkles className="w-3.5 h-3.5 text-white/15" />
      </div>
      <div className="space-y-0.5 max-h-[400px] overflow-y-auto custom-scroll">
        {activities.map((item, i) => (
          <ActivityRow key={item.id} item={item} userId={user?.id ?? ''} index={i} />
        ))}
      </div>
    </GlassCard>
  )
}

// ─── Single Activity Row ─────────────────────────────────

function ActivityRow({
  item,
  userId,
  index,
}: {
  item: ActivityItem
  userId: string
  index: number
}) {
  const isExpense = item.kind === 'expense'
  const isYou = item.paid_by_id === userId

  return (
    <div
      className="group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 animate-fade-in hover:bg-white/[0.03]"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Colored left accent on hover */}
      <div
        className="w-0.5 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex-shrink-0"
        style={{
          background: isExpense
            ? 'linear-gradient(180deg, #6366f1, #8b5cf6)'
            : 'linear-gradient(180deg, #10b981, #2dd4bf)',
        }}
      />

      {/* Icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
        style={{
          background: isExpense
            ? 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))'
            : 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(45,212,191,0.08))',
          border: `1px solid ${isExpense ? 'rgba(99,102,241,0.15)' : 'rgba(16,185,129,0.15)'}`,
        }}
      >
        {isExpense ? (
          <Receipt className="w-4 h-4 text-brand-400" />
        ) : (
          <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {isExpense ? (
          <>
            <p className="text-sm text-white/85 truncate">
              <span className="font-bold">{isYou ? 'You' : item.paid_by_name}</span>
              {' added '}
              <span className="font-bold text-white/95">"{item.title}"</span>
            </p>
            <p className="text-[11px] text-white/30 mt-0.5">
              {item.split_type === 'equal' ? 'Equal split' :
               item.split_type === 'percentage' ? 'Percentage split' : 'Custom split'}
              {item.group_name && ` · ${item.group_name}`}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-white/85 truncate">
              <span className="font-bold">{isYou ? 'You' : item.paid_by_name}</span>
              {' settled with '}
              <span className="font-bold">{item.paid_to_id === userId ? 'you' : item.paid_to_name}</span>
            </p>
            <p className="text-[11px] text-white/30 mt-0.5">
              Settlement{item.group_name && ` · ${item.group_name}`}
            </p>
          </>
        )}
      </div>

      {/* Amount & Time */}
      <div className="flex-shrink-0 text-right">
        <p className={`text-sm font-black ${isExpense ? 'text-white/75' : 'text-emerald-400'}`}>
          {isExpense ? '' : '+'}{formatCurrency(item.amount)}
        </p>
        <p className="text-[10px] text-white/25 mt-0.5 font-medium">
          {formatRelativeTime(item.created_at)}
        </p>
      </div>
    </div>
  )
}
