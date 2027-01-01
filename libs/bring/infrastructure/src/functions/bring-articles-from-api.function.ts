import type { BringArticle } from '@toxictoast/bring-domain';
import type { GetItemsResponseEntry } from 'bring-shopping';

export const bringArticlesFromApi = (
  entries: ReadonlyArray<GetItemsResponseEntry>,
): Array<BringArticle> => {
  return entries.map((entry) => {
    return { name: entry.name, specification: entry.specification };
  });
};
