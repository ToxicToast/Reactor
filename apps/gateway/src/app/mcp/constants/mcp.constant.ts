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
} as const;

/** woher foodfolio_find_by_ean seine Antwort hat */
export const MCP_SOURCES = {
  FOODFOLIO: 'foodfolio',
  OPENFOODFACTS: 'openfoodfacts',
} as const;
