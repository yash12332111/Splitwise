import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/phase1/lib/supabase'
import { useAuth } from '@/phase1/context/AuthContext'
import { roundMoney } from '@/phase1/lib/utils'
import type { Expense, ExpenseSplit, SplitType, ExpenseCategory, Profile } from '@/phase1/lib/types'
import { useReceiptUpload } from '@/phase5/hooks/useReceiptUpload'

// ─── Extended Expense type with joined data ───────────────

export interface ExpenseWithDetails extends Expense {
  paid_by_profile: Profile | undefined
  splits: (ExpenseSplit & { profile: Profile | undefined })[]
}

// ─── useExpenses hook ─────────────────────────────────────

export function useExpenses(groupId: string) {
  const { user } = useAuth()
  const [expenses, setExpenses] = useState<ExpenseWithDetails[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchExpenses = useCallback(async () => {
    if (!user || !groupId) return
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          *,
          paid_by_profile:profiles!expenses_paid_by_fkey(
            id, full_name, username, public_id, avatar_url, created_at
          ),
          splits:expense_splits(
            *,
            profile:profiles!expense_splits_user_id_fkey(
              id, full_name, username, public_id, avatar_url, created_at
            )
          )
        `)
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setExpenses((data ?? []) as unknown as ExpenseWithDetails[])
    } catch {
      setExpenses([])
    } finally {
      setIsLoading(false)
    }
  }, [user, groupId])

  // ── Create expense ──────────────────────────────────────
  const createExpense = useCallback(async (payload: {
    title: string
    amount: number
    paidBy: string
    splitType: SplitType
    category?: ExpenseCategory
    splits: Record<string, number>   // { userId: amount }
    receiptPath?: string | null
  }) => {
    if (!user) throw new Error('Not authenticated')

    const { title, amount, paidBy, splitType, category, splits, receiptPath } = payload

    // 1. Insert expense
    const { data: expense, error: expError } = await supabase
      .from('expenses')
      .insert({
        group_id:    groupId,
        title:       title.trim(),
        amount:      roundMoney(amount),
        paid_by:     paidBy,
        split_type:  splitType,
        category:    category ?? 'general',
        receipt_url: receiptPath ?? null,
        created_by:  user.id,
      })
      .select()
      .single()

    if (expError) throw new Error(expError.message)

    // 2. Insert all splits
    const splitRows = Object.entries(splits).map(([userId, splitAmount]) => ({
      expense_id: expense.id,
      user_id:    userId,
      amount:     roundMoney(splitAmount),
    }))

    const { error: splitsError } = await supabase
      .from('expense_splits')
      .insert(splitRows)

    if (splitsError) {
      // Roll back the expense if splits fail
      await supabase.from('expenses').delete().eq('id', expense.id)
      throw new Error(splitsError.message)
    }

    await fetchExpenses()
    return expense
  }, [user, groupId, fetchExpenses])

  // ── Update expense ──────────────────────────────────────
  const updateExpense = useCallback(async (
    expenseId: string,
    payload: {
      title: string
      amount: number
      paidBy: string
      splitType: SplitType
      category?: ExpenseCategory
      splits: Record<string, number>
      receiptPath?: string | null
    }
  ) => {
    const { title, amount, paidBy, splitType, category, splits, receiptPath } = payload

    // 1. Update expense row
    const updateData: Record<string, unknown> = {
      title:      title.trim(),
      amount:     roundMoney(amount),
      paid_by:    paidBy,
      split_type: splitType,
      category:   category ?? 'general',
      updated_at: new Date().toISOString(),
    }
    // Only update receipt_url if a new value was explicitly provided
    if (receiptPath !== undefined) updateData.receipt_url = receiptPath

    const { error: expError } = await supabase
      .from('expenses')
      .update(updateData)
      .eq('id', expenseId)

    if (expError) throw new Error(expError.message)

    // 2. Delete old splits
    await supabase.from('expense_splits').delete().eq('expense_id', expenseId)

    // 3. Insert new splits
    const splitRows = Object.entries(splits).map(([userId, splitAmount]) => ({
      expense_id: expenseId,
      user_id:    userId,
      amount:     roundMoney(splitAmount),
    }))

    const { error: splitsError } = await supabase
      .from('expense_splits')
      .insert(splitRows)

    if (splitsError) throw new Error(splitsError.message)

    await fetchExpenses()
  }, [fetchExpenses])

  // ── Delete expense (E5.6: cleanup receipt file from Storage) ──
  const { deleteReceipt } = useReceiptUpload()

  const deleteExpense = useCallback(async (expenseId: string, receiptPath?: string | null) => {
    // E5.6 — Delete storage file before removing the expense row
    if (receiptPath) {
      await deleteReceipt(receiptPath)
    }

    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId)

    if (error) throw new Error(error.message)
    await fetchExpenses()
  }, [fetchExpenses, deleteReceipt])

  useEffect(() => {
    fetchExpenses()
  }, [fetchExpenses])

  return { expenses, isLoading, fetchExpenses, createExpense, updateExpense, deleteExpense }
}
