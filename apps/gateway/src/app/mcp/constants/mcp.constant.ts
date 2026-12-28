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

/** Tools ohne Entität; alle anderen Namen baut toolNameOf */
export const MCP_TOOL_NAMES = {
  WHOAMI: 'whoami',
} as const;

/** woher foodfolio_item_find_by_ean seine Antwort hat */
export const MCP_SOURCES = {
  FOODFOLIO: 'foodfolio',
  OPENFOODFACTS: 'openfoodfacts',
} as const;
