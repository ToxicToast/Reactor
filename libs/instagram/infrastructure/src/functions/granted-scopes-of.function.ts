import { normalizeScopes } from '@toxictoast/shared-kernel';
import { META_GRAPH_PARAMS } from '../constants/index.js';
import type { MetaPermission } from '../data/index.js';

export const grantedScopesOf = (
  permissions: ReadonlyArray<MetaPermission>,
): Array<string> => {
  return normalizeScopes(
    permissions
      .filter((entry) => {
        return entry.status === META_GRAPH_PARAMS.PERMISSION_GRANTED;
      })
      .map((entry) => {
        return entry.permission ?? '';
      }),
  );
};
