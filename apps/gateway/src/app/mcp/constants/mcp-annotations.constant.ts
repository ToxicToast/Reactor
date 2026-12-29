import type { ToolAnnotations } from '@modelcontextprotocol/sdk/types.js';

export const MCP_ANNOTATIONS = {
  READ: { readOnlyHint: true },
  READ_EXTERNAL: { readOnlyHint: true, openWorldHint: true },
  IDEMPOTENT: { idempotentHint: true },
  /** claude.ai fragt vorher nach */
  DESTRUCTIVE: { destructiveHint: true, idempotentHint: true },
} as const satisfies Record<string, ToolAnnotations>;
