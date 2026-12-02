import { INSTAGRAM_INSIGHT_METRICS as M } from './instagram-insight-metrics.constant.js';
import { INSTAGRAM_PRODUCT_TYPES } from './instagram-product-types.constant.js';

/** eine nicht passende Metrik lässt die ganze Abfrage scheitern; Tabelle aus Metas Media-Insights-Referenz */
export const INSTAGRAM_INSIGHTS_BY_PRODUCT_TYPE: Readonly<
  Record<string, ReadonlyArray<string>>
> = {
  [INSTAGRAM_PRODUCT_TYPES.REELS]: [
    M.VIEWS,
    M.REACH,
    M.SAVED,
    M.SHARES,
    M.REELS_AVG_WATCH_TIME,
    M.REELS_TOTAL_WATCH_TIME,
  ],
  [INSTAGRAM_PRODUCT_TYPES.FEED]: [
    M.VIEWS,
    M.REACH,
    M.SAVED,
    M.SHARES,
    M.FOLLOWS,
  ],
};
