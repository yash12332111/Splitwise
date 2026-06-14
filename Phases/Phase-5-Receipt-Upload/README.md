# Phase 5 — Receipt Upload

**Status:** 🔜 Not Started  
**Goal:** Allow users to attach receipt images to expenses. Images are stored in Supabase Storage and linked to the expense record.

---

## Planned Files

### Database Migrations
| File | Purpose |
|------|---------|
| `supabase/migrations/004_storage.sql` | Supabase Storage bucket policies for `receipts` bucket |

### Source Files

#### Hooks
| File | Purpose |
|------|---------|
| `src/hooks/useReceiptUpload.ts` | Handles image selection, compression, upload to Supabase Storage, and returns public URL |

#### Components
| File | Purpose |
|------|---------|
| `src/components/expenses/ReceiptUpload.tsx` | Drag-and-drop / file picker for receipt images in the ExpenseForm |
| `src/components/expenses/ReceiptViewer.tsx` | Full-screen receipt image modal for viewing attached receipts |

#### Updated Files
| File | Change |
|------|--------|
| `src/components/expenses/ExpenseForm.tsx` | Add `ReceiptUpload` component as optional field |
| `src/components/expenses/ExpenseCard.tsx` | Show receipt thumbnail / "View Receipt" button when `receipt_url` is set |
| `supabase/migrations/003_expenses.sql` | `receipt_url` column already exists in the expenses table |

---

## Implementation Notes

- Supabase Storage bucket: `receipts` (public read, authenticated write)
- File naming: `receipts/{group_id}/{expense_id}/{timestamp}.{ext}`
- Supported formats: JPEG, PNG, WebP (max 5MB)
- Images compressed client-side before upload using `canvas` API
