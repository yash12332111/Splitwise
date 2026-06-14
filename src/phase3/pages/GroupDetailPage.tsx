import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Trash2, Users, AlertCircle, Handshake, Share2 } from 'lucide-react'
import { Navbar } from '@/phase1/components/layout/Navbar'
import { MemberList } from '@/phase3/components/groups/MemberList'
import { ExpenseList } from '@/phase4/components/expenses/ExpenseList'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { useGroupDetail } from '@/phase3/hooks/useGroups'
import { useAuth } from '@/phase1/context/AuthContext'
import { useToast } from '@/phase1/components/layout/Toast'
import { supabase } from '@/phase1/lib/supabase'
import { useDashboard } from '@/phase2/hooks/useDashboard'
// Phase 6 imports
import { useSettlements } from '@/phase6/hooks/useSettlements'
import { SettleUpModal } from '@/phase6/components/SettleUpModal'
import { SettlementList } from '@/phase6/components/SettlementList'
import { GroupBalanceSummary } from '@/phase6/components/GroupBalanceSummary'
import type { MemberBalance } from '@/phase6/hooks/useSettlements'
// Phase 8 imports
import { SpendingAnalytics } from '@/phase8/components/SpendingAnalytics'
import { QuickAddExpense } from '@/phase8/components/QuickAddExpense'
import { useExpenses } from '@/phase4/hooks/useExpenses'
import type { ExpenseCategory } from '@/phase1/lib/types'
import type { ParsedExpense } from '@/phase8/lib/groqClient'
import { useCallback } from 'react'

