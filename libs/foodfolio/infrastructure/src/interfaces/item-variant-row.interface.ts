import type { Unit } from '@toxictoast/foodfolio-domain';
import type { TitledRow } from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';

export interface ItemVariantRow extends TitledRow {
  item_id: string;
  company_id: Nullable<string>;
  packaging_id: Nullable<string>;
  amount: number;
  unit: Unit;
}
