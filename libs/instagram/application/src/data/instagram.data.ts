import type { Nullable } from '@toxictoast/shared-types';

export interface SyncInstagramAccountOutput {
  readonly observed: number;
}

export interface SyncInstagramPostsOutput {
  readonly observed: number;
}

export interface SyncInstagramPostMetricsInput {
  readonly remote_ids: ReadonlyArray<string>;
}

export interface SyncInstagramPostMetricsOutput {
  readonly observed: number;
  readonly failed: number;
}

/** was der Cronjob aus ClaimDueClipTargets weiterreicht */
export interface PublishInstagramReelInput {
  readonly clip_id: string;
  readonly caption: Nullable<string>;
  /** vorsigniert, gültig so lange wie die Lease */
  readonly media_url: string;
}
