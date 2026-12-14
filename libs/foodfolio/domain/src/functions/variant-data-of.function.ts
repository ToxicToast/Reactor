import { Result, titleOf, ValidationError } from '@toxictoast/shared-kernel';
import { ITEM_MESSAGES } from '../constants/index.js';
import type { ItemVariantData } from '../data/index.js';
import { isValidEan } from './is-valid-ean.function.js';

/** Titel getrimmt, Menge größer 0, jede EAN gültig und nur einmal */
export const variantDataOf = (
  data: ItemVariantData,
): Result<ItemVariantData> => {
  const title = titleOf(data.title);
  if (title.isFailure) {
    return Result.fail(title.error);
  }
  if (!Number.isFinite(data.amount) || data.amount <= 0) {
    return Result.fail(new ValidationError(ITEM_MESSAGES.AMOUNT));
  }

  const eans = data.eans.map((ean) => ean.trim());
  if (!eans.every((ean) => isValidEan(ean))) {
    return Result.fail(new ValidationError(ITEM_MESSAGES.EAN_INVALID));
  }
  if (new Set(eans).size !== eans.length) {
    return Result.fail(new ValidationError(ITEM_MESSAGES.EAN_TWICE));
  }

  return Result.ok({ ...data, title: title.value, eans });
};
