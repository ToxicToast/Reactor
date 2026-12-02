import type { PlatformMetricsSync } from '../interfaces/index.js';

/** wenn für eine Plattform nichts fällig ist, wird sie gar nicht erst gefragt */
export const EMPTY_METRICS_SYNC: PlatformMetricsSync = {
  observed: 0,
  failed: 0,
};
