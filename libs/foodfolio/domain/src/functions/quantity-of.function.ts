import { Result, ValidationError } from '@toxictoast/shared-kernel';
import {
  ITEM_DETAIL_LIMITS,
  ITEM_DETAIL_MESSAGES,
} from '../constants/index.js';

/** wie viele Packungen ein Kauf anlegt */
export const quantityOf = (quantity: number): Result<number> => {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > ITEM_DETAIL_LIMITS.QUANTITY_MAX
  ) {
    return Result.fail(new ValidationError(ITEM_DETAIL_MESSAGES.QUANTITY));
  }
  return Result.ok(quantity);
};
