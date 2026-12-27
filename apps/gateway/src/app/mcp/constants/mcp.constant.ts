export const MCP_SERVER = {
  NAME: 'azkaban',
  VERSION: '1.0.0',
} as const;

export const MCP_PATHS = {
  ENDPOINT: 'mcp',
  /** RFC 9728: Metadaten des geschützten Endpunkts */
  PROTECTED_RESOURCE: '.well-known/oauth-protected-resource',
} as const;

export const MCP_AUTH = {
  HEADER: 'WWW-Authenticate',
  REALM: 'mcp',
  BEARER_METHODS: ['header'],
  /** nur openid anfragen; die Default-Scopes des Clients (u. a. roles) setzt Keycloak selbst */
  SCOPES: ['openid'],
  SCOPE_SEPARATOR: ' ',
  ERROR: 'unauthorized',
} as const;

/** Blog und Shortener ziehen im nächsten Schritt auf toolNameOf um */
export const MCP_TOOL_NAMES = {
  WHOAMI: 'whoami',
  BLOG_LIST_POSTS: 'blog_list_posts',
  BLOG_GET_POST: 'blog_get_post',
  BLOG_CREATE_POST: 'blog_create_post',
  BLOG_UPDATE_POST: 'blog_update_post',
  BLOG_PUBLISH_POST: 'blog_publish_post',
  BLOG_ARCHIVE_POST: 'blog_archive_post',
  BLOG_LIST_CATEGORIES: 'blog_list_categories',
  BLOG_LIST_TAGS: 'blog_list_tags',
  BLOG_LIST_COMMENTS: 'blog_list_comments',
  BLOG_MODERATE_COMMENT: 'blog_moderate_comment',
  SHORTENER_LIST_LINKS: 'shortener_list_links',
  SHORTENER_CREATE_LINK: 'shortener_create_link',
  SHORTENER_UPDATE_LINK: 'shortener_update_link',
  SHORTENER_LINK_STATS: 'shortener_link_stats',
} as const;

/** woher foodfolio_item_find_by_ean seine Antwort hat */
export const MCP_SOURCES = {
  FOODFOLIO: 'foodfolio',
  OPENFOODFACTS: 'openfoodfacts',
} as const;
