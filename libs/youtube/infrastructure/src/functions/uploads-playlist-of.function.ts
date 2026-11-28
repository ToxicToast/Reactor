import type { youtube_v3 } from '@googleapis/youtube';
import { ValidationError } from '@toxictoast/shared-kernel';
import { YOUTUBE_INFRASTRUCTURE_MESSAGES } from '../constants/index.js';

export const uploadsPlaylistOf = (
  channel: youtube_v3.Schema$Channel,
): string => {
  const uploads = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) {
    throw new ValidationError(
      YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_UPLOADS_PLAYLIST,
    );
  }
  return uploads;
};
