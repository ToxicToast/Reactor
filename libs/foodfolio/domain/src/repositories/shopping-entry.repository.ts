import type { Repository } from '@toxictoast/shared-kernel';
import type { ShoppingEntryAnemic } from '../anemics/index.js';
import type { ItemId } from '../types/index.js';

export interface ShoppingEntryRepository extends Repository<ShoppingEntryAnemic> {
  /** nicht gelöscht und nicht abgehakt, älteste zuerst */
  findOpen(): Promise<Array<ShoppingEntryAnemic>>;
  /** offene Einträge, die auf dieses Item zeigen; ein Kauf hakt sie ab */
  findOpenByItem(itemId: ItemId): Promise<Array<ShoppingEntryAnemic>>;
}
