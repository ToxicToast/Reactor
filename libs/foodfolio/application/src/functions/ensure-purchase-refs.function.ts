import {
  ITEM_MESSAGES,
  type ItemDetailTitles,
  type ItemRepository,
  type LocationRepository,
  type WarehouseRepository,
} from '@toxictoast/foodfolio-domain';
import { ensureExists } from '@toxictoast/shared-application';
import {
  ConflictError,
  NotFoundError,
  Result,
} from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../constants/index.js';
import type { PurchaseItemDetailsInput } from '../data/index.js';

/** Item und aktive Variante gehören zusammen, Lagerort existiert, Laden falls gesetzt; liefert die Namen für den Eintrag */
export const ensurePurchaseRefs = async (
  input: PurchaseItemDetailsInput,
  items: ItemRepository,
  locations: LocationRepository,
  warehouses: WarehouseRepository,
): Promise<Result<ItemDetailTitles>> => {
  const item = await items.findById(input.item_id);
  if (!item) {
    return Result.fail(new NotFoundError(FOODFOLIO_NAMES.ITEM, input.item_id));
  }
  const variant = item.variants.find((entry) => {
    return entry.id === input.variant_id;
  });
  if (!variant) {
    return Result.fail(
      new NotFoundError(ITEM_MESSAGES.VARIANT, input.variant_id),
    );
  }
  if (variant.deleted_at !== null) {
    return Result.fail(new ConflictError(ITEM_MESSAGES.VARIANT_DELETED));
  }

  const location = await locations.findById(input.location_id);
  if (!location) {
    return Result.fail(
      new NotFoundError(FOODFOLIO_NAMES.LOCATION, input.location_id),
    );
  }
  const warehouse = await ensureExists(
    warehouses,
    FOODFOLIO_NAMES.WAREHOUSE,
    input.warehouse_id,
  );
  if (warehouse.isFailure) {
    return Result.fail(warehouse.error);
  }

  return Result.ok({
    item_title: item.title,
    variant_title: variant.title,
    location_title: location.title,
  });
};
