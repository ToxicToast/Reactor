export const TIKTOK_API_FIELDS = {
  /** open_id/display_name: user.info.basic, username: user.info.profile, Zahlen: user.info.stats */
  USER: [
    'open_id',
    'username',
    'display_name',
    'follower_count',
    'video_count',
  ],
  /** alles unter video.list */
  VIDEO: [
    'id',
    'title',
    'video_description',
    'share_url',
    'create_time',
    'duration',
    'view_count',
    'like_count',
    'comment_count',
    'share_count',
  ],
} as const;
