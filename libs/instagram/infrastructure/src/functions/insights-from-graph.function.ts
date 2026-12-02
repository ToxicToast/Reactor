import type { InstagramMediaInsights } from '@toxictoast/instagram-application';
import type { Nullable } from '@toxictoast/shared-types';
import { INSTAGRAM_INSIGHT_METRICS as M } from '../constants/index.js';
import type { MetaInsight } from '../data/index.js';

/** fehlende Daten liefert Meta als leere Liste, nicht als 0; also bleibt fehlend null */
export const insightsFromGraph = (
  insights: ReadonlyArray<MetaInsight>,
): Nullable<InstagramMediaInsights> => {
  const values = new Map<string, number>();
  for (const insight of insights) {
    const value = insight.values?.[0]?.value;
    if (insight.name && typeof value === 'number') {
      values.set(insight.name, value);
    }
  }

  const result: InstagramMediaInsights = {
    views: values.get(M.VIEWS) ?? null,
    reach: values.get(M.REACH) ?? null,
    saves: values.get(M.SAVED) ?? null,
    shares: values.get(M.SHARES) ?? null,
    avg_watch_time_ms: values.get(M.REELS_AVG_WATCH_TIME) ?? null,
    total_watch_time_ms: values.get(M.REELS_TOTAL_WATCH_TIME) ?? null,
    followers_gained: values.get(M.FOLLOWS) ?? null,
  };

  const measured = Object.values(result).some((value) => {
    return value !== null;
  });
  if (!measured) {
    return null;
  }
  return result;
};
