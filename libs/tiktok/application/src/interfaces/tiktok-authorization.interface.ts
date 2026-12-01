import type { OAuthAuthorization } from '@toxictoast/shared-application';
import type { TikTokProfile } from './tiktok-profile.interface.js';

/** token läuft nach 2 Stunden ab; refresh_token rotiert bei jedem Refresh */
export interface TikTokAuthorization extends OAuthAuthorization {
  readonly profile: TikTokProfile;
}
