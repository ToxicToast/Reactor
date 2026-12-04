import { PublishError } from '@toxictoast/shared-application';
import { NotFoundError } from '@toxictoast/shared-kernel';
import { errorMessage } from '@toxictoast/shared-system';
import { HTTP_STATUSES } from '@toxictoast/shared-types';
import {
  INSTAGRAM_INFRASTRUCTURE_MESSAGES,
  META_PUBLISH_ERROR_CODES,
} from '../constants/index.js';
import { MetaGraphError } from '../errors/index.js';

/** bekannte Codes zuerst; sonst 429 und 5xx später noch einmal, andere 4xx nicht */
export const instagramPublishErrorOf = (error: unknown): PublishError => {
  if (error instanceof PublishError) {
    return error;
  }
  if (error instanceof NotFoundError) {
    return new PublishError(
      INSTAGRAM_INFRASTRUCTURE_MESSAGES.TOKEN_MISSING,
      false,
    );
  }
  if (!(error instanceof MetaGraphError)) {
    return new PublishError(
      `${INSTAGRAM_INFRASTRUCTURE_MESSAGES.NETWORK}: ${errorMessage(error)}`,
      true,
    );
  }

  const message = [error.status, error.code, error.message]
    .filter((part) => {
      return part !== null;
    })
    .join(' ');
  if (error.code !== null) {
    if (
      (META_PUBLISH_ERROR_CODES.PERMANENT as ReadonlyArray<number>).includes(
        error.code,
      )
    ) {
      return new PublishError(message, false);
    }
    if (
      (META_PUBLISH_ERROR_CODES.TRANSIENT as ReadonlyArray<number>).includes(
        error.code,
      )
    ) {
      return new PublishError(message, true);
    }
  }
  const retryable =
    error.status === HTTP_STATUSES.TOO_MANY_REQUESTS ||
    error.status >= HTTP_STATUSES.SERVER_ERROR;
  return new PublishError(message, retryable);
};
