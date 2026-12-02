import type { OAuthToken } from '@toxictoast/shared-application';

/** der Teil des Auth-Clients, den TikTokConnection braucht */
export interface TikTokTokenRefresher {
  refresh(refreshToken: string): Promise<OAuthToken>;
}
