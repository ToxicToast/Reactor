import type { ReportDerivedMetrics } from '../constants/index.js';
import type { PostMetricKey } from './post-metric-key.type.js';

export type ReportSortMetric =
  | PostMetricKey
  | (typeof ReportDerivedMetrics)[keyof typeof ReportDerivedMetrics];
