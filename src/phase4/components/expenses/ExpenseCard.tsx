import { useState, useMemo } from 'react'
import { ChevronDown, ChevronUp, Pencil, Trash2, Loader2, Paperclip } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { formatCurrency, formatRelativeTime, cn } from '@/phase1/lib/utils'
import { useAuth } from '@/phase1/context/AuthContext'
import type { ExpenseWithDetails } from '@/phase4/hooks/useExpenses'
import { ReceiptViewer } from '@/phase5/components/ReceiptViewer'

interface ExpenseCardProps {
  expense: ExpenseWithDetails
  onEdit: (expense: ExpenseWithDetails) => void
  onDelete: (expenseId: string, receiptPath?: string | null) => Promise<void>
}

const SPLIT_TYPE_LABELS: Record<string, string> = {
  equal:      'Equal',
  percentage: 'Percentage',
  custom:     'Custom',
}

const SPLIT_TYPE_COLORS: Record<string, string> = {
  equal:      'badge-brand',
  percentage: 'badge-success',
  custom:     'badge-danger',
}

export function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
  const { user } = useAuth()
  const [expanded, setExpanded]       = useState(false)
  const [isDeleting, setIsDeleting]   = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)

  const isCreator = expense.created_by === user?.id

  // Find current user's split
  const mySplit = useMemo(
    () => expense.splits?.find(s => s.user_id === user?.id),
    [expense.splits, user?.id]
  )

  const paidByMe = expense.paid_by === user?.id

  async function handleDelete() {
    if (!confirm(`Delete "${expense.title}"? This cannot be undone.`)) return
    setIsDeleting(true)
    try {
      await onDelete(expense.id, expense.receipt_url)   // E5.6 — pass path for storage cleanup
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
    <GlassCard className="transition-all duration-200">
      {/* Main row */}
      <div
        className="flex items-start gap-3 cursor-pointer"
        onClick={() => setExpanded(e => !e)}
      >
        {/* Emoji / icon based on title */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-base"
          style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}
        >
          {getExpenseEmoji(expense.title)}
        </div>

        {/* Title + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-white/90 truncate">{expense.title}</p>
            <span className={cn('text-[10px]', SPLIT_TYPE_COLORS[expense.split_type])}>
              {SPLIT_TYPE_LABELS[expense.split_type]}
            </span>
            {/* Receipt badge */}
            {expense.receipt_url && (
              <button
                onClick={(e) => { e.stopPropagation(); setShowReceipt(true) }}
                className="flex items-center gap-1 text-[10px] font-semibold text-brand-300 hover:text-brand-200 transition-colors"
                title="View receipt"
              >
                <Paperclip className="w-2.5 h-2.5" />
                Receipt
              </button>
            )}
          </div>
          <p className="text-xs text-white/40 mt-0.5">
            {paidByMe ? 'You paid' : `${expense.paid_by_profile?.full_name ?? 'Someone'} paid`}
            {' · '}
            {formatRelativeTime(expense.created_at)}
          </p>
        </div>

        {/* Amount + your share */}
        <div className="text-right flex-shrink-0">
          <p className="font-bold text-white/90">{formatCurrency(expense.amount)}</p>
          {mySplit && (
            <p className={cn(
              'text-xs mt-0.5',
              paidByMe ? 'text-emerald-400' : 'text-red-400'
            )}>
              {paidByMe ? 'you lent' : 'your share'}: {formatCurrency(mySplit.amount)}
            </p>
          )}
        </div>

        {/* Expand toggle */}
        <div className="flex-shrink-0 ml-1">
          {expanded
            ? <ChevronUp className="w-4 h-4 text-white/30" />
            : <ChevronDown className="w-4 h-4 text-white/30" />
          }
        </div>
      </div>

      {/* Expanded: split breakdown + actions */}
      {expanded && (
        <div
          className="mt-4 pt-4 space-y-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
        >
          {/* Split breakdown */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35 mb-2">
              Split Breakdown
            </p>
            {(expense.splits ?? []).map(split => (
              <div key={split.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                  >
                    {split.profile?.full_name?.charAt(0)?.toUpperCase() ?? '?'}
                  </div>
                  <span className="text-sm text-white/70">
                    {split.user_id === user?.id ? 'You' : split.profile?.full_name ?? 'Unknown'}
                  </span>
                </div>
                <span className="text-sm font-semibold text-white/80">
                  {formatCurrency(split.amount)}
                </span>
              </div>
            ))}
          </div>

          {/* Creator actions */}
          {isCreator && (
            <div className="flex gap-2 pt-1">
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(expense) }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white/90 hover:bg-white/10 transition-all"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete() }}
                disabled={isDeleting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
              >
                {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                Delete
              </button>
            </div>
          )}
        </div>
      )}
    </GlassCard>

    {/* Receipt Viewer lightbox */}
    {showReceipt && expense.receipt_url && (
      <ReceiptViewer
        receiptPath={expense.receipt_url}
        expenseTitle={expense.title}
        onClose={() => setShowReceipt(false)}
      />
    )}
  </>
  )
}

// Simple emoji picker based on keywords
function getExpenseEmoji(title: string): string {
  const t = title.toLowerCase()
  if (/food|lunch|dinner|breakfast|meal|eat|restaurant|pizza|burger/.test(t)) return '🍽️'
  if (/cab|uber|ola|taxi|ride|auto|transport|travel/.test(t)) return '🚗'
  if (/hotel|stay|rent|flat|room|house/.test(t)) return '🏠'
  if (/movie|film|cinema|show|ticket/.test(t)) return '🎬'
  if (/drink|beer|coffee|tea|bar/.test(t)) return '☕'
  if (/grocery|market|shop|buy/.test(t)) return '🛒'
  if (/trip|goa|trek|flight|flight|tour/.test(t)) return '✈️'
  if (/electricity|bill|internet|wifi|phone/.test(t)) return '💡'
  return '💸'
}
