import { Result, titleOf, ValidationError } from '@toxictoast/shared-kernel';
import { SHOPPING_ENTRY_MESSAGES } from '../constants/index.js';
import type { ShoppingEntryTarget } from '../data/index.js';

/** genau eins von beidem: ein getrimmter Freitext oder ein Item */
export const shoppingTargetOf = (
  target: ShoppingEntryTarget,
): Result<ShoppingEntryTarget> => {
  const hasTitle = target.title !== null && target.title.trim() !== '';
  const hasItem = target.item_id !== null;
  if (hasTitle === hasItem) {
    return Result.fail(new ValidationError(SHOPPING_ENTRY_MESSAGES.TARGET));
  }
  if (!hasTitle) {
    return Result.ok({ title: null, item_id: target.item_id });
  }

  const title = titleOf(target.title ?? '');
  if (title.isFailure) {
    return Result.fail(title.error);
  }
  return Result.ok({ title: title.value, item_id: null });
};
