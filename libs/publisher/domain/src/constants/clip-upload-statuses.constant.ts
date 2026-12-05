export const ClipUploadStatuses = {
  PENDING: 'pending',
  READY: 'ready',
  /** Datei aus S3 gelöscht; der Clip bleibt als Verlauf stehen */
  PURGED: 'purged',
} as const;
