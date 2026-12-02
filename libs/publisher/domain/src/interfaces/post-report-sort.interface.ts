import type { PostWindowKey, ReportSortMetric } from '../types/index.js';

export interface PostReportSort {
  readonly window: PostWindowKey;
  readonly metric: ReportSortMetric;
}
