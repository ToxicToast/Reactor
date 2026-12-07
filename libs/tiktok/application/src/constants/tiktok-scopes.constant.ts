/**
 * Login Kit und Display API zum Lesen, dazu video.upload aus der Content
 * Posting API für Entwürfe in der Inbox. Ein neuer Scope braucht einen neuen
 * Connect; vorher muss er im Developer-Portal für die App eingetragen sein.
 */
export const TIKTOK_SCOPES: ReadonlyArray<string> = [
  'user.info.basic',
  'user.info.profile',
  'user.info.stats',
  'video.list',
  'video.upload',
];
