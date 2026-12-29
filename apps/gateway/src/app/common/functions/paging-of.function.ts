import type { PagingQuery } from '../dtos/index.js';

/** für Dienste, die limit und offset als Pflichtzahlen erwarten; 0 heißt dort „Standard“ */
export const pagingOf = (
  query: PagingQuery,
): { limit: number; offset: number } => {
  return { limit: query.limit ?? 0, offset: query.offset ?? 0 };
};
