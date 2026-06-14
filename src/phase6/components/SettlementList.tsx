import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { formatCurrency, formatRelativeTime } from '@/phase1/lib/utils'
import { useAuth } from '@/phase1/context/AuthContext'
import { cn } from '@/phase1/lib/utils'
import type { SettlementWithProfiles } from '@/phase6/hooks/useSettlements'

interface SettlementListProps {
  settlements: SettlementWithProfiles[]
  isLoading: boolean
  hasMore: boolean
  onLoadMore: () => void
}

export function SettlementList({
  settlements,
  isLoading,
  hasMore,
  onLoadMore,
}: SettlementListProps) {
  const { user } = useAuth()

  // ── Loading skeletons ──────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <GlassCard key={i}>
            <div className="flex items-center gap-3">
              <div className="skeleton w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3.5 w-48 rounded" />
                <div className="skeleton h-3 w-24 rounded" />
              </div>
              <div className="skeleton h-5 w-16 rounded" />
            </div>
          </GlassCard>
        ))}
      </div>
    )
  }

  // ── Empty state ────────────────────────────────────────────
  if (settlements.length === 0) {
    return (
      <GlassCard className="text-center py-12">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 icon-circle-emerald">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
        </div>
        <h3 className="font-bold text-white/70 mb-1">No settlements yet</h3>
        <p className="text-sm text-white/35">
          Use "Settle Up" to record payments between members.
        </p>
      </GlassCard>
    )
  }

  return (
    <div className="space-y-3">
      {settlements.map((s, i) => {
        const paidByMe = s.paid_by === user?.id
        const paidToMe = s.paid_to === user?.id

        const fromName = paidByMe ? 'You' : (s.paid_by_profile?.full_name ?? 'Someone')
        const toName   = paidToMe ? 'you' : (s.paid_to_profile?.full_name ?? 'Someone')

        const avatarName = (paidByMe
          ? s.paid_to_profile?.full_name
          : s.paid_by_profile?.full_name
        )?.charAt(0)?.toUpperCase() ?? '?'

        return (
          <GlassCard key={s.id} className="animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
              >
                {avatarName}
              </div>

              {/* Description */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white/90 flex items-center gap-1.5 flex-wrap">
                  <span>{fromName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span>{toName}</span>
                </p>
                <p className="text-xs text-white/40 mt-0.5">
                  {formatRelativeTime(s.created_at)}
                </p>
              </div>

              {/* Amount badge — uses CSS classes for light-mode awareness */}
              <div
                className={cn(
                  'flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold',
                  paidByMe ? 'settlement-badge-paid' : 'settlement-badge-received'
                )}
                style={{
                  background: paidByMe
                    ? 'rgba(239,68,68,0.12)'
                    : 'rgba(16,185,129,0.12)',
                  color: paidByMe ? '#f87171' : '#34d399',
                  border: `1px solid ${paidByMe ? 'rgba(239,68,68,0.25)' : 'rgba(16,185,129,0.25)'}`,
                }}
              >
                {paidByMe ? '−' : '+'}{formatCurrency(s.amount)}
              </div>
            </div>
          </GlassCard>
        )
      })}

      {/* Pagination */}
      {hasMore && (
        <button
          onClick={onLoadMore}
          aria-label="Load more settlements"
          className="w-full py-3 rounded-xl text-sm font-semibold text-white/50 hover:text-white/80 transition-colors border-glass"
        >
          <Loader2 className="w-4 h-4 inline mr-2" />
          Load more
        </button>
      )}
    </div>
  )
}
