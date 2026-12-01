import type {
  OAuthAuthorizationUrl,
  OAuthCodeExchange,
} from '@toxictoast/shared-application';
import type { InstagramAuthorization } from './instagram-authorization.interface.js';

export interface InstagramAuthClient
  extends OAuthAuthorizationUrl, OAuthCodeExchange<InstagramAuthorization> {}
