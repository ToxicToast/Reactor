import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import type { Nullable } from '@toxictoast/shared-types';
import type { InstagramMediaInsights } from './instagram-media-insights.interface.js';
import type { InstagramMedia } from './instagram-media.interface.js';

export interface InstagramInsightsSource {
  /** null, wenn Meta noch nichts hat oder nicht erreichbar ist; der Beitrag selbst bestimmt die Metriken */
  mediaInsights(
    account: InstagramAccountAnemic,
    media: InstagramMedia,
  ): Promise<Nullable<InstagramMediaInsights>>;
}
