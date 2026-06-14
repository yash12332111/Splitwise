import { useState, useEffect } from 'react'
import { Plus, Receipt } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { ExpenseCard } from '@/phase4/components/expenses/ExpenseCard'
import { ExpenseForm } from '@/phase4/components/expenses/ExpenseForm'
import { useExpenses } from '@/phase4/hooks/useExpenses'
import { useToast } from '@/phase1/components/layout/Toast'
import { useAuth } from '@/phase1/context/AuthContext'
import type { GroupMember, Profile, SplitType, ExpenseCategory } from '@/phase1/lib/types'
import type { ExpenseWithDetails } from '@/phase4/hooks/useExpenses'

interface ExpenseListProps {
  groupId: string
  members: (GroupMember & { profile: Profile })[]
  canAddExpense: boolean   // false if < 2 members
  quickAddPrefill?: { title: string; amount: number; category: ExpenseCategory } | null
  onQuickAddConsumed?: () => void  // callback to clear the prefill after consuming
}

export function ExpenseList({ groupId, members, canAddExpense, quickAddPrefill, onQuickAddConsumed }: ExpenseListProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const { expenses, isLoading, createExpense, updateExpense, deleteExpense } = useExpenses(groupId)
  const [showForm, setShowForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState<ExpenseWithDetails | null>(null)
  const [aiPrefill, setAiPrefill] = useState<{ title: string; amount: number; category: ExpenseCategory } | null>(null)

  // Phase 8: Auto-open form when quickAddPrefill is set
  useEffect(() => {
    if (quickAddPrefill) {
      setAiPrefill(quickAddPrefill)
      setEditingExpense(null)
      setShowForm(true)
      onQuickAddConsumed?.()
    }
  }, [quickAddPrefill, onQuickAddConsumed])

  async function handleCreate(payload: {
    title: string
    amount: number
    paidBy: string
    splitType: SplitType
    splits: Record<string, number>
  }) {
    await createExpense(payload)
    toast({ type: 'success', title: 'Expense added!', message: `"${payload.title}" recorded.` })
  }

  async function handleUpdate(payload: {
    title: string
    amount: number
    paidBy: string
    splitType: SplitType
    splits: Record<string, number>
  }) {
    if (!editingExpense) return
    await updateExpense(editingExpense.id, payload)
    toast({ type: 'success', title: 'Expense updated!' })
  }

  async function handleDelete(expenseId: string, receiptPath?: string | null) {
    await deleteExpense(expenseId, receiptPath)   // E5.6 — receipt cleaned up inside hook
    toast({ type: 'info', title: 'Expense deleted.' })
  }

  function handleEdit(expense: ExpenseWithDetails) {
    setEditingExpense(expense)
    setShowForm(true)
  }

  function handleCloseForm() {
    setShowForm(false)
    setEditingExpense(null)
    setAiPrefill(null)
  }

  return (
    <>
      {/* Header + Add button */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-white/90">
          Expenses{' '}
          <span className="text-white/30 font-normal text-sm">({expenses.length})</span>
        </h2>
        {canAddExpense && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary py-2 px-4 text-xs"
            id="add-expense-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Expense
          </button>
        )}
      </div>

      {/* Loading skeletons */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <GlassCard key={i}>
              <div className="flex items-center gap-3">
                <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-40 rounded" />
                  <div className="skeleton h-3 w-24 rounded" />
                </div>
                <div className="skeleton h-5 w-16 rounded" />
              </div>
            </GlassCard>
          ))}
        </div>
      ) : expenses.length === 0 ? (
        /* Empty state */
        <GlassCard className="text-center py-14">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}
          >
            <Receipt className="w-7 h-7 text-brand-400" />
          </div>
          <h3 className="font-bold text-white/70 mb-1">No expenses yet</h3>
          <p className="text-sm text-white/35 mb-5">
            {canAddExpense
              ? 'Add your first expense to start tracking.'
              : 'Add at least 2 members to start adding expenses.'}
          </p>
          {canAddExpense && (
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary mx-auto text-sm"
              id="add-first-expense-btn"
            >
              <Plus className="w-4 h-4" />
              Add First Expense
            </button>
          )}
        </GlassCard>
      ) : (
        /* Expense list */
        <div className="space-y-3">
          {expenses.map(expense => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Expense form modal */}
      {showForm && (
        <ExpenseForm
          members={members}
          currentUserId={user?.id ?? ''}
          editingExpense={editingExpense}
          aiPrefill={aiPrefill}
          onClose={handleCloseForm}
          onSubmit={editingExpense ? handleUpdate : handleCreate}
        />
      )}
    </>
  )
}
