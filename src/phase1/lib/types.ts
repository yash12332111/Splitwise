// ─── Database Types ──────────────────────────────────────

export interface Profile {
  id: string
  full_name: string
  username: string
  public_id: string  // Format: SG-XXXXXX
  avatar_url: string | null
  created_at: string
}

export interface Group {
  id: string
  name: string
  created_by: string
  invite_token?: string  // Phase 8: Invite-by-link
  created_at: string
  // Joined fields
  member_count?: number
  net_balance?: number
}

export interface GroupMember {
  id: string
  group_id: string
  user_id: string
  joined_at: string
  // Joined
  profile?: Profile
}

export type SplitType = 'equal' | 'percentage' | 'custom'

export type ExpenseCategory =
  | 'general'
  | 'food'
  | 'travel'
  | 'utilities'
  | 'entertainment'
  | 'shopping'
  | 'rent'
  | 'health'
  | 'other'

export const EXPENSE_CATEGORIES: { value: ExpenseCategory; label: string; emoji: string }[] = [
  { value: 'general',       label: 'General',       emoji: '📋' },
  { value: 'food',          label: 'Food & Drinks', emoji: '🍕' },
  { value: 'travel',        label: 'Travel',        emoji: '✈️' },
  { value: 'utilities',     label: 'Utilities',     emoji: '💡' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎬' },
  { value: 'shopping',      label: 'Shopping',      emoji: '🛍️' },
  { value: 'rent',          label: 'Rent',          emoji: '🏠' },
  { value: 'health',        label: 'Health',        emoji: '🏥' },
  { value: 'other',         label: 'Other',         emoji: '📦' },
]

export interface Expense {
  id: string
  group_id: string
  title: string
  amount: number
  paid_by: string
  split_type: SplitType
  category: ExpenseCategory  // Phase 8
  receipt_url: string | null
  created_by: string
  created_at: string
  updated_at: string
  // Joined
  paid_by_profile?: Profile
  splits?: ExpenseSplit[]
}

export interface ExpenseSplit {
  id: string
  expense_id: string
  user_id: string
  amount: number
  // Joined
  profile?: Profile
}

export interface Settlement {
  id: string
  group_id: string
  paid_by: string
  paid_to: string
  amount: number
  created_at: string
  // Joined
  paid_by_profile?: Profile
  paid_to_profile?: Profile
}

// ─── UI / App Types ──────────────────────────────────────

export interface UserBalance {
  totalOwed: number       // What you owe others
  totalOwedToYou: number  // What others owe you
  netBalance: number      // totalOwedToYou - totalOwed
}

export type Theme = 'dark' | 'light'

export interface AuthFormState {
  isLoading: boolean
  error: string | null
}

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  message?: string
}
