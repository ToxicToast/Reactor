import type { CreateShoppingEntryRequest } from '@toxictoast/contracts-grpc';
import type { ShoppingEntryData } from '@toxictoast/foodfolio-domain';
import { parseOptionalId } from '@toxictoast/shared-grpc';

export const shoppingEntryInputOf = (
  request: CreateShoppingEntryRequest,
): ShoppingEntryData => {
  return {
    title: request.title ?? null,
    item_id: parseOptionalId(request.item_id, 'item_id'),
    quantity: request.quantity,
  };
};
