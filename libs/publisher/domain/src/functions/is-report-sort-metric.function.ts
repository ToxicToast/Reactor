import { POST_METRIC_KEYS, ReportDerivedMetrics } from '../constants/index.js';
import type { ReportSortMetric } from '../types/index.js';

export const isReportSortMetric = (
  value: string,
): value is ReportSortMetric => {
  return (
    (POST_METRIC_KEYS as ReadonlyArray<string>).includes(value) ||
    (Object.values(ReportDerivedMetrics) as ReadonlyArray<string>).includes(
      value,
    )
  );
};
