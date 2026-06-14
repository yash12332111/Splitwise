import { useState } from 'react'
import { UserPlus, UserMinus, Crown, Loader2 } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { cn, isValidPublicId } from '@/phase1/lib/utils'
import type { GroupMember, Profile } from '@/phase1/lib/types'

interface MemberListProps {
  members: (GroupMember & { profile: Profile })[]
  currentUserId: string
  creatorId: string
  isLoading: boolean
  onAddMember: (publicId: string) => Promise<void>
  onRemoveMember: (memberId: string, memberName: string) => Promise<void>
}

export function MemberList({
  members,
  currentUserId,
  creatorId,
  isLoading,
  onAddMember,
  onRemoveMember,
}: MemberListProps) {
  const [addInput, setAddInput] = useState('')
  const [addStatus, setAddStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [addError, setAddError] = useState('')
  const [removingId, setRemovingId] = useState<string | null>(null)

  const isCreator = currentUserId === creatorId

  async function handleAdd() {
    const trimmed = addInput.trim().toUpperCase()
    if (!trimmed) return

    if (!isValidPublicId(trimmed)) {
      setAddError('Invalid format. Use SG-XXXXXX')
      return
    }

    setAddStatus('loading')
    setAddError('')
    try {
      await onAddMember(trimmed)
      setAddInput('')
      setAddStatus('idle')
    } catch (err: any) {
      setAddStatus('error')
      setAddError(err.message ?? 'Could not add member.')
    }
  }

  async function handleRemove(memberId: string, memberName: string) {
    if (!confirm(`Remove ${memberName} from this group?`)) return
    setRemovingId(memberId)
    try {
      await onRemoveMember(memberId, memberName)
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-white/90">
          Members <span className="text-white/30 font-normal text-sm">({members.length})</span>
        </h2>
      </div>

      {/* Member list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3">
              <div className="skeleton w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="skeleton h-3 w-24 rounded" />
                <div className="skeleton h-2.5 w-16 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {members.map(member => (
            <div
              key={member.id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-white/5"
            >
              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
              >
                {member.profile?.full_name?.charAt(0)?.toUpperCase() ?? '?'}
              </div>

              {/* Name + ID */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-white/85 truncate">
                    {member.profile?.full_name ?? 'Unknown'}
                    {member.user_id === currentUserId && (
                      <span className="text-white/30 font-normal"> (you)</span>
                    )}
                  </p>
                  {member.user_id === creatorId && (
                    <Crown className="w-3 h-3 text-amber-400 flex-shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-white/35 font-mono">{member.profile?.public_id}</p>
              </div>

              {/* Remove button (only creator can remove, can't remove self) */}
              {isCreator && member.user_id !== currentUserId && member.user_id !== creatorId && (
                <button
                  onClick={() => handleRemove(member.id, member.profile?.full_name ?? 'member')}
                  disabled={removingId === member.id}
                  className={cn(
                    'w-8 h-8 rounded-xl flex items-center justify-center transition-all',
                    'hover:bg-red-500/15 text-white/25 hover:text-red-400',
                    'disabled:opacity-40 disabled:cursor-not-allowed'
                  )}
                  aria-label={`Remove ${member.profile?.full_name}`}
                >
                  {removingId === member.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserMinus className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add member input (only creator) */}
      {isCreator && (
        <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <label className="label">Add Member by Public ID</label>
          <div className="flex gap-2">
            <input
              id="add-member-input"
              type="text"
              className="input-glass flex-1"
              placeholder="SG-XXXXXX"
              value={addInput}
              onChange={e => { setAddInput(e.target.value.toUpperCase()); setAddError('') }}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
              maxLength={9}
            />
            <button
              onClick={handleAdd}
              disabled={addStatus === 'loading' || !addInput.trim()}
              className={cn(
                'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200',
                'disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/10',
              )}
              style={{ border: '1px solid rgba(255,255,255,0.15)' }}
              aria-label="Add member"
              id="add-member-btn"
            >
              {addStatus === 'loading' ? (
                <Loader2 className="w-4 h-4 text-white/60 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4 text-white/60" />
              )}
            </button>
          </div>
          {addError && <p className="input-error">{addError}</p>}
        </div>
      )}
    </GlassCard>
  )
}
