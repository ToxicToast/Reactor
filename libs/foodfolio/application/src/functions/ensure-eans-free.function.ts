import type { ItemId, ItemRepository } from '@toxictoast/foodfolio-domain';
import { ConflictError, Result } from '@toxictoast/shared-kernel';

/** Eine EAN gehört höchstens einem Item; innerhalb des eigenen Items prüft die Domain. */
export const ensureEansFree = async (
  items: ItemRepository,
  eans: ReadonlyArray<string>,
  ownId: ItemId,
): Promise<Result<void>> => {
  for (const ean of eans) {
    const owner = await items.findByEan(ean.trim());
    if (owner && owner.id !== ownId) {
      return Result.fail(
        new ConflictError(
          `EAN ${ean.trim()} already belongs to "${owner.title}"`,
        ),
      );
    }
  }
  return Result.ok();
};
