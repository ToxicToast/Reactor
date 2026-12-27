import type { McpEntity } from '../interfaces/index.js';

export const toolNameOf = (entity: McpEntity, action: string): string => {
  return `${entity.prefix}_${action}`;
};
