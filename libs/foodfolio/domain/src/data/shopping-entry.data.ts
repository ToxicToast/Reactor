import type { ShoppingEntryAnemic } from '../anemics/index.js';

export type ShoppingEntryData = Pick<
  ShoppingEntryAnemic,
  'title' | 'item_id' | 'quantity'
>;

export type ShoppingEntryTarget = Pick<
  ShoppingEntryAnemic,
  'title' | 'item_id'
>;
