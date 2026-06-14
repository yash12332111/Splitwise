import { useState, useRef, useCallback } from 'react'
import { Upload, X, FileImage, FileBadge, Loader2, RefreshCw } from 'lucide-react'
import { cn } from '@/phase1/lib/utils'
import { useReceiptUpload } from '@/phase5/hooks/useReceiptUpload'

interface ReceiptUploadProps {
  expenseId?: string          // undefined when creating (upload after expense is created)
  currentReceiptPath?: string | null
  onUploadComplete: (path: string, signedUrl: string) => void
  onRemove: () => void
  disabled?: boolean
}

export function ReceiptUpload({
  expenseId,
  currentReceiptPath,
  onUploadComplete,
  onRemove,
  disabled = false,
}: ReceiptUploadProps) {
  const { validateFile, uploadReceipt, replaceReceipt, ACCEPTED_EXT } = useReceiptUpload()

  const [isDragging, setIsDragging]     = useState(false)
  const [isUploading, setIsUploading]   = useState(false)
  const [error, setError]               = useState<string | null>(null)
  const [preview, setPreview]           = useState<{ url: string; type: string; name: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (file: File) => {
    setError(null)

    // Client-side validation (E5.1 MIME check, size check)
    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    // Show local preview immediately
    if (file.type.startsWith('image/')) {
      const objectUrl = URL.createObjectURL(file)
      setPreview({ url: objectUrl, type: 'image', name: file.name })
    } else {
      setPreview({ url: '', type: 'pdf', name: file.name })
    }

    setIsUploading(true)
    try {
      const targetId = expenseId ?? `temp-${Date.now()}`
      let result

      if (currentReceiptPath) {
        // E5.3 — Replace: delete old before uploading new
        result = await replaceReceipt(file, targetId, currentReceiptPath)
      } else {
        result = await uploadReceipt(file, targetId)
      }

      onUploadComplete(result.path, result.url)
    } catch (err: any) {
      // E5.2 — Upload failed; clear preview, show error, allow retry
      setError(err.message ?? 'Upload failed. Please try again.')
      setPreview(null)
    } finally {
      setIsUploading(false)
    }
  }, [expenseId, currentReceiptPath, validateFile, uploadReceipt, replaceReceipt, onUploadComplete])

  // ── Drag & Drop handlers ──────────────────────────────────
  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    if (!disabled) setIsDragging(true)
  }
  function handleDragLeave() { setIsDragging(false) }
  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  // ── File input change (E5.8 — tap-to-pick fallback) ──────
  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    // Reset input so same file can be re-selected after error
    e.target.value = ''
  }

  function handleRemove() {
    setPreview(null)
    setError(null)
    onRemove()
  }

  // ── Render: receipt already uploaded or previewing ────────
  if (preview || currentReceiptPath) {
    return (
      <div className="space-y-2">
        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)' }}
        >
          {preview?.type === 'image' ? (
            <FileImage className="w-4 h-4 text-brand-400 flex-shrink-0" />
          ) : (
            <FileBadge className="w-4 h-4 text-brand-400 flex-shrink-0" />
          )}

          <span className="text-xs text-white/70 flex-1 truncate">
            {preview?.name ?? 'Receipt attached'}
          </span>

          {isUploading ? (
            <Loader2 className="w-4 h-4 text-white/40 animate-spin flex-shrink-0" />
          ) : (
            <div className="flex items-center gap-1">
              {/* Retry / replace */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                title="Replace receipt"
                disabled={disabled}
              >
                <RefreshCw className="w-3 h-3 text-white/40" />
              </button>
              {/* Remove */}
              <button
                type="button"
                onClick={handleRemove}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-500/15 transition-colors"
                title="Remove receipt"
                disabled={disabled}
              >
                <X className="w-3 h-3 text-red-400/60 hover:text-red-400" />
              </button>
            </div>
          )}
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        {/* Hidden input for replace */}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_EXT.join(',')}
          className="hidden"
          onChange={handleInputChange}
        />
      </div>
    )
  }

  // ── Render: upload zone ────────────────────────────────────
  return (
    <div className="space-y-1.5">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={cn(
          'flex flex-col items-center justify-center gap-2 py-5 rounded-xl cursor-pointer transition-all duration-200',
          isDragging
            ? 'scale-[1.01]'
            : 'hover:border-brand-500/50 hover:bg-white/[0.06]',
          disabled && 'opacity-40 cursor-not-allowed'
        )}
        style={{
          border: `2px dashed ${isDragging ? 'rgba(99,102,241,0.7)' : 'rgba(255,255,255,0.15)'}`,
          background: isDragging ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.03)',
        }}
        role="button"
        tabIndex={0}
        aria-label="Upload receipt — drag and drop or click to select"
        onKeyDown={e => e.key === 'Enter' && fileInputRef.current?.click()}
      >
        {isUploading ? (
          <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
        ) : (
          <Upload className="w-5 h-5 text-white/30" />
        )}
        <div className="text-center">
          <p className="text-xs font-medium text-white/50">
            {isUploading ? 'Uploading…' : 'Drag & drop or tap to upload'}
          </p>
          {/* E5.8 — explicit tap hint for mobile */}
          <p className="text-[10px] text-white/25 mt-0.5">
            PNG, JPG, WebP, PDF · max 5 MB
          </p>
        </div>
      </div>

      {/* E5.8 — always-present hidden file input as tap fallback */}
      <input
        ref={fileInputRef}
        id="receipt-file-input"
        type="file"
        accept={ACCEPTED_EXT.join(',')}
        className="hidden"
        onChange={handleInputChange}
        disabled={disabled}
      />

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
