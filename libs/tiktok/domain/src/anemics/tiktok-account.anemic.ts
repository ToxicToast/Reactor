import type { ConnectedAccountAnemic } from '@toxictoast/shared-kernel';
import type { TikTokAccountId } from '../types/index.js';

export interface TikTokAccountAnemic extends ConnectedAccountAnemic<TikTokAccountId> {
  /** von TikTok je App vergeben; bleibt für dieses Konto gleich */
  readonly open_id: string;
  /** ohne @ */
  readonly username: string;
}
