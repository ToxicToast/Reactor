import type { TitledAnemic } from '@toxictoast/shared-kernel';
import type { TitledProto } from '../interfaces/index.js';
import { toIso } from './to-iso.function.js';

export const titledToProto = (anemic: TitledAnemic): TitledProto => {
  return {
    id: anemic.id,
    title: anemic.title,
    created_at: anemic.created_at.toISOString(),
    updated_at: toIso(anemic.updated_at),
    deleted_at: toIso(anemic.deleted_at),
  };
};
