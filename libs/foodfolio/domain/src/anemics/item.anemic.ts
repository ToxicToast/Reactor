import type { TitledAnemic } from '@toxictoast/shared-kernel';
import type { CategoryId, ItemId } from '../types/index.js';
import type { ItemVariantAnemic } from './item-variant.anemic.js';

/** was im Haushalt vorrätig sein soll; der Bestand wird aus den Einträgen berechnet */
export interface ItemAnemic extends TitledAnemic<ItemId> {
  readonly category_id: CategoryId;
  readonly min_sku: number;
  readonly max_sku: number;
  readonly variants: ReadonlyArray<ItemVariantAnemic>;
}
