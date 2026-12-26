import type {
  LocationId,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import type { Nullable } from '@toxictoast/shared-types';

/** ob der Elternteil gefroren ist; ohne Elternteil nie */
export const parentFrozen = async (
  repository: LocationRepository,
  parentId: Nullable<LocationId>,
): Promise<boolean> => {
  if (parentId === null) {
    return false;
  }
  const parent = await repository.findById(parentId);
  return parent?.freezer ?? false;
};
