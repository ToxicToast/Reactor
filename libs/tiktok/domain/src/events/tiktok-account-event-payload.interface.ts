import type { Nullable } from '@toxictoast/shared-types';
import type { TikTokAccountId } from '../types/index.js';

export interface TikTokAccountEventPayload {
  readonly id: TikTokAccountId;
  readonly open_id: string;
  readonly username: string;
  readonly scopes: ReadonlyArray<string>;
  readonly connected: boolean;
  readonly created_at: Date;
  readonly updated_at: Nullable<Date>;
  readonly deleted_at: Nullable<Date>;
}
