import {
  SocialPlatforms,
  type SocialAccountObservation,
} from '@toxictoast/shared-social';
import type { InstagramProfile } from '../interfaces/index.js';
import { profileUrlOf } from './profile-url-of.function.js';

export const accountObservationOf = (
  profile: InstagramProfile,
): SocialAccountObservation => {
  return {
    platform: SocialPlatforms.INSTAGRAM,
    remote_id: profile.instagram_id,
    handle: profile.username,
    display_name: profile.name,
    url: profileUrlOf(profile.username),
    followers: profile.followers,
    media_count: profile.media_count,
  };
};
