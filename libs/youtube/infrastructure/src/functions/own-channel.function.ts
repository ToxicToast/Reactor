import type { youtube_v3 } from '@googleapis/youtube';
import { ValidationError } from '@toxictoast/shared-kernel';
import {
  YOUTUBE_API,
  YOUTUBE_INFRASTRUCTURE_MESSAGES,
} from '../constants/index.js';

/** der Kanal, dem der Token gehört */
export const ownChannel = async (
  api: youtube_v3.Youtube,
): Promise<youtube_v3.Schema$Channel> => {
  const { data } = await api.channels.list({
    mine: true,
    part: [...YOUTUBE_API.CHANNEL_PARTS],
  });
  const channel = data.items?.find((item) => {
    return Boolean(item.id);
  });
  if (!channel) {
    throw new ValidationError(YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_CHANNEL);
  }
  return channel;
};
