import { TWITCH_DISCORD } from '../constants/twitch-discord.constant.js';

export const twitchChannelUrl = (login: string): string => {
  return `${TWITCH_DISCORD.BASE_URL}/${login}`;
};
