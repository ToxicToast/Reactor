import type { Anemic } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  CompanyId,
  ItemVariantId,
  PackagingId,
  Unit,
} from '../types/index.js';

/** eine kaufbare Form des Items: Marke, Gebinde, Menge und die EANs dazu; Teil des Item-Aggregats */
export interface ItemVariantAnemic extends Anemic<ItemVariantId> {
  readonly company_id: Nullable<CompanyId>;
  readonly packaging_id: Nullable<PackagingId>;
  readonly title: string;
  readonly amount: number;
  readonly unit: Unit;
  readonly eans: ReadonlyArray<string>;
}
