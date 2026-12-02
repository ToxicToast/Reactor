import type { MetaPage } from '../data/index.js';

/** eine Seite kann über die eigene Rolle und über das Portfolio kommen; die mit Page-Token gewinnt */
export const uniquePagesOf = (
  pages: ReadonlyArray<MetaPage>,
): Array<MetaPage> => {
  const byId = new Map<string, MetaPage>();
  for (const page of pages) {
    if (!page.id) {
      continue;
    }
    const known = byId.get(page.id);
    if (!known || (!known.access_token && page.access_token)) {
      byId.set(page.id, page);
    }
  }
  return [...byId.values()];
};
