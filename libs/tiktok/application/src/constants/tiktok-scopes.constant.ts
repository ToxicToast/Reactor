/**
 * Login Kit und Display API, nur lesend. Veröffentlichen braucht die Content
 * Posting API; die kommt mit der Publishing-Phase und einem neuen Connect.
 */
export const TIKTOK_SCOPES: ReadonlyArray<string> = [
  'user.info.basic',
  'user.info.profile',
  'user.info.stats',
  'video.list',
];
