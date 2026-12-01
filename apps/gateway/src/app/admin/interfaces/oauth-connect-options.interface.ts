import type { OAuthPlatform } from './oauth-platform.interface.js';

export interface OAuthConnectOptions extends OAuthPlatform {
  readonly redirectUri: string;
}
