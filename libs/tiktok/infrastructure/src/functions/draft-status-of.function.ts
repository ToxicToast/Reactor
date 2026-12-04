import {
  TikTokDraftStates,
  type TikTokDraftStatus,
} from '@toxictoast/tiktok-application';
import type { Nullable } from '@toxictoast/shared-types';
import {
  TIKTOK_PUBLISH_ERRORS,
  TIKTOK_PUBLISH_STATUSES,
} from '../constants/index.js';
import type { TikTokPublishStatus } from '../data/index.js';

/** null: TikTok verarbeitet noch */
export const draftStatusOf = (
  status: TikTokPublishStatus,
): Nullable<TikTokDraftStatus> => {
  switch (status.status) {
    case TIKTOK_PUBLISH_STATUSES.SEND_TO_USER_INBOX:
    case TIKTOK_PUBLISH_STATUSES.PUBLISH_COMPLETE:
      return {
        state: TikTokDraftStates.DELIVERED,
        detail: null,
        retryable: false,
      };
    case TIKTOK_PUBLISH_STATUSES.FAILED:
      return {
        state: TikTokDraftStates.FAILED,
        detail: status.fail_reason ?? null,
        retryable:
          status.fail_reason !== undefined &&
          (
            TIKTOK_PUBLISH_ERRORS.RETRYABLE_FAIL_REASONS as ReadonlyArray<string>
          ).includes(status.fail_reason),
      };
    default:
      return null;
  }
};
