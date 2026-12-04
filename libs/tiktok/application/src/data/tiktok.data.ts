export interface SyncTikTokAccountOutput {
  readonly observed: number;
}

export interface SyncTikTokPostsOutput {
  readonly observed: number;
}

export interface SyncTikTokPostMetricsInput {
  readonly remote_ids: ReadonlyArray<string>;
}

export interface SyncTikTokPostMetricsOutput {
  readonly observed: number;
  readonly failed: number;
}

/** was der Cronjob aus ClaimDueClipTargets weiterreicht; eine Caption nimmt die Inbox-API nicht */
export interface PublishTikTokDraftInput {
  readonly clip_id: string;
  readonly mime_type: string;
  readonly size: number;
  /** vorsigniert, gültig so lange wie die Lease */
  readonly media_url: string;
}
