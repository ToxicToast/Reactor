export const YouTubePermission = {
  /** Admin: YouTube-Kanal verbinden und trennen */
  CHANNEL_MANAGE: 'youtube.channel.manage',
  /** Cronjob: Kanal, Uploads und Kennzahlen abfragen */
  SYNC: 'youtube.sync',
  /** Cronjob: fällige Clips hochladen */
  PUBLISH: 'youtube.publish',
} as const;
