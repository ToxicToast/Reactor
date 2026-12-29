import type { ListChatMessagesRequest } from '@toxictoast/contracts-grpc';
import type { ChatQueryDto } from '../dtos/index.js';

/** q heißt im Proto query */
export const chatMessagesRequestOf = (
  channelId: string,
  { q, ...query }: ChatQueryDto,
): ListChatMessagesRequest => {
  return { channel_id: channelId, ...query, query: q };
};
