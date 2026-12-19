import type { Repository } from '@toxictoast/shared-kernel';
import type { ItemDetailAnemic } from '../anemics/index.js';
import type { ItemId } from '../types/index.js';

export interface ItemDetailRepository extends Repository<ItemDetailAnemic> {
  /** nicht gelöscht, weder verbraucht noch weggeworfen; älteste Ablaufdaten zuerst */
  findInStock(itemId: ItemId): Promise<Array<ItemDetailAnemic>>;
}
