import type { BringArticle, ShoppingNeed } from '../data/index.js';
import { bringSpecificationOf } from './bring-specification-of.function.js';

/** ein Artikel je Name; gleiche Namen (z. B. Vorschlag und manueller Eintrag) werden zusammengezählt */
export const bringArticlesOf = (
  needs: ReadonlyArray<ShoppingNeed>,
): Array<BringArticle> => {
  const merged = new Map<string, ShoppingNeed>();
  for (const need of needs) {
    const name = need.name.trim();
    const known = merged.get(name);
    merged.set(name, {
      name,
      quantity: (known?.quantity ?? 0) + need.quantity,
      packaging: known?.packaging ?? need.packaging,
    });
  }

  return [...merged.values()]
    .map((need) => {
      return {
        name: need.name,
        specification: bringSpecificationOf(need.quantity, need.packaging),
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));
};
