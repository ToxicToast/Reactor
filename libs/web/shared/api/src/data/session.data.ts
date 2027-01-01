import type { Nullable } from '@toxictoast/shared-types';

/** Antwort von GET /api/v1/session */
export interface SessionView {
  readonly type: string;
  readonly id: Nullable<string>;
  readonly permissions: ReadonlyArray<string>;
}
