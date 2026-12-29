import type { ListPostReportsRequest } from '@toxictoast/contracts-grpc';
import { pagingOf } from '../../common/functions/index.js';
import type { ListPostReportsQueryDto } from '../dtos/index.js';
import { reportFilterOf } from './report-filter-of.function.js';
import { reportMeasureOf } from './report-measure-of.function.js';

export const postReportsRequestOf = (
  query: ListPostReportsQueryDto,
): ListPostReportsRequest => {
  return {
    filter: reportFilterOf(query),
    sort: reportMeasureOf(query),
    ...pagingOf(query),
  };
};
