import type { OAuthAuthorization } from '@toxictoast/shared-application';
import type { InstagramProfile } from './instagram-profile.interface.js';

/** token ist der Page-Token der einen freigegebenen Facebook-Seite */
export interface InstagramAuthorization extends OAuthAuthorization {
  readonly profile: InstagramProfile;
  readonly page_id: string;
}
