import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/phase1/lib/supabase'
import { useAuth } from '@/phase1/context/AuthContext'
import { roundMoney } from '@/phase1/lib/utils'
import type { Settlement, Profile, GroupMember } from '@/phase1/lib/types'

// ─── Extended Settlement type ─────────────────────────────

export interface SettlementWithProfiles extends Settlement {
  paid_by_profile: Profile | undefined
  paid_to_profile: Profile | undefined
}

// ─── Per-member balance (what the current user owes/is owed) ──

export interface MemberBalance {
  memberId: string
  memberName: string
  /** Positive: I owe them. Negative: they owe me. Zero: settled. */
  netOwed: number
}

// ─── useSettlements hook ──────────────────────────────────

export function useSettlements(groupId: string) {
  const { user } = useAuth()
  const [settlements, setSettlements] = useState<SettlementWithProfiles[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const PAGE_SIZE = 20

  const fetchSettlements = useCallback(async (pageIndex = 0) => {
    if (!user || !groupId) return
    if (pageIndex === 0) setIsLoading(true)

    try {
      const from = pageIndex * PAGE_SIZE
      const to   = from + PAGE_SIZE - 1

      const { data, error } = await supabase
        .from('settlements')
        .select(`
          *,
          paid_by_profile:profiles!settlements_paid_by_fkey(
            id, full_name, username, public_id, avatar_url, created_at
          ),
          paid_to_profile:profiles!settlements_paid_to_fkey(
            id, full_name, username, public_id, avatar_url, created_at
          )
        `)
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error

      const rows = (data ?? []) as unknown as SettlementWithProfiles[]

      if (pageIndex === 0) {
        setSettlements(rows)
      } else {
        setSettlements(prev => [...prev, ...rows])
      }

      setHasMore(rows.length === PAGE_SIZE)
      setPage(pageIndex)
    } catch {
      if (pageIndex === 0) setSettlements([])
    } finally {
      setIsLoading(false)
    }
  }, [user, groupId])

  // ── Load more pages (E6.7 pagination) ────────────────────
  const loadMore = useCallback(() => {
    fetchSettlements(page + 1)
  }, [fetchSettlements, page])

  // ── Create settlement ─────────────────────────────────────
  const createSettlement = useCallback(async (paidTo: string, amount: number) => {
    if (!user) throw new Error('Not authenticated')
    if (amount <= 0) throw new Error('Amount must be greater than zero.')
    if (paidTo === user.id) throw new Error('You cannot settle with yourself.')

    const { error } = await supabase
      .from('settlements')
      .insert({
        group_id: groupId,
        paid_by:  user.id,
        paid_to:  paidTo,
        amount:   roundMoney(amount),
      })

    if (error) throw new Error(error.message)
    await fetchSettlements(0)
  }, [user, groupId, fetchSettlements])

  // ── Task 8.3: Smart Settle — debt minimization algorithm ──
  //
  // Instead of showing raw pairwise debts, we compute the global
  // net balance for every member across all expenses and settlements,
  // then use a greedy algorithm to minimize the number of transactions
  // needed to settle all debts.
  //
  // Algorithm:
  //   1. Build a net-balance map for EVERY member (not just vs current user)
  //   2. Separate into debtors (negative balance) and creditors (positive)
  //   3. Greedily match largest debtor ↔ largest creditor
  //   4. Reduce both by min(|debt|, credit) — repeat until all zeroed
  //   5. Return only the simplified debts that involve the current user

  const calculateMemberBalances = useCallback(async (
    members: (GroupMember & { profile: Profile })[]
  ): Promise<MemberBalance[]> => {
    if (!user || !groupId) return []

    try {
      // 1. Fetch all expenses with splits
      const { data: expenses } = await supabase
        .from('expenses')
        .select('id, paid_by, expense_splits(user_id, amount)')
        .eq('group_id', groupId)

      // 2. Fetch all settlements
      const { data: settlementsData } = await supabase
        .from('settlements')
        .select('paid_by, paid_to, amount')
        .eq('group_id', groupId)

      // 3. Build global net balance map (positive = net creditor, negative = net debtor)
      const netMap: Record<string, number> = {}
      for (const m of members) netMap[m.user_id] = 0

      // Process expenses: payer gains credit, each splitter gains debt
      for (const expense of (expenses ?? [])) {
        const splits = expense.expense_splits as { user_id: string; amount: number }[]
        for (const split of splits) {
          const amt = roundMoney(Number(split.amount))
          // Payer is owed this split amount
          if (expense.paid_by in netMap) netMap[expense.paid_by] = roundMoney(netMap[expense.paid_by] + amt)
          // Splitter owes this amount
          if (split.user_id in netMap) netMap[split.user_id] = roundMoney(netMap[split.user_id] - amt)
        }
      }

      // Process settlements: paid_by reduces their debt, paid_to reduces their credit
      for (const s of (settlementsData ?? [])) {
        const amt = roundMoney(Number(s.amount))
        if (s.paid_by in netMap) netMap[s.paid_by] = roundMoney(netMap[s.paid_by] + amt)
        if (s.paid_to in netMap) netMap[s.paid_to] = roundMoney(netMap[s.paid_to] - amt)
      }

      // 4. Greedy debt minimization
      //    Separate into creditors (positive balance) and debtors (negative balance)
      type Entry = { id: string; amount: number }
      const creditors: Entry[] = []
      const debtors: Entry[] = []

      for (const [id, bal] of Object.entries(netMap)) {
        const rounded = roundMoney(bal)
        if (rounded > 0.005) creditors.push({ id, amount: rounded })
        else if (rounded < -0.005) debtors.push({ id, amount: Math.abs(rounded) })
      }

      // Sort descending by amount for greedy matching
      creditors.sort((a, b) => b.amount - a.amount)
      debtors.sort((a, b) => b.amount - a.amount)

      // Simplified transactions: debtor → creditor
      const simplifiedDebts: { from: string; to: string; amount: number }[] = []
      let ci = 0, di = 0
      const MAX_ITER = members.length * members.length + 10 // Safety valve
      let iter = 0

      while (ci < creditors.length && di < debtors.length && iter++ < MAX_ITER) {
        const transfer = roundMoney(Math.min(debtors[di].amount, creditors[ci].amount))
        if (transfer <= 0) break

        simplifiedDebts.push({
          from: debtors[di].id,
          to: creditors[ci].id,
          amount: transfer,
        })

        debtors[di].amount = roundMoney(debtors[di].amount - transfer)
        creditors[ci].amount = roundMoney(creditors[ci].amount - transfer)

        if (debtors[di].amount < 0.005) di++
        if (creditors[ci].amount < 0.005) ci++
      }

      // 5. Filter to debts involving the current user and format as MemberBalance[]
      const result: MemberBalance[] = []
      const memberMap = new Map(members.map(m => [m.user_id, m.profile?.full_name ?? 'Unknown']))

      for (const debt of simplifiedDebts) {
        if (debt.from === user.id) {
          // I owe someone
          result.push({
            memberId: debt.to,
            memberName: memberMap.get(debt.to) ?? 'Unknown',
            netOwed: roundMoney(debt.amount),  // positive = I owe them
          })
        } else if (debt.to === user.id) {
          // Someone owes me
          result.push({
            memberId: debt.from,
            memberName: memberMap.get(debt.from) ?? 'Unknown',
            netOwed: roundMoney(-debt.amount),  // negative = they owe me
          })
        }
      }

      // Merge duplicates (same memberId can appear multiple times from greedy matching)
      const merged: Record<string, MemberBalance> = {}
      for (const r of result) {
        if (r.memberId in merged) {
          merged[r.memberId].netOwed = roundMoney(merged[r.memberId].netOwed + r.netOwed)
        } else {
          merged[r.memberId] = { ...r }
        }
      }

      return Object.values(merged).filter(b => Math.abs(b.netOwed) > 0.005)
    } catch (err) {
      console.error('[useSettlements] calculateMemberBalances error:', err)
      return []
    }
  }, [user, groupId])

  useEffect(() => {
    fetchSettlements(0)
  }, [fetchSettlements])

  return {
    settlements,
    isLoading,
    hasMore,
    loadMore,
    fetchSettlements,
    createSettlement,
    calculateMemberBalances,
  }
}
