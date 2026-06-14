import { Users, Crown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import type { Group } from '@/phase1/lib/types'

interface GroupCardProps {
  group: Group
  isCreator: boolean
  index?: number
}

const groupGradients = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #8b5cf6, #a78bfa)',
  'linear-gradient(135deg, #2dd4bf, #06b6d4)',
  'linear-gradient(135deg, #f472b6, #ec4899)',
  'linear-gradient(135deg, #f59e0b, #f97316)',
  'linear-gradient(135deg, #6366f1, #2dd4bf)',
]

const groupGlows: Array<'brand' | 'teal' | 'rose' | 'emerald'> = [
  'brand', 'brand', 'teal', 'rose', 'brand', 'teal',
]

export function GroupCard({ group, isCreator, index = 0 }: GroupCardProps) {
  const navigate = useNavigate()
  const gradient = groupGradients[index % groupGradients.length]
  const glow = groupGlows[index % groupGlows.length]

  return (
    <GlassCard
      hover
      glow={glow}
      className="animate-slide-up cursor-pointer"
      onClick={() => navigate(`/groups/${group.id}`)}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Icon */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-lg font-black text-white"
          style={{
            background: gradient,
            boxShadow: `0 0 16px ${gradient.includes('#2dd4bf') ? 'rgba(45,212,191,0.2)' : gradient.includes('#f472b6') ? 'rgba(244,114,182,0.2)' : 'rgba(99,102,241,0.2)'}`,
          }}
        >
          {group.name.charAt(0).toUpperCase()}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-white/90 truncate">{group.name}</h3>
            {isCreator && (
              <Crown className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <Users className="w-3.5 h-3.5 text-white/30" />
            <span className="text-xs text-white/35 font-medium">
              {group.member_count ?? 0} member{(group.member_count ?? 0) !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Balance pill */}
        <div className="flex-shrink-0 text-right">
          {group.net_balance === 0 ? (
            <span className="badge-brand text-[10px]">Settled</span>
          ) : group.net_balance! > 0 ? (
            <span className="badge-success text-[10px]">+you're owed</span>
          ) : (
            <span className="badge-danger text-[10px]">you owe</span>
          )}
        </div>
      </div>

      {/* Created date */}
      <p className="text-[10px] text-white/20 mt-3 font-medium">
        Created {new Date(group.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
      </p>
    </GlassCard>
  )
}
