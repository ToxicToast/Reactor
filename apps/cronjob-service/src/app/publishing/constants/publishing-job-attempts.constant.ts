/** Wiederholungen steuert der publisher-service pro Ziel, nicht BullMQ */
export const PUBLISHING_JOB_ATTEMPTS = {
  PUBLISH: 1,
  /** was heute liegen bleibt, holt die nächste Nacht */
  PURGE: 1,
} as const;
