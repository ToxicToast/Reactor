export const PublisherPermission = {
  /** Cronjob: fällige Posts abfragen */
  SYNC: 'publisher.sync',
  /** Admin und UI: Auswertungen lesen */
  REPORT_READ: 'publisher.report.read',
} as const;
