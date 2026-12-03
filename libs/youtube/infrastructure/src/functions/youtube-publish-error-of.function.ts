import { YouTubePublishError } from '@toxictoast/youtube-application';
import { HTTP_STATUSES, YOUTUBE_UPLOAD } from '../constants/index.js';

interface GoogleErrorBody {
  readonly error?: {
    readonly message?: string;
    readonly errors?: ReadonlyArray<{ readonly reason?: string }>;
  };
}

/** 429 und 5xx: später noch einmal; Quota, Limit, ungültige Daten: nein */
export const youtubePublishErrorOf = (
  status: number,
  body: string,
): YouTubePublishError => {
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
    return new YouTubePublishError(message, false);
  }
  const retryable =
    status === HTTP_STATUSES.UNAUTHORIZED ||
    status === HTTP_STATUSES.TOO_MANY_REQUESTS ||
    status >= HTTP_STATUSES.SERVER_ERROR;
  return new YouTubePublishError(message, retryable);
};
