import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import type { InstagramProfile } from './instagram-profile.interface.js';

export interface InstagramAccountSource {
  profile(account: InstagramAccountAnemic): Promise<InstagramProfile>;
}
