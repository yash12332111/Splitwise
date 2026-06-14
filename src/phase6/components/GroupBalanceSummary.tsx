import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { formatCurrency } from '@/phase1/lib/utils'
import type { MemberBalance } from '@/phase6/hooks/useSettlements'

interface GroupBalanceSummaryProps {
  balances: MemberBalance[]
  isLoading: boolean
}

export function GroupBalanceSummary({ balances, isLoading }: GroupBalanceSummaryProps) {
  if (isLoading) {
    return (
      <GlassCard>
        <p className="text-xs font-semibold uppercase tracking-wider text-white/35 mb-4">Balances</p>
        <div className="space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="flex items-center gap-3">
              <div className="skeleton w-7 h-7 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="skeleton h-3 w-28 rounded" />
                <div className="skeleton h-2.5 w-20 rounded" />
              </div>
              <div className="skeleton h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      </GlassCard>
    )
  }

  const nonZero = balances.filter(b => b.netOwed !== 0)

  // All settled state
  if (nonZero.length === 0) {
    return (
      <GlassCard>
        <p className="text-xs font-semibold uppercase tracking-wider text-white/35 mb-3">Balances</p>
        <div className="flex items-center gap-2 py-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 icon-circle-emerald">
            <Minus className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-400">All settled up! 🎉</p>
            <p className="text-xs text-white/35">No outstanding balances.</p>
          </div>
        </div>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      <p className="text-xs font-semibold uppercase tracking-wider text-white/35 mb-4">Balances</p>
      <div className="space-y-3">
        {nonZero.map(b => {
          const iOwe = b.netOwed > 0
          return (
            <div key={b.memberId} className="flex items-center gap-3">
              {/* Direction icon */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                  iOwe ? 'icon-circle-red' : 'icon-circle-emerald'
                }`}
              >
                {iOwe
                  ? <TrendingDown className="w-3.5 h-3.5 text-red-400" />
                  : <TrendingUp   className="w-3.5 h-3.5 text-emerald-400" />
                }
              </div>

              {/* Name + direction label */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white/90 truncate">{b.memberName}</p>
                <p className="text-xs text-white/40">
                  {iOwe ? 'You owe' : 'Owes you'}
                </p>
              </div>

              {/* Amount */}
              <span
                className="text-sm font-bold flex-shrink-0"
                style={{ color: iOwe ? '#f87171' : '#34d399' }}
              >
                {formatCurrency(Math.abs(b.netOwed))}
              </span>
            </div>
          )
        })}
      </div>
    </GlassCard>
  )
}
