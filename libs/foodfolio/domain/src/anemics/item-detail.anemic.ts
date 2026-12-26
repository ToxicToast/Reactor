import type { Anemic } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  ItemDetailId,
  ItemId,
  ItemVariantId,
  LocationId,
  WarehouseId,
} from '../types/index.js';

/** eine gekaufte Packung; sechs Flaschen sind sechs Einträge */
export interface ItemDetailAnemic extends Anemic<ItemDetailId> {
  /** zur Variante gehörig; steht hier, damit der Bestand je Item ohne Join zählt */
  readonly item_id: ItemId;
  readonly variant_id: ItemVariantId;
  readonly location_id: LocationId;
  /** Namen zum Zeitpunkt des Kaufs, wie auf einem Kassenbon */
  readonly item_title: string;
  readonly variant_title: string;
  /** wird beim Umlagern mitgezogen */
  readonly location_title: string;
  readonly warehouse_id: Nullable<WarehouseId>;
  /** in Euro, höchstens zwei Nachkommastellen */
  readonly price: Nullable<number>;
  readonly art_no: Nullable<string>;
  readonly returnable: boolean;
  readonly purchased_at: Date;
  readonly expires_at: Nullable<Date>;
  readonly opened_at: Nullable<Date>;
  readonly consumed_at: Nullable<Date>;
  readonly discarded_at: Nullable<Date>;
  /** einmal gemeldet: läuft bald ab */
  readonly expiry_warned_at: Nullable<Date>;
  /** einmal gemeldet: ist abgelaufen */
  readonly expired_warned_at: Nullable<Date>;
}
