import type { ItemDetail } from '@toxictoast/contracts-grpc';
import {
  itemDetailStatusOf,
  type ItemDetailAnemic,
} from '@toxictoast/foodfolio-domain';
import { toIso } from '@toxictoast/shared-grpc';

export const itemDetailToProto = (detail: ItemDetailAnemic): ItemDetail => {
  return {
    id: detail.id,
    item_id: detail.item_id,
    variant_id: detail.variant_id,
    location_id: detail.location_id,
    item_title: detail.item_title,
    variant_title: detail.variant_title,
    location_title: detail.location_title,
    warehouse_id: detail.warehouse_id ?? undefined,
    price: detail.price ?? undefined,
    art_no: detail.art_no ?? undefined,
    returnable: detail.returnable,
    purchased_at: detail.purchased_at.toISOString(),
    expires_at: toIso(detail.expires_at),
    opened_at: toIso(detail.opened_at),
    consumed_at: toIso(detail.consumed_at),
    discarded_at: toIso(detail.discarded_at),
    status: itemDetailStatusOf(detail),
    created_at: detail.created_at.toISOString(),
    updated_at: toIso(detail.updated_at),
    deleted_at: toIso(detail.deleted_at),
  };
};
