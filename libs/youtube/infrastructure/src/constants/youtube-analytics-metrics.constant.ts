/**
 * Nur, was die Data API nicht kennt. Aufrufe, Likes und Kommentare kommen aus
 * videos.list ohne Versatz; zwei Quellen für dieselbe Zahl wären zwei Wahrheiten.
 */
export const YOUTUBE_ANALYTICS_METRICS = {
  /** nur Prüfgröße: 0 heißt "noch nicht verarbeitet" und nicht "gemessen 0" */
  VIEWS: 'views',
  /** Sekunden */
  AVERAGE_VIEW_DURATION: 'averageViewDuration',
  AVERAGE_VIEW_PERCENTAGE: 'averageViewPercentage',
  /** Minuten; geht nicht mit views mal averageViewDuration auf */
  ESTIMATED_MINUTES_WATCHED: 'estimatedMinutesWatched',
  SHARES: 'shares',
  SUBSCRIBERS_GAINED: 'subscribersGained',
  SUBSCRIBERS_LOST: 'subscribersLost',
} as const;
