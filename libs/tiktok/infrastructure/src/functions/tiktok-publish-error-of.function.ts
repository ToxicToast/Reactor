import { PublishError } from '@toxictoast/shared-application';
import { NotFoundError, ValidationError } from '@toxictoast/shared-kernel';
import { errorMessage } from '@toxictoast/shared-system';
import { HTTP_STATUSES } from '@toxictoast/shared-types';
import {
  TIKTOK_INFRASTRUCTURE_MESSAGES,
  TIKTOK_PUBLISH_ERRORS,
} from '../constants/index.js';
import { TikTokApiError } from '../errors/index.js';
import { isTikTokInvalidGrant } from './is-tiktok-invalid-grant.function.js';

/**
 * Kein Token, kein Refresh-Token oder abgelehnter Refresh: nur ein neuer
 * Connect hilft. Bekannte API-Codes danach; sonst 429 und 5xx später noch
 * einmal, andere 4xx nicht.
 */
export const tiktokPublishErrorOf = (error: unknown): PublishError => {
  if (error instanceof PublishError) {
    return error;
  }
  if (
    error instanceof NotFoundError ||
    error instanceof ValidationError ||
    isTikTokInvalidGrant(error)
  ) {
    return new PublishError(
      TIKTOK_INFRASTRUCTURE_MESSAGES.REFRESH_REJECTED,
      false,
    );
  }
  if (!(error instanceof TikTokApiError)) {
    return new PublishError(
      `${TIKTOK_INFRASTRUCTURE_MESSAGES.NETWORK}: ${errorMessage(error)}`,
      true,
    );
  }

  const message = [error.status, error.code, error.message]
    .filter((part) => {
      return part !== null;
    })
    .join(' ');
  if (
    error.code !== null &&
    (TIKTOK_PUBLISH_ERRORS.PERMANENT_CODES as ReadonlyArray<string>).includes(
      error.code,
    )
  ) {
    return new PublishError(message, false);
  }
  const retryable =
    error.status === HTTP_STATUSES.TOO_MANY_REQUESTS ||
    error.status >= HTTP_STATUSES.SERVER_ERROR;
  return new PublishError(message, retryable);
};
