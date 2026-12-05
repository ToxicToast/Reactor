export const PUBLISHING_LIMITS = {
  /** nacheinander hochgeladen; muss in die Lease von 30 Minuten passen */
  CLAIM: 3,
  /** Clips je nächtlichem Lauf; was übrig bleibt, kommt in der nächsten Nacht */
  PURGE: 100,
} as const;
