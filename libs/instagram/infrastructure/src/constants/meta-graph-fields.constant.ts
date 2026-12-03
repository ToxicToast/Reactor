export const META_GRAPH_FIELDS = {
  PAGES: ['id', 'name', 'access_token', 'instagram_business_account'],
  /** ohne access_token: nur diese Felder sind bei owned_pages erprobt */
  OWNED_PAGES: ['id', 'name', 'instagram_business_account'],
  PAGE_TOKEN: ['access_token'],
  BUSINESSES: ['id'],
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
  /** status enthält bei ERROR Metas Begründung */
  CONTAINER_STATUS: ['status_code', 'status'],
} as const;
