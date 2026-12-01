export const META_GRAPH_FIELDS = {
  PAGES: ['id', 'name', 'access_token', 'instagram_business_account'],
  ACCOUNT: ['id', 'username', 'name', 'followers_count', 'media_count'],
  MEDIA_IDS: ['id'],
  /** like_count fehlt, wenn der Beitrag nicht direkt abgefragt wird */
  MEDIA: [
    'id',
    'caption',
    'media_product_type',
    'permalink',
    'timestamp',
    'like_count',
    'comments_count',
  ],
} as const;
