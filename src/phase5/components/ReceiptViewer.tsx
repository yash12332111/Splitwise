import { useState, useEffect } from 'react'
import { X, Download, ExternalLink, Loader2, FileX } from 'lucide-react'
import { useReceiptUpload } from '@/phase5/hooks/useReceiptUpload'

interface ReceiptViewerProps {
  receiptPath: string       // Storage path stored in expenses.receipt_url
  expenseTitle: string
  onClose: () => void
}

export function ReceiptViewer({ receiptPath, expenseTitle, onClose }: ReceiptViewerProps) {
  const { getSignedUrl } = useReceiptUpload()
  const [signedUrl, setSignedUrl]   = useState<string | null>(null)
  const [isLoading, setIsLoading]   = useState(true)
  const [pdfFailed, setPdfFailed]   = useState(false)     // E5.5 — PDF embed fallback

  const isPdf = receiptPath.toLowerCase().endsWith('.pdf')

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    getSignedUrl(receiptPath).then(url => {
      if (!cancelled) {
        setSignedUrl(url)
        setIsLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [receiptPath, getSignedUrl])

  // Close on Escape key
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col"
      style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between px-5 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider">Receipt</p>
          <p className="text-sm font-semibold text-white/90 truncate max-w-[260px]">{expenseTitle}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Open in new tab (always works) */}
          {signedUrl && (
            <a
              href={signedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-white/60 hover:text-white/90 hover:bg-white/10 transition-all"
              title="Open in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open
            </a>
          )}

          {/* Download button */}
          {signedUrl && (
            <a
              href={signedUrl}
              download
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-white/60 hover:text-white/90 hover:bg-white/10 transition-all"
              title="Download receipt"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </a>
          )}

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="Close viewer"
          >
            <X className="w-4 h-4 text-white/60" />
          </button>
        </div>
      </div>

      {/* ── Content ────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        {isLoading && (
          <div className="flex flex-col items-center gap-3 text-white/40">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm">Loading receipt…</p>
          </div>
        )}

        {!isLoading && !signedUrl && (
          <div className="flex flex-col items-center gap-3 text-white/40">
            <FileX className="w-12 h-12" />
            <p className="text-sm">Could not load receipt.</p>
          </div>
        )}

        {!isLoading && signedUrl && (
          <>
            {/* ── Image viewer ─────────────────────────────── */}
            {!isPdf && (
              <img
                src={signedUrl}
                alt={`Receipt for ${expenseTitle}`}
                className="max-h-full max-w-full object-contain rounded-xl"
                style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}
              />
            )}

            {/* ── PDF viewer (E5.5) ────────────────────────── */}
            {isPdf && !pdfFailed && (
              <embed
                src={signedUrl}
                type="application/pdf"
                className="w-full h-full rounded-xl"
                style={{ minHeight: '70vh' }}
                onError={() => setPdfFailed(true)}    // E5.5 — fallback if embed fails
              />
            )}

            {/* ── PDF fallback (E5.5) ──────────────────────── */}
            {isPdf && pdfFailed && (
              <div className="flex flex-col items-center gap-4 text-center">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}
                >
                  <Download className="w-7 h-7 text-brand-400" />
                </div>
                <div>
                  <p className="text-white/70 font-medium mb-1">PDF preview not supported in this browser</p>
                  <p className="text-white/40 text-sm mb-4">Download to view the receipt</p>
                </div>
                <a
                  href={signedUrl}
                  download
                  className="btn-primary"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
