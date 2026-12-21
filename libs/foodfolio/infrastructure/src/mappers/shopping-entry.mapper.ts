import type {
  ItemId,
  ShoppingEntryAnemic,
  ShoppingEntryId,
} from '@toxictoast/foodfolio-domain';
import type { Mapper } from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';
import type { ShoppingEntryRow } from '../interfaces/index.js';

export class ShoppingEntryMapper implements Mapper<
  ShoppingEntryAnemic,
  ShoppingEntryRow
> {
  toAnemic(row: ShoppingEntryRow): ShoppingEntryAnemic {
    return {
      id: row.id as ShoppingEntryId,
      title: row.title,
      item_id: row.item_id as Nullable<ItemId>,
      quantity: row.quantity,
      done_at: row.done_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: ShoppingEntryAnemic): ShoppingEntryRow {
    return {
      id: anemic.id,
      title: anemic.title,
      item_id: anemic.item_id,
      quantity: anemic.quantity,
      done_at: anemic.done_at,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }
}
