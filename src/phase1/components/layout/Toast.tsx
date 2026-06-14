import React, { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import { generateId } from '@/phase1/lib/utils'
import type { ToastMessage } from '@/phase1/lib/types'
import { cn } from '@/phase1/lib/utils'

// ─── Context ─────────────────────────────────────────────

interface ToastContextValue {
  toasts: ToastMessage[]
  toast: (msg: Omit<ToastMessage, 'id'>) => void
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const MAX_TOASTS = 3
const AUTO_DISMISS_MS = 4000

// ─── Provider ────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = useCallback((msg: Omit<ToastMessage, 'id'>) => {
    const id = generateId()
    setToasts(prev => {
      const next = [...prev, { ...msg, id }]
      return next.slice(-MAX_TOASTS) // keep latest MAX_TOASTS
    })
    setTimeout(() => dismiss(id), AUTO_DISMISS_MS)
  }, [dismiss])

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>')
  return ctx
}

// ─── UI ──────────────────────────────────────────────────

const typeColors = {
  success: { accent: '#10b981', icon: '#34d399', bg: 'rgba(16, 185, 129, 0.08)' },
  error:   { accent: '#ef4444', icon: '#f87171', bg: 'rgba(239, 68, 68, 0.08)' },
  info:    { accent: '#3b82f6', icon: '#60a5fa', bg: 'rgba(59, 130, 246, 0.08)' },
  warning: { accent: '#f59e0b', icon: '#fbbf24', bg: 'rgba(245, 158, 11, 0.08)' },
}

const icons = {
  success: <CheckCircle className="w-5 h-5 text-emerald-400" />,
  error:   <XCircle className="w-5 h-5 text-red-400" />,
  info:    <Info className="w-5 h-5 text-blue-400" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-400" />,
}

function ToastContainer({ toasts, dismiss }: { toasts: ToastMessage[]; dismiss: (id: string) => void }) {
  if (toasts.length === 0) return null
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 pointer-events-none">
      {toasts.map(t => {
        const colors = typeColors[t.type]
        return (
          <div
            key={t.id}
            className={cn(
              'glass-card pointer-events-auto flex items-start gap-3 p-4 min-w-[300px] max-w-sm',
              'animate-slide-up'
            )}
            style={{
              borderLeft: `3px solid ${colors.accent}`,
              background: colors.bg,
            }}
          >
            <div className="flex-shrink-0 mt-0.5">{icons[t.type]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white/90">{t.title}</p>
              {t.message && <p className="text-xs text-white/50 mt-0.5 leading-relaxed">{t.message}</p>}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="text-white/25 hover:text-white/60 transition-colors flex-shrink-0 mt-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
