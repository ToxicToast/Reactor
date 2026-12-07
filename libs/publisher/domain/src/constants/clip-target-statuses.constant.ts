export const ClipTargetStatuses = {
  PENDING: 'pending',
  /** abgeholt; gilt bis lease_expires_at */
  PUBLISHING: 'publishing',
  PUBLISHED: 'published',
  FAILED: 'failed',
} as const;
