import type { Optional } from '@toxictoast/shared-types';

export interface McpListRequest {
  readonly limit?: Optional<number>;
  readonly offset?: Optional<number>;
  readonly with_deleted: boolean;
}

export interface McpGetRequest {
  readonly id: string;
  readonly with_deleted: boolean;
}

export interface McpTitleRequest {
  readonly title: string;
}

export interface McpRenameRequest extends McpTitleRequest {
  readonly id: string;
}

export interface McpParentRequest {
  readonly id: string;
  readonly parent_id?: Optional<string>;
}
