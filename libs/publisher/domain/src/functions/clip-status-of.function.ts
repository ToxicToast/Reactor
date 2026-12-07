import { ClipStatuses, ClipTargetStatuses } from '../constants/index.js';
import type { ClipTargetAnemic } from '../anemics/index.js';
import type { ClipStatus } from '../types/index.js';

/** nach der Freigabe: der Clip-Status ergibt sich nur aus seinen Zielen, nie aus einer zweiten Quelle */
export const clipStatusOf = (
  targets: ReadonlyArray<ClipTargetAnemic>,
): ClipStatus => {
  const untouched = targets.every((target) => {
    return (
      target.status === ClipTargetStatuses.PENDING && target.attempts === 0
    );
  });
  if (untouched) {
    return ClipStatuses.QUEUED;
  }
  const settled = targets.every((target) => {
    return (
      target.status === ClipTargetStatuses.PUBLISHED ||
      target.status === ClipTargetStatuses.FAILED
    );
  });
  if (!settled) {
    return ClipStatuses.PROCESSING;
  }
  const published = targets.filter((target) => {
    return target.status === ClipTargetStatuses.PUBLISHED;
  }).length;
  if (published === targets.length) {
    return ClipStatuses.PUBLISHED;
  }
  return published > 0 ? ClipStatuses.PARTIALLY_PUBLISHED : ClipStatuses.FAILED;
};
