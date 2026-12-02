import type { Nullable } from '@toxictoast/shared-types';
import type { InstagramAccountId } from '../types/index.js';

export interface InstagramAccountEventPayload {
  readonly id: InstagramAccountId;
  readonly instagram_id: string;
  readonly username: string;
  readonly page_id: string;
  readonly scopes: ReadonlyArray<string>;
  readonly connected: boolean;
  readonly created_at: Date;
  readonly updated_at: Nullable<Date>;
  readonly deleted_at: Nullable<Date>;
}
