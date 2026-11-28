import type { SyncYouTubePostMetricsResponse } from '@toxictoast/contracts-grpc';

/** wenn für eine Plattform nichts fällig ist, wird sie gar nicht erst gefragt */
export const EMPTY_METRICS_SYNC: SyncYouTubePostMetricsResponse = {
  observed: 0,
  failed: 0,
};
