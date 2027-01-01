import type { ShoppingNeed } from '@toxictoast/bring-domain';
import type {
  GetShoppingListResponse,
  Item,
  Packaging,
} from '@toxictoast/contracts-grpc';
import { firstPackagingOf } from './first-packaging-of.function.js';

/** Vorschläge und offene Einträge mit Namen und Verpackung; ein Eintrag ohne Titel und ohne bekanntes Item fällt weg */
export const shoppingNeedsOf = (
  list: GetShoppingListResponse,
  items: ReadonlyArray<Item>,
  packagings: ReadonlyArray<Packaging>,
): Array<ShoppingNeed> => {
  const itemsById = new Map<string, Item>(
    items.map((item) => {
      return [item.id, item];
    }),
  );
  const packagingTitles = new Map<string, string>(
    packagings.map((packaging) => {
      return [packaging.id, packaging.title];
    }),
  );

  const needs: Array<ShoppingNeed> = list.suggestions.map((suggestion) => {
    return {
      name: suggestion.title,
      quantity: suggestion.needed,
      packaging: firstPackagingOf(
        itemsById.get(suggestion.item_id),
        packagingTitles,
      ),
    };
  });
  for (const entry of list.entries) {
    const item = entry.item_id ? itemsById.get(entry.item_id) : undefined;
    const name = entry.title ?? item?.title;
    if (!name) {
      continue;
    }
    needs.push({
      name,
      quantity: entry.quantity,
      packaging: firstPackagingOf(item, packagingTitles),
    });
  }
  return needs;
};
