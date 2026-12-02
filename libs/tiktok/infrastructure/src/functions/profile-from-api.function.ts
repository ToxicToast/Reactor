import type { TikTokProfile } from '@toxictoast/tiktok-application';
import type { TikTokApiUser } from '../data/index.js';

/** leere open_id oder leeren Namen weist die Domain ab, nicht der Mapper */
export const profileFromApi = (user: TikTokApiUser): TikTokProfile => {
  return {
    open_id: user.open_id ?? '',
    username: user.username ?? '',
    display_name: user.display_name || null,
    followers: user.follower_count ?? null,
    video_count: user.video_count ?? null,
  };
};
