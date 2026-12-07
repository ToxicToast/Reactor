import {
  ClipStatuses,
  ClipTargetStatuses,
  ClipUploadStatuses,
} from '../constants/index.js';
import type { ClipAnemic, ClipTargetAnemic } from '../anemics/index.js';

/** fällig: freigegeben, hochgeladen, Zeitpunkt erreicht; und entweder wartend oder mit abgelaufener Lease */
export const isTargetDue = (
  clip: ClipAnemic,
  target: ClipTargetAnemic,
  now: Date,
): boolean => {
  if (
    clip.deleted_at !== null ||
    clip.status === ClipStatuses.DRAFT ||
    clip.status === ClipStatuses.CANCELLED ||
    clip.upload_status !== ClipUploadStatuses.READY ||
    clip.publish_at.getTime() > now.getTime()
  ) {
    return false;
  }
  if (target.status === ClipTargetStatuses.PENDING) {
    return (
      target.next_attempt_at === null ||
      target.next_attempt_at.getTime() <= now.getTime()
    );
  }
  if (target.status === ClipTargetStatuses.PUBLISHING) {
    return (
      target.lease_expires_at !== null &&
      target.lease_expires_at.getTime() <= now.getTime()
    );
  }
  return false;
};
