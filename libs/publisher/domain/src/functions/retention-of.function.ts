import { TIME_MS, type Nullable } from '@toxictoast/shared-types';
import { REPORT_RATIOS } from '../constants/index.js';
import type { PostMetrics } from '../types/index.js';

/**
 * Die gemessene Zahl schlägt die gerechnete: YouTube liefert
 * avg_view_percentage genauer als die auf Sekunden gerundete Wiedergabedauer.
 * Sonst Wiedergabedauer durch Länge; fehlt eins, fehlt die Zahl.
 */
export const retentionOf = (
  metrics: PostMetrics,
  durationSeconds: Nullable<number>,
): Nullable<number> => {
  if (metrics.avg_view_percentage !== null) {
    return metrics.avg_view_percentage / REPORT_RATIOS.PERCENT;
  }
  if (
    metrics.avg_watch_time_ms === null ||
    durationSeconds === null ||
    durationSeconds <= 0
  ) {
    return null;
  }
  return metrics.avg_watch_time_ms / TIME_MS.SECOND / durationSeconds;
};
