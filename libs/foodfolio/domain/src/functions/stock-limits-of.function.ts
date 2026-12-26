import { Result, ValidationError } from '@toxictoast/shared-kernel';
import { ITEM_MESSAGES } from '../constants/index.js';
import type { ItemStockLimits } from '../data/index.js';

/** ganze Zahlen ab 0, Mindestbestand höchstens so groß wie der Zielbestand */
export const stockLimitsOf = (
  limits: ItemStockLimits,
): Result<ItemStockLimits> => {
  const whole =
    Number.isInteger(limits.min_sku) && Number.isInteger(limits.max_sku);
  if (!whole || limits.min_sku < 0 || limits.min_sku > limits.max_sku) {
    return Result.fail(new ValidationError(ITEM_MESSAGES.STOCK_LIMITS));
  }
  return Result.ok({ min_sku: limits.min_sku, max_sku: limits.max_sku });
};
