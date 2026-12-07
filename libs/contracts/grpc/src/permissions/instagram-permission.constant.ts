export const InstagramPermission = {
  /** Admin: Instagram-Konto verbinden und trennen */
  ACCOUNT_MANAGE: 'instagram.account.manage',
  /** Cronjob: Konto, Beiträge und Kennzahlen abfragen */
  SYNC: 'instagram.sync',
  /** Cronjob: fällige Clips als Reel veröffentlichen */
  PUBLISH: 'instagram.publish',
} as const;
