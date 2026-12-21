import type {
  ItemDetailAnemic,
  ItemDetailId,
  ItemId,
  ItemVariantId,
  LocationId,
  WarehouseId,
} from '@toxictoast/foodfolio-domain';
import type { Mapper } from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';
import type { ItemDetailRow } from '../interfaces/index.js';

export class ItemDetailMapper implements Mapper<
  ItemDetailAnemic,
  ItemDetailRow
> {
  toAnemic(row: ItemDetailRow): ItemDetailAnemic {
    return {
      id: row.id as ItemDetailId,
      item_id: row.item_id as ItemId,
      variant_id: row.variant_id as ItemVariantId,
      location_id: row.location_id as LocationId,
      item_title: row.item_title,
      variant_title: row.variant_title,
      location_title: row.location_title,
      warehouse_id: row.warehouse_id as Nullable<WarehouseId>,
      price: row.price,
      art_no: row.art_no,
      returnable: row.returnable,
      purchased_at: row.purchased_at,
      expires_at: row.expires_at,
      opened_at: row.opened_at,
      consumed_at: row.consumed_at,
      discarded_at: row.discarded_at,
      expiry_warned_at: row.expiry_warned_at,
      expired_warned_at: row.expired_warned_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: ItemDetailAnemic): ItemDetailRow {
    return {
      id: anemic.id,
      item_id: anemic.item_id,
      variant_id: anemic.variant_id,
      location_id: anemic.location_id,
      item_title: anemic.item_title,
      variant_title: anemic.variant_title,
      location_title: anemic.location_title,
      warehouse_id: anemic.warehouse_id,
      price: anemic.price,
      art_no: anemic.art_no,
      returnable: anemic.returnable,
      purchased_at: anemic.purchased_at,
      expires_at: anemic.expires_at,
      opened_at: anemic.opened_at,
      consumed_at: anemic.consumed_at,
      discarded_at: anemic.discarded_at,
      expiry_warned_at: anemic.expiry_warned_at,
      expired_warned_at: anemic.expired_warned_at,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }
}
