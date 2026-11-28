import type { SyncYouTubePostMetricsResponse } from '@toxictoast/contracts-grpc';

export interface PostMetricsSyncResult {
  /** alle fälligen Posts, über alle Plattformen */
  readonly due: number;
  readonly youtube: SyncYouTubePostMetricsResponse;
}
