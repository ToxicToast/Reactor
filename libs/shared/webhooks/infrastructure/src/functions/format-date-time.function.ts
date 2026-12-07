import { DISCORD_DATE } from '../constants/index.js';

export const formatDateTime = (date: Date): string => {
  return date.toLocaleString(DISCORD_DATE.LOCALE, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: DISCORD_DATE.TIME_ZONE,
  });
};
