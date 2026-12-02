import type { Nullable } from '@toxictoast/shared-types';
import type { Platform } from '../types/index.js';

export interface PostFilter {
  readonly platform: Nullable<Platform>;
  readonly account_remote_id: Nullable<string>;
  /** veröffentlicht ab, einschließlich */
  readonly published_from: Nullable<Date>;
  /** veröffentlicht vor, ausschließlich */
  readonly published_to: Nullable<Date>;
}
