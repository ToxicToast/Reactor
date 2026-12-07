import type { ClipTargetAnemic } from '../anemics/index.js';
import { ClipTargetStatuses } from '../constants/index.js';

/** veröffentlicht, noch ohne Post und nicht älter als since */
export const isLinkPending = (
  target: ClipTargetAnemic,
  since: Date,
): boolean => {
  return (
    target.status === ClipTargetStatuses.PUBLISHED &&
    target.post_remote_id === null &&
    target.published_at !== null &&
    target.published_at.getTime() >= since.getTime()
  );
};
