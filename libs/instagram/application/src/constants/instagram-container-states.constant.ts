/** was nach dem Warten auf einen Container feststeht */
export const InstagramContainerStates = {
  /** verarbeitet, bereit zum Veröffentlichen */
  FINISHED: 'finished',
  /** schon veröffentlicht; die Media-ID gibt Meta nachträglich nicht heraus */
  PUBLISHED: 'published',
  /** ERROR oder EXPIRED: verbraucht, ein neuer Container ist nötig */
  FAILED: 'failed',
} as const;
