import type { youtubeAnalytics_v2 } from '@googleapis/youtubeanalytics';
import { TIME_MS, type Nullable } from '@toxictoast/shared-types';
import type { YouTubeVideoAnalytics } from '@toxictoast/youtube-application';
import { YOUTUBE_ANALYTICS_METRICS } from '../constants/index.js';

/**
 * Die Werte werden über columnHeaders zugeordnet, nicht über die Position.
 * Für ein noch nicht verarbeitetes Video liefert die API eine Zeile voller
 * Nullen; views = 0 ist deshalb "keine Messung" und nicht "0 % Retention".
 */
export const analyticsFromReport = (
  report: youtubeAnalytics_v2.Schema$QueryResponse,
): Nullable<YouTubeVideoAnalytics> => {
  const row = report.rows?.[0];
  if (!row) {
    return null;
  }

  const values = new Map<string, number>();
  report.columnHeaders?.forEach((header, index) => {
    const value: unknown = row[index];
    if (header.name && typeof value === 'number') {
      values.set(header.name, value);
    }
  });

  if (values.get(YOUTUBE_ANALYTICS_METRICS.VIEWS) === 0) {
    return null;
  }

  const seconds = values.get(YOUTUBE_ANALYTICS_METRICS.AVERAGE_VIEW_DURATION);
  const minutes = values.get(
    YOUTUBE_ANALYTICS_METRICS.ESTIMATED_MINUTES_WATCHED,
  );
  const gained = values.get(YOUTUBE_ANALYTICS_METRICS.SUBSCRIBERS_GAINED);
  const lost = values.get(YOUTUBE_ANALYTICS_METRICS.SUBSCRIBERS_LOST);

  const analytics: YouTubeVideoAnalytics = {
    avg_watch_time_ms:
      seconds === undefined ? null : Math.round(seconds * TIME_MS.SECOND),
    total_watch_time_ms:
      minutes === undefined ? null : Math.round(minutes * TIME_MS.MINUTE),
    avg_view_percentage:
      values.get(YOUTUBE_ANALYTICS_METRICS.AVERAGE_VIEW_PERCENTAGE) ?? null,
    shares: values.get(YOUTUBE_ANALYTICS_METRICS.SHARES) ?? null,
    /** netto, und nur wenn beide Seiten da sind */
    followers_gained:
      gained === undefined || lost === undefined ? null : gained - lost,
  };

  const measured = Object.values(analytics).some((value) => {
    return value !== null;
  });
  if (!measured) {
    return null;
  }
  return analytics;
};
