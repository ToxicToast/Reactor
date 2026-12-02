import { TIME_MS } from '@toxictoast/shared-types';

/** altersnormiert: ab Veröffentlichung gemessen, damit Beiträge untereinander vergleichbar sind */
export const REPORT_WINDOWS = {
  h24: TIME_MS.DAY,
  d7: 7 * TIME_MS.DAY,
  d30: 30 * TIME_MS.DAY,
} as const;
