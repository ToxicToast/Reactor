/** 60 × 10 s = 10 Minuten; passt in die Lease von 30 Minuten */
export const INSTAGRAM_PUBLISHING = {
  POLL_INTERVAL_MS: 10_000,
  POLL_ATTEMPTS: 60,
} as const;
