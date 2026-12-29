import type {
  CategoryId,
  ItemDetailData,
  ItemDetailId,
  ItemDetailTitles,
  ItemId,
  LocationId,
} from '@toxictoast/foodfolio-domain';
import type { Optional } from '@toxictoast/shared-types';

/** die Namen kommen aus Item und Lagerort, nicht vom Aufrufer */
export interface PurchaseItemDetailsInput extends Omit<
  ItemDetailData,
  keyof ItemDetailTitles
> {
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

/** ein Item mit seinem Bestand in Packungen, geöffnete eingerechnet */
export interface ItemStockLevel {
  readonly item_id: ItemId;
  readonly title: string;
  readonly category_id: CategoryId;
  readonly stock: number;
  readonly min_sku: number;
  readonly max_sku: number;
}
