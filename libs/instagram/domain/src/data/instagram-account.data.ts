import type { InstagramAccountAnemic } from '../anemics/index.js';

export type InstagramAccountData = Pick<
  InstagramAccountAnemic,
  'instagram_id' | 'username' | 'page_id' | 'scopes'
>;
