import { useState, useMemo } from 'react'
import { X, Plus, Loader2, IndianRupee } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { cn, calculateSplits, roundMoney, formatCurrency } from '@/phase1/lib/utils'
import type { SplitType, Profile, GroupMember, ExpenseCategory } from '@/phase1/lib/types'
import { EXPENSE_CATEGORIES } from '@/phase1/lib/types'
import type { ExpenseWithDetails } from '@/phase4/hooks/useExpenses'
import { ReceiptUpload } from '@/phase5/components/ReceiptUpload'

interface ExpenseFormProps {
  members: (GroupMember & { profile: Profile })[]
  currentUserId: string
  editingExpense?: ExpenseWithDetails | null
  aiPrefill?: { title: string; amount: number; category: ExpenseCategory } | null
  onClose: () => void
  onSubmit: (payload: {
    title: string
    amount: number
    paidBy: string
    splitType: SplitType
    category: ExpenseCategory
    splits: Record<string, number>
    receiptPath?: string | null
  }) => Promise<void>
}

type SplitTab = SplitType

export function ExpenseForm({
  members,
  currentUserId,
  editingExpense,
  aiPrefill,
  onClose,
  onSubmit,
}: ExpenseFormProps) {
  const isEditing = !!editingExpense

  // ── Form state ────────────────────────────────────────────
  const [title, setTitle]           = useState(editingExpense?.title ?? aiPrefill?.title ?? '')
  const [amountStr, setAmountStr]   = useState(editingExpense ? String(editingExpense.amount) : aiPrefill ? String(aiPrefill.amount) : '')
  const [paidBy, setPaidBy]         = useState(editingExpense?.paid_by ?? currentUserId)
  const [splitTab, setSplitTab]     = useState<SplitTab>(editingExpense?.split_type ?? 'equal')
  const [category, setCategory]     = useState<ExpenseCategory>(editingExpense?.category ?? aiPrefill?.category ?? 'general')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError]           = useState('')

  // Receipt state (Phase 5)
  const [receiptPath, setReceiptPath] = useState<string | null>(
    editingExpense?.receipt_url ?? null
  )

  // Per-member percentage inputs (for percentage mode)
  const [percentages, setPercentages] = useState<Record<string, string>>(() => {
    if (editingExpense?.split_type === 'percentage' && editingExpense.splits) {
      const total = editingExpense.amount
      return Object.fromEntries(
        editingExpense.splits.map(s => [s.user_id, String(roundMoney((s.amount / total) * 100))])
      )
    }
    // Default: spread evenly
    const even = roundMoney(100 / members.length)
    return Object.fromEntries(members.map(m => [m.user_id, String(even)]))
  })

  // Per-member custom amount inputs (for custom mode)
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>(() => {
    if (editingExpense?.split_type === 'custom' && editingExpense.splits) {
      return Object.fromEntries(editingExpense.splits.map(s => [s.user_id, String(s.amount)]))
    }
    return Object.fromEntries(members.map(m => [m.user_id, '']))
  })

  const amount = parseFloat(amountStr) || 0
  const memberIds = members.map(m => m.user_id)

  // ── Computed splits ───────────────────────────────────────
  const computedSplits = useMemo((): Record<string, number> => {
    if (!amount || amount <= 0) return {}
    try {
      if (splitTab === 'equal') {
        return calculateSplits(amount, memberIds, 'equal')
      }
      if (splitTab === 'percentage') {
        const vals = Object.fromEntries(
          Object.entries(percentages).map(([id, v]) => [id, parseFloat(v) || 0])
        )
        return calculateSplits(amount, memberIds, 'percentage', vals)
      }
      if (splitTab === 'custom') {
        const vals = Object.fromEntries(
          Object.entries(customAmounts).map(([id, v]) => [id, parseFloat(v) || 0])
        )
        return calculateSplits(amount, memberIds, 'custom', vals)
      }
    } catch { /* ignore */ }
    return {}
  }, [amount, memberIds, splitTab, percentages, customAmounts])

  // ── Validation ────────────────────────────────────────────
  const percentTotal = useMemo(
    () => Object.values(percentages).reduce((s, v) => s + (parseFloat(v) || 0), 0),
    [percentages]
  )
  const customTotal = useMemo(
    () => Object.values(customAmounts).reduce((s, v) => s + (parseFloat(v) || 0), 0),
    [customAmounts]
  )

  const isValid = useMemo(() => {
    if (!title.trim() || amount <= 0) return false
    if (splitTab === 'percentage') return Math.abs(percentTotal - 100) < 0.01
    if (splitTab === 'custom') return Math.abs(customTotal - amount) < 0.01
    return true
  }, [title, amount, splitTab, percentTotal, customTotal])

  // ── Submit ────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid) return

    setIsSubmitting(true)
    setError('')
    try {
      await onSubmit({ title, amount, paidBy, splitType: splitTab, category, splits: computedSplits, receiptPath })
      onClose()
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Helper: reset custom/percentage splits evenly ─────────
  function resetSplitsEvenly() {
    const even = roundMoney(100 / members.length)
    setPercentages(Object.fromEntries(members.map(m => [m.user_id, String(even)])))
    const evenAmt = amount > 0 ? roundMoney(amount / members.length) : 0
    setCustomAmounts(Object.fromEntries(members.map(m => [m.user_id, evenAmt > 0 ? String(evenAmt) : ''])))
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <GlassCard className="w-full max-w-lg animate-scale-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-brand-500"
            >
              <IndianRupee className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-lg font-bold text-white/90">
              {isEditing ? 'Edit Expense' : 'Add Expense'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4 text-white/50" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="label">What was it for?</label>
            <input
              id="expense-title-input"
              type="text"
              className="input-glass"
              placeholder="e.g. Dinner, Cab ride, Hotel"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={80}
              autoFocus
            />
          </div>

          {/* Amount + Paid By — side by side */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Total Amount (₹)</label>
              <input
                id="expense-amount-input"
                type="number"
                className="input-glass"
                placeholder="0.00"
                value={amountStr}
                onChange={e => setAmountStr(e.target.value)}
                min="0.01"
                step="0.01"
              />
            </div>
            <div>
              <label className="label">Paid By</label>
              <select
                id="expense-paid-by-select"
                className="input-glass"
                value={paidBy}
                onChange={e => setPaidBy(e.target.value)}
              >
                {members.map(m => (
                  <option key={m.user_id} value={m.user_id} className="bg-[#1e1b4b]">
                    {m.user_id === currentUserId ? 'You' : m.profile?.full_name ?? 'Unknown'}
                  </option>
                ))}
              </select>
            </div>

          {/* Category (Phase 8) */}
          <div>
            <label className="label">Category</label>
            <select
              id="expense-category-select"
              className="input-glass"
              value={category}
              onChange={e => setCategory(e.target.value as ExpenseCategory)}
            >
              {EXPENSE_CATEGORIES.map(c => (
                <option key={c.value} value={c.value} className="bg-[#1e1b4b]">
                  {c.emoji} {c.label}
                </option>
              ))}
            </select>
          </div>
          </div>

          {/* Split type tabs */}
          <div>
            <label className="label">Split Type</label>
            <div
              className="flex rounded-xl p-1 gap-1 bg-white/5 border border-white/10"
            >
              {(['equal', 'percentage', 'custom'] as SplitTab[]).map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => { setSplitTab(tab); resetSplitsEvenly() }}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-200',
                    splitTab === tab
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-white/40 hover:text-white/70'
                  )}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Split breakdown */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35">
              Split Breakdown
            </p>

            {/* Equal split */}
            {splitTab === 'equal' && (
              <div className="space-y-2">
                {members.map(m => (
                  <div key={m.user_id} className="flex items-center justify-between">
                    <span className="text-sm text-white/70">
                      {m.user_id === currentUserId ? 'You' : m.profile?.full_name}
                    </span>
                    <span className="text-sm font-semibold text-white/85">
                      {amount > 0 ? formatCurrency(computedSplits[m.user_id] ?? 0) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Percentage split */}
            {splitTab === 'percentage' && (
              <div className="space-y-2">
                {members.map(m => (
                  <div key={m.user_id} className="flex items-center gap-3">
                    <span className="text-sm text-white/70 w-24 truncate flex-shrink-0">
                      {m.user_id === currentUserId ? 'You' : m.profile?.full_name}
                    </span>
                    <div className="flex items-center gap-1 flex-1">
                      <input
                        type="number"
                        className="input-glass py-1.5 text-right"
                        value={percentages[m.user_id] ?? ''}
                        onChange={e => setPercentages(p => ({ ...p, [m.user_id]: e.target.value }))}
                        min="0"
                        max="100"
                        step="0.01"
                        placeholder="0"
                      />
                      <span className="text-white/40 text-sm flex-shrink-0">%</span>
                    </div>
                    <span className="text-sm font-medium text-white/50 w-20 text-right flex-shrink-0">
                      {amount > 0 ? formatCurrency(computedSplits[m.user_id] ?? 0) : '—'}
                    </span>
                  </div>
                ))}
                {/* Live counter */}
                <div className={cn(
                  'text-xs font-semibold text-right pt-1',
                  Math.abs(percentTotal - 100) < 0.01 ? 'text-emerald-400' : 'text-amber-400'
                )}>
                  Total: {roundMoney(percentTotal)}%
                  {Math.abs(percentTotal - 100) >= 0.01 && (
                    <span className="text-white/40 font-normal">
                      {' '}— {percentTotal > 100 ? 'reduce' : 'add'} {roundMoney(Math.abs(100 - percentTotal))}%
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Custom split */}
            {splitTab === 'custom' && (
              <div className="space-y-2">
                {members.map(m => (
                  <div key={m.user_id} className="flex items-center gap-3">
                    <span className="text-sm text-white/70 w-24 truncate flex-shrink-0">
                      {m.user_id === currentUserId ? 'You' : m.profile?.full_name}
                    </span>
                    <div className="flex items-center gap-1 flex-1">
                      <span className="text-white/40 text-sm flex-shrink-0">₹</span>
                      <input
                        type="number"
                        className="input-glass py-1.5"
                        value={customAmounts[m.user_id] ?? ''}
                        onChange={e => setCustomAmounts(a => ({ ...a, [m.user_id]: e.target.value }))}
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                ))}
                {/* Live sum indicator */}
                <div className={cn(
                  'text-xs font-semibold text-right pt-1',
                  amount > 0 && Math.abs(customTotal - amount) < 0.01 ? 'text-emerald-400' : 'text-amber-400'
                )}>
                  Assigned: {formatCurrency(customTotal)} / {amount > 0 ? formatCurrency(amount) : '?'}
                  {amount > 0 && Math.abs(customTotal - amount) >= 0.01 && (
                    <span className="text-white/40 font-normal">
                      {' '}— {customTotal > amount ? 'excess' : 'remaining'}: {formatCurrency(Math.abs(amount - customTotal))}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Receipt Upload (Phase 5) */}
          <div>
            <label className="label">Receipt (optional)</label>
            <ReceiptUpload
              expenseId={editingExpense?.id}
              currentReceiptPath={receiptPath}
              onUploadComplete={(path) => setReceiptPath(path)}
              onRemove={() => setReceiptPath(null)}
              disabled={isSubmitting}
            />
          </div>

          {/* Error */}
          {error && <p className="input-error text-center">{error}</p>}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isValid}
              className="btn-primary flex-1"
              id="expense-submit-btn"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> {isEditing ? 'Saving…' : 'Adding…'}</>
              ) : (
                <><Plus className="w-4 h-4" /> {isEditing ? 'Save Changes' : 'Add Expense'}</>
              )}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
