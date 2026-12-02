export const REPORT_TIME = {
  /** Wochentag und Uhrzeit, wie das Publikum sie erlebt */
  ZONE: 'Europe/Berlin',
  /** nur für die englischen Kürzel aus Intl; angezeigt wird die Zahl */
  LOCALE: 'en-US',
  /** ISO: 1 = Montag … 7 = Sonntag */
  WEEKDAYS: { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 },
  HOURS_PER_DAY: 24,
} as const;
