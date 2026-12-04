/** status aus /v2/post/publish/status/fetch/ */
export const TIKTOK_PUBLISH_STATUSES = {
  PROCESSING_UPLOAD: 'PROCESSING_UPLOAD',
  PROCESSING_DOWNLOAD: 'PROCESSING_DOWNLOAD',
  /** beim Upload in die Inbox das Ziel: der Entwurf wartet in der App */
  SEND_TO_USER_INBOX: 'SEND_TO_USER_INBOX',
  PUBLISH_COMPLETE: 'PUBLISH_COMPLETE',
  FAILED: 'FAILED',
} as const;
