import type { Nullable } from '@toxictoast/shared-types';

export interface TikTokAccountPayloadV1 {
  readonly id: string;
  readonly open_id: string;
  readonly username: string;
  readonly scopes: ReadonlyArray<string>;
  readonly connected: boolean;
  readonly created_at: string;
  readonly updated_at: Nullable<string>;
  readonly deleted_at: Nullable<string>;
}
