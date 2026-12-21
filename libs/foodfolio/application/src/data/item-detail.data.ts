import type {
  ItemDetailData,
  ItemDetailId,
  ItemId,
  LocationId,
} from '@toxictoast/foodfolio-domain';
import type { Optional } from '@toxictoast/shared-types';

export interface PurchaseItemDetailsInput extends ItemDetailData {
  readonly quantity: number;
}

export interface ItemDetailIdInput {
  readonly id: ItemDetailId;
  readonly withDeleted?: Optional<boolean>;
}

export interface TransferItemDetailInput {
  readonly id: ItemDetailId;
  readonly location_id: LocationId;
}

export interface ListItemStockInput {
  readonly item_id: ItemId;
}

/** wie viele Packungen ein Lauf neu gemeldet hat */
export interface WarnExpiringOutput {
  readonly expiring: number;
  readonly expired: number;
}
