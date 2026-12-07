import { PublishError } from '@toxictoast/shared-application';
import { HTTP_STATUSES } from '@toxictoast/shared-types';
import { YOUTUBE_UPLOAD } from '../constants/index.js';
import type { GoogleErrorBody } from '../data/index.js';

/** 429 und 5xx: später noch einmal; Quota, Limit, ungültige Daten: nein */
export const youtubePublishErrorOf = (
  status: number,
  body: string,
): PublishError => {
  let parsed: GoogleErrorBody = {};
  try {
    parsed = JSON.parse(body) as GoogleErrorBody;
  } catch {
    parsed = {};
  }
  const reason = parsed.error?.errors?.[0]?.reason ?? null;
  const message =
    `${status} ${reason ?? ''} ${parsed.error?.message ?? ''}`.trim();
  if (
    reason !== null &&
    (YOUTUBE_UPLOAD.PERMANENT_REASONS as ReadonlyArray<string>).includes(reason)
  ) {
    return new PublishError(message, false);
  }
  const retryable =
    status === HTTP_STATUSES.UNAUTHORIZED ||
    status === HTTP_STATUSES.TOO_MANY_REQUESTS ||
    status >= HTTP_STATUSES.SERVER_ERROR;
  return new PublishError(message, retryable);
};
