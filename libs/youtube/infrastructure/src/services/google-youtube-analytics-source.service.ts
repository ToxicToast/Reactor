import type { Clock } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  YouTubeAnalyticsSource,
  YouTubeVideoAnalytics,
} from '@toxictoast/youtube-application';
import type { YouTubeChannelAnemic } from '@toxictoast/youtube-domain';
import {
  YOUTUBE_ANALYTICS_METRICS,
  YOUTUBE_ANALYTICS_QUERY,
  YOUTUBE_INFRASTRUCTURE_MESSAGES,
} from '../constants/index.js';
import { createYouTubeAnalyticsApi } from '../factories/index.js';
import { analyticsFromReport, apiDateOf } from '../functions/index.js';
import type { YouTubeErrorHandler } from '../types/index.js';
import type { YouTubeConnection } from './youtube-connection.service.js';

/**
 * Beiwerk: fehlender Scope, nicht aktivierte API oder Quota dürfen die
 * Erfassung von Aufrufen und Likes nicht mitreißen. Jeder Fehler wird
 * gemeldet und ergibt null.
 */
export class GoogleYouTubeAnalyticsSource implements YouTubeAnalyticsSource {
  constructor(
    private readonly connection: YouTubeConnection,
    private readonly clock: Clock,
    private readonly onError: YouTubeErrorHandler = () => undefined,
  ) {}

  async videoAnalytics(
    channel: YouTubeChannelAnemic,
    videoId: string,
  ): Promise<Nullable<YouTubeVideoAnalytics>> {
    try {
      const api = createYouTubeAnalyticsApi(await this.connection.use(channel));
      const { data } = await api.reports.query({
        ids: YOUTUBE_ANALYTICS_QUERY.IDS,
        startDate: YOUTUBE_ANALYTICS_QUERY.START_DATE,
        endDate: apiDateOf(this.clock.now()),
        metrics: Object.values(YOUTUBE_ANALYTICS_METRICS).join(
          YOUTUBE_ANALYTICS_QUERY.METRIC_SEPARATOR,
        ),
        filters: `${YOUTUBE_ANALYTICS_QUERY.VIDEO_FILTER}${videoId}`,
      });
      return analyticsFromReport(data);
    } catch (error: unknown) {
      this.onError(
        error,
        `${YOUTUBE_INFRASTRUCTURE_MESSAGES.ANALYTICS_FAILED} (${videoId})`,
      );
      return null;
    }
  }
}
