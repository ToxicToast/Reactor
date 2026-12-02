import type { Nullable } from '@toxictoast/shared-types';
import type {
  InstagramInsightsSource,
  InstagramMedia,
  InstagramMediaInsights,
} from '../interfaces/index.js';

export class FakeInstagramInsightsSource implements InstagramInsightsSource {
  readonly values = new Map<string, InstagramMediaInsights>();

  async mediaInsights(
    _account: unknown,
    media: InstagramMedia,
  ): Promise<Nullable<InstagramMediaInsights>> {
    return this.values.get(media.media_id) ?? null;
  }
}
