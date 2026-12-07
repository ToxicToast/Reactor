/** Wiederholungen steuert der publisher-service pro Ziel, nicht BullMQ */
export const PUBLISHING_JOB_ATTEMPTS = {
  PUBLISH: 1,
  /** was heute liegen bleibt, holt die nächste Nacht */
  PURGE: 1,
  /** stündlich; was offen bleibt, holt der nächste Lauf */
  LINK: 1,
} as const;
