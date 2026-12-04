import type { Nullable } from '@toxictoast/shared-types';
import type { TikTokDraftStates } from '../constants/index.js';

export interface TikTokDraftStatus {
  readonly state: (typeof TikTokDraftStates)[keyof typeof TikTokDraftStates];
  /** fail_reason bei failed */
  readonly detail: Nullable<string>;
  /** nur bei failed: lohnt ein neuer Upload? */
  readonly retryable: boolean;
}
