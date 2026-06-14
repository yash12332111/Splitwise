import { useState, useEffect, useCallback } from 'react'
import { X, Handshake, Loader2, ChevronDown, AlertTriangle } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { formatCurrency, roundMoney, cn } from '@/phase1/lib/utils'
import type { GroupMember, Profile } from '@/phase1/lib/types'
import type { MemberBalance } from '@/phase6/hooks/useSettlements'

interface SettleUpModalProps {
  groupId: string
  members: (GroupMember & { profile: Profile })[]
  memberBalances: MemberBalance[]
  onSettle: (paidTo: string, amount: number) => Promise<void>
  onClose: () => void
}

export function SettleUpModal({
  members,
  memberBalances,
  onSettle,
  onClose,
}: SettleUpModalProps) {
  // Members the current user owes money to (netOwed > 0)
  const oweMembers = memberBalances.filter(b => b.netOwed > 0)

  const [selectedId, setSelectedId] = useState<string>(oweMembers[0]?.memberId ?? '')
  const [amount, setAmount]         = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError]           = useState<string | null>(null)
  // E6.6: two-step confirmation for over-settlement
  const [awaitingOverConfirm, setAwaitingOverConfirm] = useState(false)

  const selectedBalance = memberBalances.find(b => b.memberId === selectedId)
  const maxOwed         = selectedBalance ? roundMoney(selectedBalance.netOwed) : 0
  const parsedAmount    = parseFloat(amount) || 0

  // E6.6: detect over-settlement
  const isOverSettled = parsedAmount > maxOwed && maxOwed > 0
  const overAmount    = roundMoney(parsedAmount - maxOwed)

  // Update amount when selection changes; also reset over-confirm
  useEffect(() => {
    if (selectedBalance) {
      setAmount(maxOwed.toFixed(2))
      setError(null)
      setAwaitingOverConfirm(false)
    }
  }, [selectedId, maxOwed, selectedBalance])

  const handleSubmit = useCallback(async () => {
    setError(null)
    const amt = parseFloat(amount)
    if (!selectedId) { setError('Please select a person to settle with.'); return }
    if (!amt || amt <= 0) { setError('Enter an amount greater than zero.'); return }

    // E6.6: if over-settling and not yet confirmed, ask for confirmation
    if (isOverSettled && !awaitingOverConfirm) {
      setAwaitingOverConfirm(true)
      return
    }

    setIsSubmitting(true)
    try {
      await onSettle(selectedId, roundMoney(amt))
      onClose()
    } catch (err: any) {
      setError(err.message ?? 'Failed to record settlement.')
    } finally {
      setIsSubmitting(false)
      setAwaitingOverConfirm(false)
    }
  }, [selectedId, amount, isOverSettled, awaitingOverConfirm, onSettle, onClose])

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const selectedMember = members.find(m => m.user_id === selectedId)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-md animate-scale-in">
        <GlassCard className="p-0 overflow-y-auto max-h-[90vh]">
          {/* ── Header ─────────────────────────────────────── */}
          <div
            className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50 border border-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400"
              >
                <Handshake className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-base leading-tight">Settle Up</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Record a payment you made</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close settle up modal"
            >
              <X className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
            </button>
          </div>

          {/* ── All settled state ───────────────────────────── */}
          {oweMembers.length === 0 ? (
            <div className="px-6 py-10 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto bg-emerald-50 border border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/20">
                <span className="text-2xl">🎉</span>
              </div>
              <p className="font-bold text-emerald-600 dark:text-emerald-400 text-base">All settled up!</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">You don't owe anyone in this group right now.</p>
              <button onClick={onClose} className="btn-secondary mx-auto mt-2 px-8 py-2.5 text-sm">
                Close
              </button>
            </div>
          ) : (
          <div className="px-6 py-5 space-y-5">
            {/* Payee selector */}
            <div>
              <label className="label">You are paying</label>
              <div className="relative">
                <select
                  className="input-glass appearance-none pr-10 w-full"
                  value={selectedId}
                  onChange={e => setSelectedId(e.target.value)}
                  id="settle-payee-select"
                >
                  {oweMembers.map(b => {
                    const m = members.find(mb => mb.user_id === b.memberId)
                    return (
                      <option key={b.memberId} value={b.memberId}>
                        {m?.profile?.full_name ?? 'Unknown'} — You owe {formatCurrency(b.netOwed)}
                      </option>
                    )
                  })}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Summary card */}
            {selectedBalance && (
              <div className="rounded-xl px-4 py-3 flex items-center justify-between bg-emerald-50 border border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/20">
                <div>
                  <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70">You owe</p>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400 text-lg leading-tight">{formatCurrency(maxOwed)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70">To</p>
                  <p className="font-semibold text-emerald-700 dark:text-emerald-300 text-sm">{selectedMember?.profile?.full_name ?? '—'}</p>
                </div>
              </div>
            )}

            {/* Amount input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Amount (₹)</label>
                {/* E6.1: Max button */}
                {maxOwed > 0 && (
                  <button
                    type="button"
                    onClick={() => setAmount(maxOwed.toFixed(2))}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors"
                    aria-label={`Set max amount: ${formatCurrency(maxOwed)}`}
                  >
                    Max: {formatCurrency(maxOwed)}
                  </button>
                )}
              </div>
              <input
                id="settle-amount-input"
                type="number"
                className="input-glass"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={e => { setAmount(e.target.value); setError(null) }}
                aria-label="Settlement amount"
              />
            </div>

            {/* E6.6: Over-settlement — two-step confirmation */}
            {isOverSettled && !awaitingOverConfirm && (
              <div className="flex items-start gap-2 rounded-xl px-4 py-3 text-sm bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  This exceeds what you owe.{' '}
                  <strong>{selectedMember?.profile?.full_name}</strong> will then owe{' '}
                  <strong>you {formatCurrency(overAmount)}</strong>. Click Confirm to proceed.
                </span>
              </div>
            )}

            {/* E6.6: Explicit confirmation step */}
            {awaitingOverConfirm && (
              <div className="rounded-xl px-4 py-3 space-y-2 bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/20">
                <p className="text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  Are you sure?
                </p>
                <p className="text-xs text-red-600/80 dark:text-red-400/80">
                  {selectedMember?.profile?.full_name} will owe <strong>you {formatCurrency(overAmount)}</strong> after this settlement.
                </p>
              </div>
            )}

            {/* General error */}
            {error && <p className="input-error" role="alert">{error}</p>}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={awaitingOverConfirm ? () => setAwaitingOverConfirm(false) : onClose}
                className="btn-secondary flex-1 py-2.5"
                disabled={isSubmitting}
              >
                {awaitingOverConfirm ? 'Go back' : 'Cancel'}
              </button>
              <button
                type="button"
                id="settle-confirm-btn"
                onClick={handleSubmit}
                disabled={isSubmitting || !selectedId || parsedAmount <= 0}
                className={cn(
                  "flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 text-white shadow-sm",
                  awaitingOverConfirm
                    ? "bg-red-600 hover:bg-red-700 disabled:bg-red-400 dark:bg-red-600 dark:hover:bg-red-500"
                    : "bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                )}
              >
                {isSubmitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Recording…</>
                  : awaitingOverConfirm
                  ? <><AlertTriangle className="w-4 h-4" /> Yes, proceed</>
                  : <><Handshake className="w-4 h-4" /> Confirm</>
                }
              </button>
            </div>
          </div>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
