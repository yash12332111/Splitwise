import { useState, useEffect, useCallback, useMemo } from 'react'
import { supabase } from '@/phase1/lib/supabase'
import { useAuth } from '@/phase1/context/AuthContext'
import { roundMoney } from '@/phase1/lib/utils'
import type { UserBalance, Profile } from '@/phase1/lib/types'

// ─── Activity Item Type ──────────────────────────────────

export type ActivityItemKind = 'expense' | 'settlement'

export interface ActivityItem {
  id: string
  kind: ActivityItemKind
  created_at: string
  // Expense fields
  title?: string
  amount: number
  split_type?: string
  paid_by_name?: string
  paid_by_id?: string
  // Settlement fields
  paid_to_name?: string
  paid_to_id?: string
  group_name?: string
}

// ─── Hook ────────────────────────────────────────────────

export function useDashboard() {
  const { user } = useAuth()
  const [balance, setBalance] = useState<UserBalance>({ totalOwed: 0, totalOwedToYou: 0, netBalance: 0 })
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchBalances = useCallback(async () => {
    if (!user) return

    try {
      // Fetch all expense splits where current user is involved
      const { data: splits } = await supabase
        .from('expense_splits')
        .select('amount, expense_id, user_id, expenses!inner(paid_by)')
        .eq('user_id', user.id)

      // What you owe others: splits where you are the user but NOT the payer
      let totalOwed = 0
      // What others owe you: need to fetch splits where YOU are the payer
      let totalOwedToYou = 0

      if (splits) {
        for (const split of splits) {
          const expense = split.expenses as unknown as { paid_by: string }
          if (expense.paid_by !== user.id) {
            totalOwed += Number(split.amount)
          }
        }
      }

      // Fetch splits where user is the payer (others owe you)
      const { data: payerSplits } = await supabase
        .from('expense_splits')
        .select('amount, user_id, expense_id, expenses!inner(paid_by)')
        .neq('user_id', user.id)

      if (payerSplits) {
        for (const split of payerSplits) {
          const expense = split.expenses as unknown as { paid_by: string }
          if (expense.paid_by === user.id) {
            totalOwedToYou += Number(split.amount)
          }
        }
      }

      // Subtract settlements: money you've paid back
      const { data: settledByMe } = await supabase
        .from('settlements')
        .select('amount')
        .eq('paid_by', user.id)

      if (settledByMe) {
        for (const s of settledByMe) {
          totalOwed -= Number(s.amount)
        }
      }

      // Subtract settlements: money others have paid you
      const { data: settledToMe } = await supabase
        .from('settlements')
        .select('amount')
        .eq('paid_to', user.id)

      if (settledToMe) {
        for (const s of settledToMe) {
          totalOwedToYou -= Number(s.amount)
        }
      }

      totalOwed = roundMoney(Math.max(0, totalOwed))
      totalOwedToYou = roundMoney(Math.max(0, totalOwedToYou))

      setBalance({
        totalOwed,
        totalOwedToYou,
        netBalance: roundMoney(totalOwedToYou - totalOwed),
      })
    } catch {
      // Tables may not exist yet — silently set zero balances
      setBalance({ totalOwed: 0, totalOwedToYou: 0, netBalance: 0 })
    }
  }, [user])

  const fetchActivities = useCallback(async () => {
    if (!user) return

    const items: ActivityItem[] = []

    try {
      // Fetch recent expenses (across all user's groups)
      const { data: expenses } = await supabase
        .from('expenses')
        .select(`
          id, title, amount, split_type, created_at, paid_by,
          paid_by_profile:profiles!expenses_paid_by_fkey(full_name),
          group:groups!expenses_group_id_fkey(name)
        `)
        .order('created_at', { ascending: false })
        .limit(20)

      if (expenses) {
        for (const e of expenses) {
          const paidByProfile = e.paid_by_profile as unknown as { full_name: string } | null
          const group = e.group as unknown as { name: string } | null
          items.push({
            id: e.id,
            kind: 'expense',
            created_at: e.created_at,
            title: e.title,
            amount: Number(e.amount),
            split_type: e.split_type,
            paid_by_name: paidByProfile?.full_name ?? 'Someone',
            paid_by_id: e.paid_by,
            group_name: group?.name,
          })
        }
      }

      // Fetch recent settlements
      const { data: settlements } = await supabase
        .from('settlements')
        .select(`
          id, amount, created_at, paid_by, paid_to,
          paid_by_profile:profiles!settlements_paid_by_fkey(full_name),
          paid_to_profile:profiles!settlements_paid_to_fkey(full_name),
          group:groups!settlements_group_id_fkey(name)
        `)
        .order('created_at', { ascending: false })
        .limit(20)

      if (settlements) {
        for (const s of settlements) {
          const paidByProfile = s.paid_by_profile as unknown as { full_name: string } | null
          const paidToProfile = s.paid_to_profile as unknown as { full_name: string } | null
          const group = s.group as unknown as { name: string } | null
          items.push({
            id: s.id,
            kind: 'settlement',
            created_at: s.created_at,
            amount: Number(s.amount),
            paid_by_name: paidByProfile?.full_name ?? 'Someone',
            paid_by_id: s.paid_by,
            paid_to_name: paidToProfile?.full_name ?? 'Someone',
            paid_to_id: s.paid_to,
            group_name: group?.name,
          })
        }
      }
    } catch {
      // Tables may not exist yet — activity feed stays empty
    }

    // Sort all combined items by date descending, take latest 20
    items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    setActivities(items.slice(0, 20))
  }, [user])

  // Initial fetch
  useEffect(() => {
    if (!user) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    Promise.all([fetchBalances(), fetchActivities()]).finally(() => setIsLoading(false))
  }, [user, fetchBalances, fetchActivities])

  // Memoize the return to prevent unnecessary re-renders
  const data = useMemo(
    () => ({ balance, activities, isLoading, refetch: () => Promise.all([fetchBalances(), fetchActivities()]) }),
    [balance, activities, isLoading, fetchBalances, fetchActivities]
  )

  return data
}

// ─── Friend Search Hook ──────────────────────────────────

export function useFriendSearch() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<Profile | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'found' | 'not_found' | 'self'>('idle')

  const search = useCallback(async (publicId: string) => {
    if (!user) return
    const trimmed = publicId.trim().toUpperCase()
    if (!trimmed) {
      setStatus('idle')
      setResult(null)
      return
    }

    setStatus('loading')

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('public_id', trimmed)
      .maybeSingle()

    if (error || !data) {
      setStatus('not_found')
      setResult(null)
      return
    }

    // Check if user searched themselves
    if (data.id === user.id) {
      setStatus('self')
      setResult(data as Profile)
      return
    }

    setStatus('found')
    setResult(data as Profile)
  }, [user])

  const reset = useCallback(() => {
    setQuery('')
    setResult(null)
    setStatus('idle')
  }, [])

  return { query, setQuery, result, status, search, reset }
}
