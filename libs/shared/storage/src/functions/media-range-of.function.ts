import { PublishError } from '@toxictoast/shared-application';
import { errorMessage } from '@toxictoast/shared-system';
import {
  HTTP_STATUSES,
  HTTP_TIMEOUTS,
  type Nullable,
} from '@toxictoast/shared-types';
import { MEDIA_RANGE_MESSAGES } from '../constants/index.js';
import type { MediaFetch } from '../types/index.js';

/**
 * Bytes first bis last (einschließlich) aus der vorsignierten Media-URL;
 * ohne last bis zum Ende. 200 gilt nur, wenn ab Byte 0 bis zum Ende gefragt
 * war, sonst hätte der Server den Range ignoriert und die ganze Datei geschickt.
 * Das Timeout gilt auch für den Body, der danach als Stream weitergereicht wird.
 */
export const mediaRangeOf = async (
  fetcher: MediaFetch,
  url: string,
  first: number,
  last: Nullable<number> = null,
): Promise<ReadableStream<Uint8Array>> => {
  let response: Response;
  try {
    response = await fetcher(url, {
      headers: { Range: `bytes=${first}-${last ?? ''}` },
      signal: AbortSignal.timeout(HTTP_TIMEOUTS.TRANSFER_MS),
    });
  } catch (error: unknown) {
    throw new PublishError(
      `${MEDIA_RANGE_MESSAGES.MEDIA_UNREACHABLE}: ${errorMessage(error)}`,
      true,
    );
  }

  const whole = first === 0 && last === null;
  const usable =
    response.status === HTTP_STATUSES.PARTIAL_CONTENT ||
    (whole && response.status === HTTP_STATUSES.OK);
  if (usable && response.body) {
    return response.body;
  }
  if (response.status === HTTP_STATUSES.NOT_FOUND) {
    throw new PublishError(MEDIA_RANGE_MESSAGES.MEDIA_MISSING, false);
  }
  throw new PublishError(
    `${MEDIA_RANGE_MESSAGES.MEDIA_UNAVAILABLE} (${response.status})`,
    true,
  );
};
