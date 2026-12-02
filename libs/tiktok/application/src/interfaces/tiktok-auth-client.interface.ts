import type {
  OAuthAuthorizationUrl,
  OAuthCodeExchange,
} from '@toxictoast/shared-application';
import type { TikTokAuthorization } from './tiktok-authorization.interface.js';

export interface TikTokAuthClient
  extends OAuthAuthorizationUrl, OAuthCodeExchange<TikTokAuthorization> {}
