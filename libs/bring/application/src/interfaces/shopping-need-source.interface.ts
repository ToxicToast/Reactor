import type { ShoppingNeed } from '@toxictoast/bring-domain';

/** Port zu Foodfolio: Vorschläge und offene Einträge der Einkaufsliste */
export interface ShoppingNeedSource {
  needs(): Promise<Array<ShoppingNeed>>;
}
