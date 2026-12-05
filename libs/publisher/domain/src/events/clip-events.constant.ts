import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const ClipEvents = defineDomainEvents('publisher.clip', 1, {
  CREATED: 'created',
  UPLOAD_CONFIRMED: 'upload_confirmed',
  RELEASED: 'released',
  RESCHEDULED: 'rescheduled',
  UPDATED: 'updated',
  CANCELLED: 'cancelled',
  TARGET_CLAIMED: 'target_claimed',
  TARGET_PUBLISHED: 'target_published',
  TARGET_FAILED: 'target_failed',
  TARGET_RETRIED: 'target_retried',
  FILE_PURGED: 'file_purged',
});
