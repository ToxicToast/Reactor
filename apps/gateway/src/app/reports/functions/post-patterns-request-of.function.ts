import type { GetPostPatternsRequest } from '@toxictoast/contracts-grpc';
import type { PostPatternsQueryDto } from '../dtos/index.js';
import { reportFilterOf } from './report-filter-of.function.js';
import { reportMeasureOf } from './report-measure-of.function.js';

export const postPatternsRequestOf = (
  query: PostPatternsQueryDto,
): GetPostPatternsRequest => {
  return {
    filter: reportFilterOf(query),
    measure: reportMeasureOf(query),
  };
};
