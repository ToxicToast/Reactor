import type {
  InstagramInsightsSource,
  InstagramMedia,
  InstagramMediaInsights,
} from '@toxictoast/instagram-application';
import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import type { Nullable } from '@toxictoast/shared-types';
import {
  INSTAGRAM_INFRASTRUCTURE_MESSAGES,
  INSTAGRAM_INSIGHTS_BY_PRODUCT_TYPE,
  META_GRAPH,
  META_GRAPH_PATHS,
} from '../constants/index.js';
import type { MetaGraphList, MetaInsight } from '../data/index.js';
import { insightsFromGraph } from '../functions/index.js';
import type { InstagramErrorHandler } from '../types/index.js';
import type { InstagramConnection } from './instagram-connection.service.js';
import type { MetaGraphClient } from './meta-graph-client.service.js';

/** Beiwerk: Fehler werden gemeldet und ergeben null, damit Likes und Kommentare trotzdem ankommen */
export class MetaInstagramInsightsSource implements InstagramInsightsSource {
  constructor(
    private readonly connection: InstagramConnection,
    private readonly graph: MetaGraphClient,
    private readonly onError: InstagramErrorHandler = () => undefined,
  ) {}

  async mediaInsights(
    account: InstagramAccountAnemic,
    media: InstagramMedia,
  ): Promise<Nullable<InstagramMediaInsights>> {
    const metrics = INSTAGRAM_INSIGHTS_BY_PRODUCT_TYPE[media.product_type];
    if (!metrics) {
      return null;
    }
    try {
      const response = await this.graph.get<MetaGraphList<MetaInsight>>(
        `${media.media_id}/${META_GRAPH_PATHS.INSIGHTS}`,
        { metric: metrics.join(META_GRAPH.FIELD_SEPARATOR) },
        await this.connection.pageToken(account),
      );
      return insightsFromGraph(response.data ?? []);
    } catch (error: unknown) {
      this.onError(
        error,
        `${INSTAGRAM_INFRASTRUCTURE_MESSAGES.INSIGHTS_FAILED} (${media.media_id})`,
      );
      return null;
    }
  }
}
