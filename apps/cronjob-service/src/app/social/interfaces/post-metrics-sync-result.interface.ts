import type { PlatformMetricsSync } from './platform-metrics-sync.interface.js';

export interface PostMetricsSyncResult {
  /** alle fälligen Posts, über alle Plattformen */
  readonly due: number;
  readonly youtube: PlatformMetricsSync;
  readonly instagram: PlatformMetricsSync;
  readonly tiktok: PlatformMetricsSync;
}
