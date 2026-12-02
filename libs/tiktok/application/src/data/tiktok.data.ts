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
