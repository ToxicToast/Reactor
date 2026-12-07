export const TikTokPermission = {
  /** Admin: TikTok-Konto verbinden und trennen */
  ACCOUNT_MANAGE: 'tiktok.account.manage',
  /** Cronjob: Konto, Videos und Kennzahlen abfragen */
  SYNC: 'tiktok.sync',
  /** Cronjob: fällige Clips als Entwurf in die Inbox laden */
  PUBLISH: 'tiktok.publish',
} as const;
