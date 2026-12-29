import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

/** Tool-Ergebnis als formatiertes JSON */
export const jsonContent = (value: unknown): CallToolResult => {
  return {
    content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
  };
};
