import type { Nullable } from '@toxictoast/shared-types';
import { ReportDerivedMetrics } from '../constants/index.js';
import type { PostReportSort, PostWindows } from '../interfaces/index.js';

/** der Wert, nach dem sortiert wird; null, wenn das Fenster oder die Kennzahl fehlt */
export const reportValueOf = (
  windows: PostWindows,
  sort: PostReportSort,
): Nullable<number> => {
  const window = windows[sort.window];
  if (window === null) {
    return null;
  }
  switch (sort.metric) {
    case ReportDerivedMetrics.ENGAGEMENT:
      return window.engagement;
    case ReportDerivedMetrics.RETENTION:
      return window.retention;
    default:
      return window.metrics[sort.metric];
  }
};
