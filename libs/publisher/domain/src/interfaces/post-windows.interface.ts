import type { Nullable } from '@toxictoast/shared-types';
import type { PostReportMetrics } from './post-report-metrics.interface.js';
import type { PostTotalMetrics } from './post-total-metrics.interface.js';

/** null heißt: nicht gemessen. Für Beiträge vor Beginn der Erfassung bleiben h24/d7/d30 dauerhaft leer */
export interface PostWindows {
  readonly h24: Nullable<PostReportMetrics>;
  readonly d7: Nullable<PostReportMetrics>;
  readonly d30: Nullable<PostReportMetrics>;
  readonly total: Nullable<PostTotalMetrics>;
}
