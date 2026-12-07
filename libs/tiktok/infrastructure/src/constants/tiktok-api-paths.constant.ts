export const TIKTOK_API_PATHS = {
  TOKEN: 'v2/oauth/token/',
  USER_INFO: 'v2/user/info/',
  VIDEO_LIST: 'v2/video/list/',
  VIDEO_QUERY: 'v2/video/query/',
  /** Content Posting API, Scope video.upload; 6 Aufrufe pro Minute und Token */
  INBOX_VIDEO_INIT: 'v2/post/publish/inbox/video/init/',
  /** 30 Aufrufe pro Minute und Token */
  PUBLISH_STATUS: 'v2/post/publish/status/fetch/',
} as const;
