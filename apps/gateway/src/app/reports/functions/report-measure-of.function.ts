import type { ReportMeasure } from '@toxictoast/contracts-grpc';
import type { Optional } from '@toxictoast/shared-types';
import type { ReportMeasureQuery } from '../dtos/index.js';

/** ohne window und metric: keine Sortierung; die Schemas sorgen dafür, dass nie nur eins kommt */
export const reportMeasureOf = (
  query: ReportMeasureQuery,
): Optional<ReportMeasure> => {
  if (query.window === undefined || query.metric === undefined) {
    return undefined;
  }
  return { window: query.window, metric: query.metric };
};
