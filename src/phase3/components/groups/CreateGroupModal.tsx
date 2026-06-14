import { useState, useRef } from 'react'
import { X, Plus, Search, Users, Loader2 } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { cn, isValidPublicId } from '@/phase1/lib/utils'
import { supabase } from '@/phase1/lib/supabase'

interface CreateGroupModalProps {
  onClose: () => void
  onCreate: (name: string, memberPublicIds: string[]) => Promise<void>
}

interface InvitedMember {
  publicId: string
  fullName: string
}

export function CreateGroupModal({ onClose, onCreate }: CreateGroupModalProps) {
  const [name, setName] = useState('')
  const [memberInput, setMemberInput] = useState('')
  const [invitedMembers, setInvitedMembers] = useState<InvitedMember[]>([])
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [searchError, setSearchError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const nameInputRef = useRef<HTMLInputElement>(null)

  async function handleAddMember() {
    const trimmed = memberInput.trim().toUpperCase()
    if (!trimmed) return

    if (!isValidPublicId(trimmed)) {
      setSearchError('Invalid format. Use SG-XXXXXX')
      return
    }

    if (invitedMembers.some(m => m.publicId === trimmed)) {
      setSearchError('Already added.')
      return
    }

    setSearchStatus('loading')
    setSearchError('')

    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, public_id')
      .eq('public_id', trimmed)
      .maybeSingle()

    if (error || !data) {
      setSearchStatus('error')
      setSearchError('No user found with that ID.')
      return
    }

    setInvitedMembers(prev => [...prev, { publicId: data.public_id, fullName: data.full_name }])
    setMemberInput('')
    setSearchStatus('idle')
  }

  function handleRemoveMember(publicId: string) {
    setInvitedMembers(prev => prev.filter(m => m.publicId !== publicId))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Group name is required.')
      nameInputRef.current?.focus()
      return
    }

    setIsSubmitting(true)
    setError('')
    try {
      await onCreate(trimmedName, invitedMembers.map(m => m.publicId))
      onClose()
    } catch (err: any) {
      setError(err.message ?? 'Failed to create group.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <GlassCard className="w-full max-w-md animate-scale-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-brand-50 border border-brand-100 text-brand-600 dark:bg-brand-500/10 dark:border-brand-500/20 dark:text-brand-400"
            >
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Create Group</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Group name */}
          <div>
            <label className="label">Group Name</label>
            <input
              ref={nameInputRef}
              id="group-name-input"
              type="text"
              className="input-glass"
              placeholder="e.g. Goa Trip, Flat Mates, Team Lunch"
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              maxLength={60}
              autoFocus
            />
            {error && <p className="input-error">{error}</p>}
          </div>

          {/* Member invite */}
          <div>
            <label className="label">Invite Members (optional)</label>
            <div className="flex gap-2">
              <input
                id="member-search-input"
                type="text"
                className="input-glass flex-1"
                placeholder="SG-XXXXXX"
                value={memberInput}
                onChange={e => { setMemberInput(e.target.value.toUpperCase()); setSearchError('') }}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddMember())}
                maxLength={9}
              />
              <button
                type="button"
                onClick={handleAddMember}
                disabled={searchStatus === 'loading' || !memberInput.trim()}
                className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200',
                  'disabled:opacity-40 disabled:cursor-not-allowed',
                  'border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
                )}
                aria-label="Add member"
              >
                {searchStatus === 'loading' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
              </button>
            </div>
            {searchError && <p className="input-error">{searchError}</p>}

            {/* Invited member chips */}
            {invitedMembers.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {invitedMembers.map(m => (
                  <div
                    key={m.publicId}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:border-brand-500/20"
                  >
                    <span>{m.fullName}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(m.publicId)}
                      className="hover:text-brand-900 dark:hover:text-brand-100 transition-colors"
                      aria-label={`Remove ${m.fullName}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {invitedMembers.length === 0 && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
                You can also add members after creating the group.
              </p>
            )}
          </div>

          {/* Warning if no extra members */}
          {invitedMembers.length === 0 && (
            <div
              className="flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20"
            >
              <span>⚠️</span>
              <span className="font-medium">Add at least one more member to split expenses in this group.</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="btn-primary flex-1"
              id="create-group-submit-btn"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Creating…</>
              ) : (
                <><Plus className="w-4 h-4" /> Create Group</>
              )}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
