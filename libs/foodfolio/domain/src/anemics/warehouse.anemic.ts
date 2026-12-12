import type { TitledAnemic } from '@toxictoast/shared-kernel';
import type { WarehouseId } from '../types/index.js';

/** Wo eingekauft wird: Aldi, Rewe, Lidl */
export type WarehouseAnemic = TitledAnemic<WarehouseId>;
