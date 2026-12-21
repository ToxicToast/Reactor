import type { ShoppingEntry } from '@toxictoast/contracts-grpc';
import type { ShoppingEntryAnemic } from '@toxictoast/foodfolio-domain';
import { toIso } from '@toxictoast/shared-grpc';

export const shoppingEntryToProto = (
  entry: ShoppingEntryAnemic,
): ShoppingEntry => {
  return {
    id: entry.id,
    title: entry.title ?? undefined,
    item_id: entry.item_id ?? undefined,
    quantity: entry.quantity,
    done_at: toIso(entry.done_at),
    created_at: entry.created_at.toISOString(),
    updated_at: toIso(entry.updated_at),
    deleted_at: toIso(entry.deleted_at),
  };
};
