import { Nullable } from '@toxictoast/shared-types';

export interface SyncYouTubeAccountOutput {
  readonly observed: number;
}

export interface SyncYouTubePostsOutput {
  readonly observed: number;
}

export interface SyncYouTubePostMetricsInput {
  readonly remote_ids: ReadonlyArray<string>;
}

export interface SyncYouTubePostMetricsOutput {
  readonly observed: number;
  readonly failed: number;
}

/** was der Cronjob aus ClaimDueClipTargets weiterreicht */
export interface PublishYouTubeVideoInput {
  readonly clip_id: string;
  readonly title: string;
  readonly description: Nullable<string>;
  readonly privacy: string;
  readonly size: number;
  /** vorsigniert, gültig so lange wie die Lease */
  readonly media_url: string;
}

/** entweder remote_id oder error */
export interface PublishYouTubeVideoOutput {
  readonly remote_id: Nullable<string>;
  readonly error: Nullable<string>;
  /** nur bei error: lohnt ein späterer Versuch? */
  readonly retryable: boolean;
}
