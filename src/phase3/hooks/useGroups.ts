import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/phase1/lib/supabase'
import { useAuth } from '@/phase1/context/AuthContext'
import type { Group, GroupMember, Profile } from '@/phase1/lib/types'

// ─── useGroups — list all groups the user belongs to ─────

export function useGroups() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchGroups = useCallback(async () => {
    if (!user) return
    setIsLoading(true)
    try {
      // Get all groups the user is a member of
      const { data: memberships, error } = await supabase
        .from('group_members')
        .select('group_id, groups!inner(id, name, created_by, created_at)')
        .eq('user_id', user.id)

      if (error) throw error

      const groupIds = (memberships ?? []).map((m: any) => m.group_id)

      // Fetch member counts for each group
      let countMap: Record<string, number> = {}
      if (groupIds.length > 0) {
        const { data: allMembers } = await supabase
          .from('group_members')
          .select('group_id')
          .in('group_id', groupIds)

        for (const m of allMembers ?? []) {
          countMap[m.group_id] = (countMap[m.group_id] ?? 0) + 1
        }
      }

      const result: Group[] = (memberships ?? []).map((m: any) => ({
        ...m.groups,
        member_count: countMap[m.group_id] ?? 0,
        net_balance: 0,
      }))

      // Sort newest first
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      setGroups(result)
    } catch {
      setGroups([])
    } finally {
      setIsLoading(false)
    }
  }, [user])

  const createGroup = useCallback(async (
    name: string,
    memberPublicIds: string[] = []
  ): Promise<Group> => {
    if (!user) throw new Error('Not authenticated')

    // 1. Create group
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .insert({ name: name.trim(), created_by: user.id })
      .select()
      .single()

    if (groupError) throw new Error(groupError.message)

    // 2. Add creator as first member
    const { error: creatorError } = await supabase
      .from('group_members')
      .insert({ group_id: group.id, user_id: user.id })

    if (creatorError) throw new Error(creatorError.message)

    // 3. Add additional invited members by public_id
    for (const publicId of memberPublicIds) {
      const trimmed = publicId.trim().toUpperCase()
      if (!trimmed) continue

      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('public_id', trimmed)
        .maybeSingle()

      if (profile && profile.id !== user.id) {
        await supabase.from('group_members').insert({
          group_id: group.id,
          user_id: profile.id,
        })
      }
    }

    await fetchGroups()
    return group
  }, [user, fetchGroups])

  const deleteGroup = useCallback(async (groupId: string) => {
    const { error } = await supabase.from('groups').delete().eq('id', groupId)
    if (error) throw new Error(error.message)
    await fetchGroups()
  }, [fetchGroups])

  useEffect(() => {
    fetchGroups()
  }, [fetchGroups])

  return { groups, isLoading, fetchGroups, createGroup, deleteGroup }
}

// ─── useGroupDetail — single group with members ───────────

export function useGroupDetail(groupId: string) {
  const { user } = useAuth()
  const [group, setGroup] = useState<Group | null>(null)
  const [members, setMembers] = useState<(GroupMember & { profile: Profile })[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchGroup = useCallback(async () => {
    if (!user || !groupId) return
    setIsLoading(true)
    try {
      const [{ data: groupData }, { data: membersData }] = await Promise.all([
        supabase.from('groups').select('*').eq('id', groupId).single(),
        supabase
          .from('group_members')
          .select('*, profile:profiles!group_members_user_id_fkey(*)')
          .eq('group_id', groupId)
          .order('joined_at', { ascending: true }),
      ])

      setGroup(groupData ?? null)
      setMembers((membersData ?? []) as any)
    } catch {
      setGroup(null)
      setMembers([])
    } finally {
      setIsLoading(false)
    }
  }, [user, groupId])

  const addMember = useCallback(async (publicId: string) => {
    const trimmed = publicId.trim().toUpperCase()

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('public_id', trimmed)
      .maybeSingle()

    if (error || !profile) throw new Error('No user found with that ID.')

    // Check if already a member
    const { data: existing } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', groupId)
      .eq('user_id', profile.id)
      .maybeSingle()

    if (existing) throw new Error('User is already in this group.')

    const { error: insertError } = await supabase
      .from('group_members')
      .insert({ group_id: groupId, user_id: profile.id })

    if (insertError) throw new Error(insertError.message)
    await fetchGroup()
  }, [groupId, fetchGroup])

  const removeMember = useCallback(async (memberId: string) => {
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('id', memberId)

    if (error) throw new Error(error.message)
    await fetchGroup()
  }, [fetchGroup])

  useEffect(() => {
    fetchGroup()
  }, [fetchGroup])

  return { group, members, isLoading, fetchGroup, addMember, removeMember }
}
