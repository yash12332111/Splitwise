import { useState, useCallback, useRef } from 'react'
import { Search, UserCheck, UserX, AlertCircle, Loader2, X, Sparkles } from 'lucide-react'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { useFriendSearch } from '@/phase2/hooks/useDashboard'
import { isValidPublicId } from '@/phase1/lib/utils'
import type { Profile } from '@/phase1/lib/types'

export function FriendSearch() {
  const { query, setQuery, result, status, search, reset } = useFriendSearch()
  const [inputError, setInputError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  const handleChange = useCallback((value: string) => {
    setQuery(value)
    setInputError('')

    // Clear previous debounce
    if (debounceRef.current) clearTimeout(debounceRef.current)

    const trimmed = value.trim().toUpperCase()
    if (!trimmed) {
      reset()
      return
    }

    // Auto-search when valid format is typed
    if (isValidPublicId(trimmed)) {
      debounceRef.current = setTimeout(() => search(trimmed), 300)
    }
  }, [setQuery, search, reset])

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim().toUpperCase()

    if (!trimmed) return
    if (!isValidPublicId(trimmed)) {
      setInputError('Enter a valid ID in format SG-XXXXXX')
      return
    }

    search(trimmed)
  }, [query, search])

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/35">
          Find Friends
        </h2>
        <Sparkles className="w-3.5 h-3.5 text-white/15" />
      </div>

      {/* Search Input */}
      <form onSubmit={handleSubmit} className="relative group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none transition-colors group-focus-within:text-brand-400/60" />
        <input
          type="text"
          value={query}
          onChange={e => handleChange(e.target.value)}
          placeholder="Search by SG-XXXXXX"
          className="input-glass pl-10 pr-10 font-mono tracking-wider"
          id="friend-search-input"
          aria-label="Search friend by public ID"
        />
        {query && (
          <button
            type="button"
            onClick={reset}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {inputError && <p className="input-error">{inputError}</p>}

      {/* Results */}
      <div className="mt-3">
        {status === 'loading' && (
          <div className="flex items-center gap-2.5 py-3 text-white/35 text-sm animate-fade-in">
            <Loader2 className="w-4 h-4 animate-spin text-brand-400" />
            <span className="font-medium">Searching…</span>
          </div>
        )}

        {status === 'not_found' && (
          <div className="flex items-center gap-3 py-3 animate-fade-in">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(239,68,68,0.12), rgba(244,114,182,0.08))',
                border: '1px solid rgba(239,68,68,0.15)',
              }}
            >
              <UserX className="w-4 h-4 text-red-400" />
            </div>
            <p className="text-sm text-white/50 font-medium">No user found with that ID.</p>
          </div>
        )}

        {status === 'self' && (
          <div className="flex items-center gap-3 py-3 animate-fade-in">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(251,191,36,0.12), rgba(245,158,11,0.08))',
                border: '1px solid rgba(251,191,36,0.15)',
              }}
            >
              <AlertCircle className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-sm text-white/50 font-medium">That's you! 😄</p>
          </div>
        )}

        {status === 'found' && result && (
          <FriendResultCard profile={result} />
        )}
      </div>
    </GlassCard>
  )
}

// ─── Found Friend Card ───────────────────────────────────

function FriendResultCard({ profile }: { profile: Profile }) {
  return (
    <div
      className="flex items-center gap-3 p-3.5 rounded-xl animate-scale-in"
      style={{
        background: 'linear-gradient(135deg, rgba(16,185,129,0.06), rgba(45,212,191,0.03))',
        border: '1px solid rgba(16,185,129,0.12)',
      }}
    >
      {/* Avatar */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white"
        style={{
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          boxShadow: '0 0 12px rgba(99, 102, 241, 0.2)',
        }}
      >
        {profile.full_name.charAt(0).toUpperCase()}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-white/90 truncate">{profile.full_name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-white/35">@{profile.username}</span>
          <span className="badge-brand text-[10px]">{profile.public_id}</span>
        </div>
      </div>

      {/* Status */}
      <div className="flex-shrink-0">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(45,212,191,0.1))',
            border: '1px solid rgba(16,185,129,0.2)',
          }}
        >
          <UserCheck className="w-4 h-4 text-emerald-400" />
        </div>
      </div>
    </div>
  )
}
