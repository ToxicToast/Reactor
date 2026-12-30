import type {
  BringArticle,
  BringListItems,
  BringSyncPlan,
} from '../data/index.js';

/**
 * - gebraucht und nicht verknüpft: anlegen, außer jemand hat ihn selbst eingetragen
 * - verknüpft: nur neu schreiben, wenn sich die Spezifikation geändert hat;
 *   ein abgehakter Artikel bleibt so abgehakt, bis sich die Menge ändert
 * - verknüpft und nicht mehr gebraucht: entfernen
 */
export const bringSyncPlanOf = (
  wanted: ReadonlyArray<BringArticle>,
  links: ReadonlyArray<BringArticle>,
  list: BringListItems,
): BringSyncPlan => {
  const linked = new Map<string, string>(
    links.map((link) => {
      return [link.name, link.specification];
    }),
  );
  const wantedNames = new Set<string>(
    wanted.map((article) => {
      return article.name;
    }),
  );
  const onList = new Set<string>(
    list.purchase.map((article) => {
      return article.name;
    }),
  );

  const save = wanted.filter((article) => {
    if (!linked.has(article.name)) {
      return !onList.has(article.name);
    }
    return linked.get(article.name) !== article.specification;
  });
  const remove = links
    .filter((link) => {
      return !wantedNames.has(link.name);
    })
    .map((link) => {
      return link.name;
    });

  return { save, remove };
};
