import {
  TwitchFollowState,
  type ListFollowsRequest,
} from '@toxictoast/contracts-grpc';
import type { FollowQueryDto } from '../dtos/index.js';

/** ohne state alle Follows, egal ob gefolgt oder entfolgt */
export const followsRequestOf = (
  channelId: string,
  { state, ...query }: FollowQueryDto,
): ListFollowsRequest => {
  return {
    channel_id: channelId,
    ...query,
    state: state ?? TwitchFollowState.TWITCH_FOLLOW_STATE_UNSPECIFIED,
  };
};
