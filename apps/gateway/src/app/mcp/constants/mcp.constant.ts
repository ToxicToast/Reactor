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

export const MCP_TOOL_NAMES = {
  WHOAMI: 'whoami',
  FOODFOLIO_FIND_BY_EAN: 'foodfolio_find_by_ean',
  FOODFOLIO_LIST_ITEMS: 'foodfolio_list_items',
  FOODFOLIO_LIST_LOCATIONS: 'foodfolio_list_locations',
  FOODFOLIO_STOCK: 'foodfolio_stock',
  FOODFOLIO_PURCHASE: 'foodfolio_purchase',
  FOODFOLIO_OPEN: 'foodfolio_open',
  FOODFOLIO_CONSUME: 'foodfolio_consume',
  FOODFOLIO_DISCARD: 'foodfolio_discard',
  FOODFOLIO_SHOPPING_LIST: 'foodfolio_shopping_list',
  FOODFOLIO_ADD_TO_SHOPPING_LIST: 'foodfolio_add_to_shopping_list',
  FOODFOLIO_CHECK_SHOPPING_ENTRY: 'foodfolio_check_shopping_entry',
  OPENFOODFACTS_NUTRITION: 'openfoodfacts_nutrition',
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

/** woher foodfolio_find_by_ean seine Antwort hat */
export const MCP_SOURCES = {
  FOODFOLIO: 'foodfolio',
  OPENFOODFACTS: 'openfoodfacts',
} as const;
