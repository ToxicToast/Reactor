import {
  SocialPlatforms,
  type SocialAccountObservation,
} from '@toxictoast/shared-social';
import type { TikTokProfile } from '../interfaces/index.js';
import { profileUrlOf } from './profile-url-of.function.js';

export const accountObservationOf = (
  profile: TikTokProfile,
): SocialAccountObservation => {
  return {
    platform: SocialPlatforms.TIKTOK,
    remote_id: profile.open_id,
    handle: profile.username,
    display_name: profile.display_name,
    url: profileUrlOf(profile.username),
    followers: profile.followers,
    media_count: profile.video_count,
  };
};
