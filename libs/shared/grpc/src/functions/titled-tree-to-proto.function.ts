import type { TitledTreeAnemic } from '@toxictoast/shared-kernel';
import type { TitledTreeProto } from '../interfaces/index.js';
import { titledToProto } from './titled-to-proto.function.js';

export const titledTreeToProto = (
  anemic: TitledTreeAnemic,
): TitledTreeProto => {
  return {
    ...titledToProto(anemic),
    parent_id: anemic.parent_id ?? undefined,
  };
};
