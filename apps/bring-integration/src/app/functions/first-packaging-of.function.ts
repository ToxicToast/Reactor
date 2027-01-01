import type { Item } from '@toxictoast/contracts-grpc';
import type { Nullable, Optional } from '@toxictoast/shared-types';

/** die Verpackung der ersten nicht gelöschten Variante; null ohne Item, Variante oder Verpackung */
export const firstPackagingOf = (
  item: Optional<Item>,
  packagings: ReadonlyMap<string, string>,
): Nullable<string> => {
  const variant = item?.variants.find((candidate) => {
    return !candidate.deleted_at;
  });
  if (!variant?.packaging_id) {
    return null;
  }
  return packagings.get(variant.packaging_id) ?? null;
};
