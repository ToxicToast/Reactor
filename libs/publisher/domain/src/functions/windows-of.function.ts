import type { Nullable } from '@toxictoast/shared-types';
import { REPORT_WINDOWS } from '../constants/index.js';
import type {
  Post,
  PostCheck,
  PostReportMetrics,
  PostSnapshot,
  PostWindows,
} from '../interfaces/index.js';
import type { PostMetrics, ReportWindowKey } from '../types/index.js';
import { engagementOf } from './engagement-of.function.js';
import { latestSnapshotOf } from './latest-snapshot-of.function.js';
import { measuredUntil } from './measured-until.function.js';
import { metricsAt } from './metrics-at.function.js';
import { retentionOf } from './retention-of.function.js';

const reportMetricsOf = (
  metrics: PostMetrics,
  durationSeconds: Nullable<number>,
): PostReportMetrics => {
  return {
    metrics,
    engagement: engagementOf(metrics),
    retention: retentionOf(metrics, durationSeconds),
  };
};

/** die drei altersnormierten Fenster und der neueste Stand eines Beitrags */
export const windowsOf = (
  post: Pick<Post, 'published_at' | 'duration_seconds'>,
  snapshots: ReadonlyArray<PostSnapshot>,
  check: Nullable<PostCheck>,
): PostWindows => {
  const until = measuredUntil(snapshots, check);
  const latest = latestSnapshotOf(snapshots);

  const windowAt = (key: ReportWindowKey): Nullable<PostReportMetrics> => {
    if (until === null) {
      return null;
    }
    const at = new Date(post.published_at.getTime() + REPORT_WINDOWS[key]);
    const metrics = metricsAt(snapshots, at, until);
    return metrics === null
      ? null
      : reportMetricsOf(metrics, post.duration_seconds);
  };

  return {
    h24: windowAt('h24'),
    d7: windowAt('d7'),
    d30: windowAt('d30'),
    total:
      latest === null
        ? null
        : {
            ...reportMetricsOf(latest.metrics, post.duration_seconds),
            observed_at: latest.observed_at,
          },
  };
};
