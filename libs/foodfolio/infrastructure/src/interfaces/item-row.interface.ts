import type { TitledRow } from '@toxictoast/shared-persistence';

export interface ItemRow extends TitledRow {
  category_id: string;
  min_sku: number;
  max_sku: number;
}
