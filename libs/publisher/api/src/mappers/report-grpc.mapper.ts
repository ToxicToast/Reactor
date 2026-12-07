import type {
  ReportAccountEntry,
  ReportAccountProfile,
  ReportAccountSnapshot,
  ReportCheckInfo,
  ReportClipTarget,
  ReportMetrics,
  ReportPatternBucket,
  ReportPostEntry,
  ReportPostInfo,
  ReportPostSnapshot,
  ReportWindow,
  ReportWindows,
} from '@toxictoast/contracts-grpc';
import type {
  ClipTargetReport,
  PostReport,
  ReportAccount,
} from '@toxictoast/publisher-application';
import type {
  Account,
  AccountSnapshot,
  PatternBucket,
  Post,
  PostCheck,
  PostMetrics,
  PostReportMetrics,
  PostSnapshot,
  PostTotalMetrics,
  PostWindows,
} from '@toxictoast/publisher-domain';
import { toIso } from '@toxictoast/shared-grpc';
import type { Nullable, Optional } from '@toxictoast/shared-types';

/** null wird zu „nicht gesetzt“; 0 bleibt 0 */
export class ReportGrpcMapper {
  accountEntry(report: ReportAccount): ReportAccountEntry {
    return {
      account: this.account(report.account),
      latest:
        report.latest === null
          ? undefined
          : this.accountSnapshot(report.latest),
    };
  }

  account(account: Account): ReportAccountProfile {
    return {
      platform: account.platform,
      remote_id: account.remote_id,
      handle: account.handle,
      display_name: account.display_name ?? undefined,
      url: account.url ?? undefined,
    };
  }

  accountSnapshot(snapshot: AccountSnapshot): ReportAccountSnapshot {
    return {
      observed_at: snapshot.observed_at.toISOString(),
      metrics: {
        followers: snapshot.metrics.followers ?? undefined,
        media_count: snapshot.metrics.media_count ?? undefined,
      },
    };
  }

  postEntry(report: PostReport): ReportPostEntry {
    return {
      post: this.post(report.post),
      windows: this.windows(report.windows),
      check: report.check === null ? undefined : this.check(report.check),
    };
  }

  postSnapshot(snapshot: PostSnapshot): ReportPostSnapshot {
    return {
      observed_at: snapshot.observed_at.toISOString(),
      metrics: this.metrics(snapshot.metrics),
    };
  }

  bucket(bucket: PatternBucket): ReportPatternBucket {
    return {
      key: bucket.key,
      posts: bucket.posts,
      measured: bucket.measured,
      average: bucket.average ?? undefined,
      median: bucket.median ?? undefined,
    };
  }

  clipTarget(target: ClipTargetReport): ReportClipTarget {
    return {
      platform: target.platform,
      status: target.status,
      post_remote_id: target.post_remote_id ?? undefined,
      report:
        target.report === null ? undefined : this.postEntry(target.report),
    };
  }

  private post(post: Post): ReportPostInfo {
    return {
      platform: post.platform,
      remote_id: post.remote_id,
      account_remote_id: post.account_remote_id,
      url: post.url,
      title: post.title ?? undefined,
      caption: post.caption ?? undefined,
      published_at: post.published_at.toISOString(),
      duration_seconds: post.duration_seconds ?? undefined,
      origin: post.origin,
    };
  }

  private check(check: PostCheck): ReportCheckInfo {
    return {
      checked_at: check.checked_at.toISOString(),
      failures: check.failures,
      last_error: check.last_error ?? undefined,
    };
  }

  private windows(windows: PostWindows): ReportWindows {
    return {
      h24: this.window(windows.h24),
      d7: this.window(windows.d7),
      d30: this.window(windows.d30),
      total: this.total(windows.total),
    };
  }

  private window(window: Nullable<PostReportMetrics>): Optional<ReportWindow> {
    return window === null ? undefined : this.windowOf(window);
  }

  private total(total: Nullable<PostTotalMetrics>): Optional<ReportWindow> {
    if (total === null) {
      return undefined;
    }
    return { ...this.windowOf(total), observed_at: toIso(total.observed_at) };
  }

  private windowOf(window: PostReportMetrics): ReportWindow {
    return {
      metrics: this.metrics(window.metrics),
      engagement: window.engagement ?? undefined,
      retention: window.retention ?? undefined,
    };
  }

  private metrics(metrics: PostMetrics): ReportMetrics {
    return {
      views: metrics.views ?? undefined,
      likes: metrics.likes ?? undefined,
      comments: metrics.comments ?? undefined,
      shares: metrics.shares ?? undefined,
      saves: metrics.saves ?? undefined,
      reach: metrics.reach ?? undefined,
      avg_watch_time_ms: metrics.avg_watch_time_ms ?? undefined,
      total_watch_time_ms: metrics.total_watch_time_ms ?? undefined,
      avg_view_percentage: metrics.avg_view_percentage ?? undefined,
      followers_gained: metrics.followers_gained ?? undefined,
    };
  }
}
