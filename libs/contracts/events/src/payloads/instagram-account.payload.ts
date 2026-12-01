import type { Nullable } from '@toxictoast/shared-types';

export interface InstagramAccountPayloadV1 {
  readonly id: string;
  readonly instagram_id: string;
  readonly username: string;
  readonly page_id: string;
  readonly scopes: ReadonlyArray<string>;
  readonly connected: boolean;
  readonly created_at: string;
  readonly updated_at: Nullable<string>;
  readonly deleted_at: Nullable<string>;
}
