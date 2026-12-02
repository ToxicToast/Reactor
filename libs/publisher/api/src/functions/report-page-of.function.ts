import { invalidArgument } from '@toxictoast/shared-grpc';
import { REPORT_PAGE } from '../constants/index.js';

export const reportPageOf = (
  limit: number,
  offset: number,
): { readonly limit: number; readonly offset: number } => {
  if (limit < 0 || limit > REPORT_PAGE.MAX_LIMIT) {
    throw invalidArgument(
      `limit must be between 0 and ${REPORT_PAGE.MAX_LIMIT}`,
    );
  }
  if (offset < 0) {
    throw invalidArgument('offset must not be negative');
  }
  return { limit: limit === 0 ? REPORT_PAGE.DEFAULT_LIMIT : limit, offset };
};
