import { useCallback } from 'react'
import { supabase } from '@/phase1/lib/supabase'

// ─── Constants ────────────────────────────────────────────

const MAX_SIZE_BYTES = 5 * 1024 * 1024          // 5 MB
const ACCEPTED_MIME   = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
const ACCEPTED_EXT    = ['.jpg', '.jpeg', '.png', '.webp', '.pdf']

export type ReceiptUploadResult = {
  url: string
  path: string
}

// ─── useReceiptUpload hook ────────────────────────────────

export function useReceiptUpload() {

  // ── Validate file (E5.1, E5.4) ──────────────────────────
  function validateFile(file: File): string | null {
    // E5.1 — validate by MIME type, not just extension
    if (!ACCEPTED_MIME.includes(file.type)) {
      return `Invalid file type. Accepted: ${ACCEPTED_EXT.join(', ')}`
    }
    // Size guard
    if (file.size > MAX_SIZE_BYTES) {
      return `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is 5 MB.`
    }
    return null
  }

  // ── Upload receipt (E5.2, E5.7) ──────────────────────────
  const uploadReceipt = useCallback(async (
    file: File,
    expenseId: string
  ): Promise<ReceiptUploadResult> => {
    const validationError = validateFile(file)
    if (validationError) throw new Error(validationError)

    // E5.7 — timestamp in path prevents overwrite conflicts
    const ext  = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
    const path = `${expenseId}/${Date.now()}.${ext}`

    // E5.2 — if upload fails, error propagates; receipt_url is never saved
    const { error } = await supabase.storage
      .from('receipts')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,         // never overwrite (timestamp path is unique)
      })

    if (error) throw new Error(`Upload failed: ${error.message}`)

    // Generate a 1-hour signed URL (E5.4 — non-members can't access raw bucket)
    const { data: signed, error: signError } = await supabase.storage
      .from('receipts')
      .createSignedUrl(path, 3600)

    if (signError || !signed) throw new Error('Could not generate receipt URL.')

    return { url: signed.signedUrl, path }
  }, [])

  // ── Replace receipt (E5.3) ───────────────────────────────
  const replaceReceipt = useCallback(async (
    file: File,
    expenseId: string,
    oldPath: string | null
  ): Promise<ReceiptUploadResult> => {
    // Delete the old file first before uploading the new one
    if (oldPath) {
      await supabase.storage.from('receipts').remove([oldPath])
    }
    return uploadReceipt(file, expenseId)
  }, [uploadReceipt])

  // ── Delete receipt (E5.6) ────────────────────────────────
  const deleteReceipt = useCallback(async (path: string) => {
    const { error } = await supabase.storage.from('receipts').remove([path])
    if (error) console.warn('Receipt cleanup failed:', error.message)
  }, [])

  // ── Get a fresh signed URL (URLs expire after 1h) ────────
  const getSignedUrl = useCallback(async (path: string): Promise<string | null> => {
    const { data, error } = await supabase.storage
      .from('receipts')
      .createSignedUrl(path, 3600)
    if (error || !data) return null
    return data.signedUrl
  }, [])

  return { validateFile, uploadReceipt, replaceReceipt, deleteReceipt, getSignedUrl, ACCEPTED_EXT, MAX_SIZE_BYTES }
}

// ─── Utility: extract storage path from receipt_url ──────
// receipt_url stores the storage path (e.g. "{expenseId}/{timestamp}.jpg")
// The signed URL is generated fresh each time it's needed.
export function extractReceiptPath(receiptUrl: string | null): string | null {
  if (!receiptUrl) return null
  // If it's already a path (not a full URL), return as-is
  if (!receiptUrl.startsWith('http')) return receiptUrl
  return null
}
