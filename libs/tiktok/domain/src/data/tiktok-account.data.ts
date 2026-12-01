import type { TikTokAccountAnemic } from '../anemics/index.js';

export type TikTokAccountData = Pick<
  TikTokAccountAnemic,
  'open_id' | 'username' | 'scopes'
>;
