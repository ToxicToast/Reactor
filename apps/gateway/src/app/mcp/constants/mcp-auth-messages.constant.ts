export const MCP_AUTH_MESSAGES = {
  NO_TOKEN: 'MCP request without bearer token',
  INVALID_TOKEN: 'MCP request with an invalid or expired token',
  WRONG_AUDIENCE: 'MCP request with a token for another audience:',
} as const;
