export const ClipStatuses = {
  /** angelegt, aber nicht freigegeben; wird nie veröffentlicht */
  DRAFT: 'draft',
  /** freigegeben, noch kein Ziel angefangen */
  QUEUED: 'queued',
  PROCESSING: 'processing',
  PUBLISHED: 'published',
  PARTIALLY_PUBLISHED: 'partially_published',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
} as const;
