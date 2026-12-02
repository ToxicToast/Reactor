import type { ReportMeasure } from '@toxictoast/contracts-grpc';
import {
  isPostWindowKey,
  isReportSortMetric,
  POST_WINDOW_KEYS,
  type PostReportSort,
} from '@toxictoast/publisher-domain';
import { invalidArgument } from '@toxictoast/shared-grpc';
import type { Nullable, Optional } from '@toxictoast/shared-types';

/** null ohne Angabe; der Aufrufer entscheidet, ob das erlaubt ist */
export const reportSortOf = (
  measure: Optional<ReportMeasure>,
  field: string,
): Nullable<PostReportSort> => {
  if (measure === undefined) {
    return null;
  }
  if (!isPostWindowKey(measure.window)) {
    throw invalidArgument(
      `${field}.window must be one of ${POST_WINDOW_KEYS.join(', ')}`,
    );
  }
  if (!isReportSortMetric(measure.metric)) {
    throw invalidArgument(`${field}.metric is not a known metric`);
  }
  return { window: measure.window, metric: measure.metric };
};
