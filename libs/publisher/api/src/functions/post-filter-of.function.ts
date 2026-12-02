import type { ReportPostFilter } from '@toxictoast/contracts-grpc';
import type { PostFilter } from '@toxictoast/publisher-domain';
import { parseDate } from '@toxictoast/shared-grpc';
import type { Optional } from '@toxictoast/shared-types';
import { reportPlatformOf } from './report-platform-of.function.js';

export const postFilterOf = (
  filter: Optional<ReportPostFilter>,
): PostFilter => {
  return {
    platform:
      filter?.platform === undefined
        ? null
        : reportPlatformOf(filter.platform, 'filter.platform'),
    account_remote_id: filter?.account_remote_id ?? null,
    published_from:
      parseDate(filter?.published_from, 'filter.published_from') ?? null,
    published_to:
      parseDate(filter?.published_to, 'filter.published_to') ?? null,
  };
};
