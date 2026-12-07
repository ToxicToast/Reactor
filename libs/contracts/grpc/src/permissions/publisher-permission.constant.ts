export const PublisherPermission = {
  /** Cronjob: fällige Posts abfragen */
  SYNC: 'publisher.sync',
  /** Admin und UI: Auswertungen lesen */
  REPORT_READ: 'publisher.report.read',
  /** Admin: Clips anlegen, ändern, freigeben, abbrechen */
  CLIP_MANAGE: 'publisher.clip.manage',
  /** Cronjob: fällige Ziele abholen und Ergebnisse melden */
  PUBLISH: 'publisher.publish',
  /** Cronjob: Dateien erledigter Clips aus S3 löschen */
  CLIP_PURGE: 'publisher.clip.purge',
} as const;
