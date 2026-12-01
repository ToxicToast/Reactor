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
