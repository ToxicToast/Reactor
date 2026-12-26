import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

/** ein Fehler, den Claude lesen und auf den es reagieren kann */
export const toolErrorOf = (message: string): CallToolResult => {
  return { isError: true, content: [{ type: 'text', text: message }] };
};
