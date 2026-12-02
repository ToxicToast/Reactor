import { ValidationError } from '@toxictoast/shared-kernel';
import { INSTAGRAM_INFRASTRUCTURE_MESSAGES } from '../constants/index.js';
import type { MetaPage } from '../data/index.js';
import { pageNamesOf } from './page-names-of.function.js';

/** genau eine freigegebene Seite mit Instagram-Konto; sonst lieber abbrechen als das falsche Konto verbinden */
export const instagramPageOf = (pages: ReadonlyArray<MetaPage>): MetaPage => {
  if (pages.length === 0) {
    throw new ValidationError(INSTAGRAM_INFRASTRUCTURE_MESSAGES.NO_PAGES);
  }

  const withInstagram = pages.filter((page) => {
    return Boolean(page.id && page.instagram_business_account?.id);
  });
  if (withInstagram.length === 0) {
    throw new ValidationError(
      `${INSTAGRAM_INFRASTRUCTURE_MESSAGES.NO_INSTAGRAM_PAGE} ${pageNamesOf(pages)}`,
    );
  }
  if (withInstagram.length > 1) {
    throw new ValidationError(
      `${INSTAGRAM_INFRASTRUCTURE_MESSAGES.MULTIPLE_INSTAGRAM_PAGES} ${pageNamesOf(withInstagram)}`,
    );
  }

  const [page] = withInstagram;
  return page;
};
