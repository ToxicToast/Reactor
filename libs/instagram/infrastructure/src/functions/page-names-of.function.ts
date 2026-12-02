import type { MetaPage } from '../data/index.js';

/** für Fehlermeldungen: welche Seiten Meta geliefert hat */
export const pageNamesOf = (pages: ReadonlyArray<MetaPage>): string => {
  return pages
    .map((page) => {
      return page.name ?? page.id ?? '';
    })
    .join(', ');
};
