import type { InstagramMedia } from '@toxictoast/instagram-application';
import type { Nullable } from '@toxictoast/shared-types';
import type { MetaMedia } from '../data/index.js';
import { metaDateOf } from './meta-date-of.function.js';

/** ohne ID, Zeitpunkt oder Link ist es kein brauchbarer Beitrag; er gilt dann als nicht gefunden */
export const mediaFromGraph = (media: MetaMedia): Nullable<InstagramMedia> => {
  if (!media.id || !media.timestamp || !media.permalink) {
    return null;
  }
  return {
    media_id: media.id,
    product_type: media.media_product_type ?? '',
    caption: media.caption ?? null,
    permalink: media.permalink,
    published_at: metaDateOf(media.timestamp),
    likes: media.like_count ?? null,
    comments: media.comments_count ?? null,
  };
};
