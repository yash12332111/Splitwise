import { TrendingDown, TrendingUp, Scale, PartyPopper } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { formatCurrency } from '@/phase1/lib/utils'
import type { UserBalance } from '@/phase1/lib/types'

interface BalanceCardsProps {
  balance: UserBalance
  isLoading: boolean
}

export function BalanceCards({ balance, isLoading }: BalanceCardsProps) {
  const isSettled = balance.netBalance === 0 && balance.totalOwed === 0 && balance.totalOwedToYou === 0

  const cards = [
    {
      label: 'You Owe',
      value: balance.totalOwed,
      icon: TrendingDown,
      glow: 'rose' as const,
      iconBg: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(244, 114, 182, 0.1))',
      iconBorder: 'rgba(239, 68, 68, 0.2)',
      iconColor: 'text-red-400',
      valueColor: balance.totalOwed > 0 ? 'text-red-400' : 'text-white/50',
      accentGrad: 'linear-gradient(135deg, rgba(239, 68, 68, 0.04), transparent)',
    },
    {
      label: 'Owed to You',
      value: balance.totalOwedToYou,
      icon: TrendingUp,
      glow: 'emerald' as const,
      iconBg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(45, 212, 191, 0.1))',
      iconBorder: 'rgba(16, 185, 129, 0.2)',
      iconColor: 'text-emerald-400',
      valueColor: balance.totalOwedToYou > 0 ? 'text-emerald-400' : 'text-white/50',
      accentGrad: 'linear-gradient(135deg, rgba(16, 185, 129, 0.04), transparent)',
    },
    {
      label: 'Net Balance',
      value: balance.netBalance,
      icon: isSettled ? PartyPopper : Scale,
      glow: 'brand' as const,
      iconBg: balance.netBalance > 0
        ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(45, 212, 191, 0.1))'
        : balance.netBalance < 0
        ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(244, 114, 182, 0.1))'
        : 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.1))',
      iconBorder: balance.netBalance > 0
        ? 'rgba(16, 185, 129, 0.2)'
        : balance.netBalance < 0
        ? 'rgba(239, 68, 68, 0.2)'
        : 'rgba(99, 102, 241, 0.2)',
      iconColor: balance.netBalance > 0
        ? 'text-emerald-400'
        : balance.netBalance < 0
        ? 'text-red-400'
        : 'text-brand-400',
      valueColor: balance.netBalance > 0
        ? 'text-emerald-400'
        : balance.netBalance < 0
        ? 'text-red-400'
        : 'text-brand-400',
      accentGrad: balance.netBalance > 0
        ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.04), transparent)'
        : balance.netBalance < 0
        ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.04), transparent)'
        : 'linear-gradient(135deg, rgba(99, 102, 241, 0.04), transparent)',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <GlassCard
          key={card.label}
          className="animate-slide-up"
          hover
          glow={card.glow}
          style={{ animationDelay: `${i * 100}ms` }}
        >
          {/* Subtle accent gradient overlay */}
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ background: card.accentGrad }}
          />

          <div className="flex items-start justify-between relative">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/35">
                {card.label}
              </p>

              {isLoading ? (
                <div className="skeleton h-8 w-28 mt-2.5 rounded-lg" />
              ) : (
                <p className={`text-2xl font-black mt-1.5 ${card.valueColor} transition-colors`}>
                  {card.label === 'Net Balance' && isSettled ? (
                    <span className="text-brand-400">All settled! 🎉</span>
                  ) : card.label === 'Net Balance' ? (
                    <>
                      {card.value >= 0 ? '+' : '−'}
                      {formatCurrency(card.value)}
                    </>
                  ) : (
                    formatCurrency(card.value)
                  )}
                </p>
              )}
            </div>

            <div
              className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center"
              style={{
                background: card.iconBg,
                border: `1px solid ${card.iconBorder}`,
                boxShadow: `0 0 16px ${card.iconBorder}`,
              }}
            >
              <card.icon className={`w-5 h-5 ${card.iconColor}`} />
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  )
}
