import type { ClipAnemic } from '../anemics/index.js';
import {
  CLIP_LIMITS,
  ClipStatuses,
  ClipUploadStatuses,
} from '../constants/index.js';

/**
 * Abgebrochen: sofort. Nie bestätigt: nach einem Tag. Komplett veröffentlicht:
 * eine Woche nach dem letzten Ziel. Alles andere kann noch weiterlaufen und
 * behält seine Datei.
 */
export const isPurgeDue = (clip: ClipAnemic, now: Date): boolean => {
  if (clip.upload_status === ClipUploadStatuses.PURGED) {
    return false;
  }
  if (clip.status === ClipStatuses.CANCELLED) {
    return true;
  }
  if (clip.upload_status === ClipUploadStatuses.PENDING) {
    return (
      now.getTime() - clip.created_at.getTime() >=
      CLIP_LIMITS.PURGE_PENDING_AFTER_MS
    );
  }
  if (clip.status !== ClipStatuses.PUBLISHED) {
    return false;
  }
  /** ein Ziel ohne published_at zählt als unendlich spät, die Datei bleibt */
  const lastPublished = Math.max(
    ...clip.targets.map((target) => {
      return target.published_at?.getTime() ?? Number.POSITIVE_INFINITY;
    }),
  );
  return now.getTime() - lastPublished >= CLIP_LIMITS.PURGE_PUBLISHED_AFTER_MS;
};
