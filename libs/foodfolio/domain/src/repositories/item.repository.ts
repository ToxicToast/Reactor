import type { TitledRepository } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { ItemAnemic } from '../anemics/index.js';

export interface ItemRepository extends TitledRepository<ItemAnemic> {
  /** das nicht gelöschte Item, dessen aktive Variante diese EAN trägt */
  findByEan(ean: string): Promise<Nullable<ItemAnemic>>;
}
