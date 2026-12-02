import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';
import type { TikTokProfile } from './tiktok-profile.interface.js';

export interface TikTokAccountSource {
  profile(account: TikTokAccountAnemic): Promise<TikTokProfile>;
}
