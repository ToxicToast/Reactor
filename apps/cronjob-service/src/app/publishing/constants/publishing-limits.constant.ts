export const PUBLISHING_LIMITS = {
  /** nacheinander hochgeladen; muss in die Lease von 30 Minuten passen */
  CLAIM: 3,
  /** Clips je nächtlichem Lauf; was übrig bleibt, kommt in der nächsten Nacht */
  PURGE: 100,
  /** je Lauf; die Status-API erlaubt 30 Abfragen pro Minute */
  LINK: 20,
} as const;