export function GroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const { group, members, isLoading, addMember, removeMember } = useGroupDetail(id ?? '')
  // Task 6.4: need refetch to update dashboard balances after settlement
  const { refetch: refetchDashboard } = useDashboard()

  // ── Phase 6 — Settlements ─────────────────────────────────
  const {
    settlements,
    isLoading: settlementsLoading,
    hasMore,
    loadMore,
    createSettlement,
    calculateMemberBalances,
  } = useSettlements(id ?? '')

  const [memberBalances, setMemberBalances]   = useState<MemberBalance[]>([])
  const [balancesLoading, setBalancesLoading] = useState(true)
  const [showSettleModal, setShowSettleModal] = useState(false)

  // Phase 8: Need expenses for analytics
  const { expenses } = useExpenses(id ?? '')

  // Phase 8: QuickAdd AI prefill state
  const [quickAddPrefill, setQuickAddPrefill] = useState<{ title: string; amount: number; category: ExpenseCategory } | null>(null)

  const handleQuickAddParsed = useCallback((parsed: ParsedExpense) => {
    setQuickAddPrefill({
      title: parsed.title,
      amount: parsed.amount,
      category: parsed.category as ExpenseCategory,
    })
  }, [])

  const handleQuickAddConsumed = useCallback(() => {
    setQuickAddPrefill(null)
  }, [])

  // Recalculate balances whenever members or settlements change
  // Note: calculateMemberBalances is excluded from deps — it is stable
  // (useCallback on [user, groupId]) and including it causes infinite loops
  useEffect(() => {
    if (!members.length) return
    setBalancesLoading(true)
    calculateMemberBalances(members)
      .then(setMemberBalances)
      .finally(() => setBalancesLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members, settlements])

  // ── Group actions ─────────────────────────────────────────
  const isCreator = group?.created_by === user?.id
  const canAddExpense = members.length >= 2

  async function handleAddMember(publicId: string) {
    if (members.find(m => m.profile?.public_id === publicId && m.user_id === user?.id)) {
      throw new Error("That's you! You're already in this group.")
    }
    await addMember(publicId)
    toast({ type: 'success', title: 'Member added!' })
  }

  async function handleRemoveMember(memberId: string, memberName: string) {
    // Phase 8 Edge Case Fix (E3.8): Block removal if user has unsettled balances
    const groupMember = members.find(m => m.id === memberId)
    if (groupMember) {
      const balanceInfo = memberBalances.find(b => b.memberId === groupMember.user_id)
      if (balanceInfo && Math.abs(balanceInfo.netOwed) >= 0.01) {
        toast({ 
          type: 'error', 
          title: 'Cannot remove member', 
          message: `${memberName} has an unsettled balance of ₹${Math.abs(balanceInfo.netOwed).toFixed(2)}. Settle debts first.` 
        })
        return
      }
    }

    try {
      await removeMember(memberId)
      toast({ type: 'info', title: `${memberName} removed from group.` })
    } catch (err: any) {
      toast({ type: 'error', title: 'Failed to remove member', message: err.message })
    }
  }

  async function handleDeleteGroup() {
    if (!group) return
    if (!confirm(`Delete "${group.name}"? This will permanently delete all expenses and settlements.`)) return
    try {
      const { error } = await supabase.from('groups').delete().eq('id', group.id)
      if (error) throw error
      toast({ type: 'success', title: 'Group deleted.' })
      navigate('/groups')
    } catch (err: any) {
      toast({ type: 'error', title: 'Failed to delete group', message: err.message })
    }
  }

  async function handleSettle(paidTo: string, amount: number) {
    await createSettlement(paidTo, amount)
    toast({ type: 'success', title: 'Settlement recorded!', message: `Payment of ₹${amount.toFixed(2)} recorded.` })
    // Task 6.4: refresh dashboard balance cards immediately
    refetchDashboard()
  }

  // ── Loading state ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in space-y-6">
          <div className="flex items-center gap-4">
            <div className="skeleton w-9 h-9 rounded-xl" />
            <div className="space-y-2">
              <div className="skeleton h-7 w-40 rounded" />
              <div className="skeleton h-4 w-24 rounded" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard>
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="skeleton w-9 h-9 rounded-full" />
                    <div className="space-y-1.5 flex-1">
                      <div className="skeleton h-3.5 w-28 rounded" />
                      <div className="skeleton h-3 w-20 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
            <div className="lg:col-span-2 space-y-3">
              {[1, 2].map(i => (
                <GlassCard key={i}>
                  <div className="flex items-center gap-3">
                    <div className="skeleton w-10 h-10 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-40 rounded" />
                      <div className="skeleton h-3 w-24 rounded" />
                    </div>
                    <div className="skeleton h-5 w-16 rounded" />
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </main>
      </div>
    )
  }

  // ── Not found ──────────────────────────────────────────────
  if (!group && !isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <GlassCard className="text-center py-16">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Group not found</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">This group doesn't exist or you don't have access.</p>
            <button onClick={() => navigate('/groups')} className="btn-secondary mx-auto">
              Back to Groups
            </button>
          </GlassCard>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in space-y-6">

        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/groups')}
              className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
              aria-label="Back to groups"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            </button>

            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold text-brand-700 bg-brand-100 dark:text-brand-300 dark:bg-brand-500/20 border border-brand-200 dark:border-brand-500/30 flex-shrink-0"
            >
              {group!.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{group!.name}</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {members.length} member{members.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Phase 8: Share Invite Link */}
            {isCreator && group?.invite_token && (
              <button
                onClick={async () => {
                  const url = `${window.location.origin}/join/${group.invite_token}`
                  try {
                    await navigator.clipboard.writeText(url)
                    toast({ type: 'success', title: 'Invite link copied!', message: 'Share it with anyone to add them.' })
                  } catch {
                    // Fallback for older browsers
                    prompt('Copy this invite link:', url)
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 dark:text-brand-400 dark:bg-brand-500/10 dark:hover:bg-brand-500/20 dark:border-brand-500/30 transition-all duration-200"
                id="share-invite-btn"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Invite Link</span>
              </button>
            )}

            {/* Show Settle Up whenever 2+ members exist; modal handles the no-debts state */}
            {canAddExpense && (
              <button
                onClick={() => setShowSettleModal(true)}
                id="settle-up-btn"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:border-emerald-500/30 transition-all duration-200"
              >
                <Handshake className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Settle Up</span>
              </button>
            )}

            {isCreator && (
              <button
                onClick={handleDeleteGroup}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 dark:text-red-400 dark:bg-red-500/10 dark:hover:bg-red-500/20 dark:border-red-500/30 transition-all duration-200"
                id="delete-group-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Delete Group</span>
              </button>
            )}
          </div>
        </div>

        {/* Warning: less than 2 members */}
        {!canAddExpense && (
          <div
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Add at least one more member to start splitting expenses.</span>
          </div>
        )}

        {/* ── Main grid ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left column: Members + Balances */}
          <div className="lg:col-span-1 space-y-4">
            <MemberList
              members={members}
              currentUserId={user?.id ?? ''}
              creatorId={group!.created_by}
              isLoading={isLoading}
              onAddMember={handleAddMember}
              onRemoveMember={handleRemoveMember}
            />

            {/* ── Phase 6: Balance summary card ─────────────── */}
            <GroupBalanceSummary
              balances={memberBalances}
              isLoading={balancesLoading}
            />

            {/* ── Phase 8: Spending Analytics ─────────────────── */}
            <SpendingAnalytics expenses={expenses} />
          </div>

          {/* Right column: Expenses + Settlement History */}
          <div className="lg:col-span-2 space-y-6">
            <ExpenseList
              groupId={id ?? ''}
              members={members}
              canAddExpense={canAddExpense}
              quickAddPrefill={quickAddPrefill}
              onQuickAddConsumed={handleQuickAddConsumed}
            />

            {/* ── Phase 6: Settlement history ────────────────── */}
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white mb-4">
                Settlements{' '}
                <span className="text-slate-500 font-normal text-sm">({settlements.length})</span>
              </h2>
              <SettlementList
                settlements={settlements}
                isLoading={settlementsLoading}
                hasMore={hasMore}
                onLoadMore={loadMore}
              />
            </div>
          </div>
        </div>
      </main>

      {/* ── Phase 6: Settle Up Modal ────────────────────────── */}
      {showSettleModal && (
        <SettleUpModal
          groupId={id ?? ''}
          members={members}
          memberBalances={memberBalances}
          onSettle={handleSettle}
          onClose={() => setShowSettleModal(false)}
        />
      )}

      {/* ── Phase 8: Quick Add AI FAB ──────────────────────── */}
      {canAddExpense && (
        <QuickAddExpense onParsed={handleQuickAddParsed} />
      )}
    </div>
  )
}
