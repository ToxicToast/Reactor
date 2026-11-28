import { YOUTUBE_ANALYTICS_QUERY } from '../constants/index.js';

/** YYYY-MM-DD in UTC */
export const apiDateOf = (date: Date): string => {
  return date.toISOString().slice(0, YOUTUBE_ANALYTICS_QUERY.DATE_LENGTH);
};
