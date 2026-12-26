import { Result, ValidationError } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import {
  ITEM_DETAIL_LIMITS,
  ITEM_DETAIL_MESSAGES,
} from '../constants/index.js';

/** ohne Preis ist erlaubt; sonst ab 0 und höchstens auf den Cent genau */
export const priceOf = (price: Nullable<number>): Result<Nullable<number>> => {
  if (price === null) {
    return Result.ok(null);
  }
  const cents = price * ITEM_DETAIL_LIMITS.PRICE_FACTOR;
  if (
    !Number.isFinite(price) ||
    price < 0 ||
    Math.abs(cents - Math.round(cents)) > Number.EPSILON * cents
  ) {
    return Result.fail(new ValidationError(ITEM_DETAIL_MESSAGES.PRICE));
  }
  return Result.ok(price);
};
