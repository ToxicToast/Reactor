import type { ReportPostFilter } from '@toxictoast/contracts-grpc';
import type { ReportFilterQuery } from '../dtos/index.js';

export const reportFilterOf = (query: ReportFilterQuery): ReportPostFilter => {
  return {
    platform: query.platform,
    account_remote_id: query.account,
    published_from: query.from,
    published_to: query.to,
  };
};
