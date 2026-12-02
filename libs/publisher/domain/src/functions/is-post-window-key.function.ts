import { POST_WINDOW_KEYS } from '../constants/index.js';
import type { PostWindowKey } from '../types/index.js';

export const isPostWindowKey = (value: string): value is PostWindowKey => {
  return (POST_WINDOW_KEYS as ReadonlyArray<string>).includes(value);
};
