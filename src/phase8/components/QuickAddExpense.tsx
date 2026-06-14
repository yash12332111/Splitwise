import { useState, useRef, useEffect, useCallback } from 'react'
import { Sparkles, Send, Loader2, X, Check, AlertCircle } from 'lucide-react'
import { parseExpenseWithGroq } from '@/phase8/lib/groqClient'
import { EXPENSE_CATEGORIES } from '@/phase1/lib/types'
import type { ParsedExpense } from '@/phase8/lib/groqClient'
import { formatCurrency } from '@/phase1/lib/utils'

interface QuickAddExpenseProps {
  onParsed: (parsed: ParsedExpense) => void
}

// Read API key from env (set VITE_GROQ_API_KEY in .env.local)
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY ?? ''

export function QuickAddExpense({ onParsed }: QuickAddExpenseProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput]   = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [result, setResult] = useState<ParsedExpense | null>(null)
  const [error, setError]   = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-focus when opened
  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setIsOpen(false); reset() }
    }
    if (isOpen) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen])

  function reset() {
    setInput('')
    setResult(null)
    setError('')
    setIsParsing(false)
  }

  const handleParse = useCallback(async () => {
    if (!input.trim()) return
    if (!GROQ_API_KEY) {
      setError('Groq API key not configured. Add VITE_GROQ_API_KEY to .env.local')
      return
    }

    setIsParsing(true)
    setError('')
    setResult(null)

    const parsed = await parseExpenseWithGroq(input, GROQ_API_KEY)

    if (!parsed) {
      setError("Couldn't parse that. Try something like: \"Dinner 500\" or \"Cab 200 travel\"")
      setIsParsing(false)
      return
    }

    setResult(parsed)
    setIsParsing(false)
  }, [input])

  function handleConfirm() {
    if (!result) return
    onParsed(result)
    setIsOpen(false)
    reset()
  }

  const categoryInfo = result
    ? EXPENSE_CATEGORIES.find(c => c.value === result.category)
    : null

  // ── Don't render if no API key ───────────────────────────
  if (!GROQ_API_KEY) return null

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            boxShadow: '0 8px 30px rgba(99,102,241,0.4)',
          }}
          aria-label="Quick add expense with AI"
          id="quick-add-fab"
        >
          <Sparkles className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Quick-Add Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-80 animate-scale-in">
          <div
            className="rounded-2xl p-4 space-y-3"
            style={{
              background: 'rgba(15, 10, 40, 0.95)',
              border: '1px solid rgba(255,255,255,0.12)',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-400" />
                <span className="text-sm font-bold text-white/80">AI Quick Add</span>
              </div>
              <button
                onClick={() => { setIsOpen(false); reset() }}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <X className="w-3.5 h-3.5 text-white/40" />
              </button>
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                className="input-glass flex-1 py-2 text-sm"
                placeholder="e.g. Pizza 800 food"
                value={input}
                onChange={e => { setInput(e.target.value); setResult(null); setError('') }}
                onKeyDown={e => { if (e.key === 'Enter') handleParse() }}
                disabled={isParsing}
              />
              <button
                onClick={handleParse}
                disabled={isParsing || !input.trim()}
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                style={{
                  background: input.trim()
                    ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                    : 'rgba(255,255,255,0.05)',
                }}
              >
                {isParsing
                  ? <Loader2 className="w-4 h-4 text-white animate-spin" />
                  : <Send className="w-4 h-4 text-white/80" />
                }
              </button>
            </div>

            {/* Parsing indicator */}
            {isParsing && (
              <p className="text-xs text-brand-400 animate-pulse">✨ Parsing with AI…</p>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 text-xs text-amber-400">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Result preview */}
            {result && (
              <div
                className="rounded-xl p-3 space-y-2"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white/80">{result.title}</span>
                  <span className="text-sm font-bold text-emerald-400">{formatCurrency(result.amount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">
                    {categoryInfo?.emoji} {categoryInfo?.label ?? result.category}
                  </span>
                  <span className="text-[10px] text-white/30">
                    {Math.round(result.confidence * 100)}% confident
                  </span>
                </div>

                <button
                  onClick={handleConfirm}
                  className="btn-primary w-full py-2 text-xs mt-1"
                  style={{
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    boxShadow: '0 4px 15px rgba(16,185,129,0.3)',
                  }}
                  id="quick-add-confirm-btn"
                >
                  <Check className="w-3.5 h-3.5" /> Use This
                </button>
              </div>
            )}

            {/* Help text */}
            {!result && !error && !isParsing && (
              <p className="text-[10px] text-white/25 leading-relaxed">
                Type a natural description like <em>"Dinner at restaurant 1200 food"</em> or{' '}
                <em>"Uber ride 350 travel"</em> and AI will parse it for you.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}
