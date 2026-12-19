import {
  ITEM_MESSAGES,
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

/** Item und aktive Variante gehören zusammen, Lagerort existiert, Laden falls gesetzt */
export const ensurePurchaseRefs = async (
  input: PurchaseItemDetailsInput,
  items: ItemRepository,
  locations: LocationRepository,
  warehouses: WarehouseRepository,
): Promise<Result<void>> => {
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

  const location = await ensureExists(
    locations,
    FOODFOLIO_NAMES.LOCATION,
    input.location_id,
  );
  if (location.isFailure) {
    return location;
  }
  return ensureExists(
    warehouses,
    FOODFOLIO_NAMES.WAREHOUSE,
    input.warehouse_id,
  );
};
