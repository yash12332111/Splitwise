import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Generate a SG-XXXXXX public ID (client-side fallback) */
export function generatePublicId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return `SG-${code}`
}

/** Format currency with locale-aware formatting */
export function formatCurrency(amount: number, currency = '₹'): string {
  const abs = Math.abs(amount)
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs)
  return `${currency}${formatted}`
}

/** Round monetary value to 2 decimal places */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

/** Format relative time */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

/** Generate a UUID-like unique ID for toasts */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 11)
}

/** Validate SG-XXXXXX public ID format */
export function isValidPublicId(id: string): boolean {
  return /^SG-[A-Z2-9]{6}$/.test(id.toUpperCase())
}

/** Convert username to synthetic email for Supabase auth */
export function usernameToEmail(username: string): string {
  const sanitised = username.toLowerCase().replace(/[^a-z0-9_]/g, '')
  return `${sanitised}@splitglass.app`
}

/** Calculate splits for an expense */
export function calculateSplits(
  amount: number,
  memberIds: string[],
  splitType: 'equal' | 'percentage' | 'custom',
  values?: Record<string, number>
): Record<string, number> {
  switch (splitType) {
    case 'equal': {
      const perPerson = roundMoney(amount / memberIds.length)
      const splits = Object.fromEntries(memberIds.map(id => [id, perPerson]))
      // Assign rounding remainder to first member
      const total = Object.values(splits).reduce((a, b) => a + b, 0)
      const remainder = roundMoney(amount - total)
      if (remainder !== 0) {
        splits[memberIds[0]] = roundMoney(splits[memberIds[0]] + remainder)
      }
      return splits
    }
    case 'percentage': {
      if (!values) return {}
      return Object.fromEntries(
        memberIds.map(id => [id, roundMoney(amount * (values[id] / 100))])
      )
    }
    case 'custom': {
      return values ?? {}
    }
  }
}
