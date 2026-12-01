import type { InstagramProfile } from '@toxictoast/instagram-application';
import type { MetaInstagramUser } from '../data/index.js';

/** leere ID oder leeren Namen weist die Domain ab, nicht der Mapper */
export const profileFromGraph = (user: MetaInstagramUser): InstagramProfile => {
  return {
    instagram_id: user.id ?? '',
    username: user.username ?? '',
    name: user.name ?? null,
    followers: user.followers_count ?? null,
    media_count: user.media_count ?? null,
  };
};
