import { ValidationError } from '@toxictoast/shared-kernel';
import { INSTAGRAM_INFRASTRUCTURE_MESSAGES } from '../constants/index.js';
import type { MetaPage } from '../data/index.js';

/** genau eine freigegebene Seite mit Instagram-Konto; sonst lieber abbrechen als das falsche Konto verbinden */
export const instagramPageOf = (pages: ReadonlyArray<MetaPage>): MetaPage => {
  const withInstagram = pages.filter((page) => {
    return Boolean(page.instagram_business_account?.id && page.access_token);
  });
  if (withInstagram.length === 0) {
    throw new ValidationError(
      INSTAGRAM_INFRASTRUCTURE_MESSAGES.NO_INSTAGRAM_PAGE,
    );
  }
  if (withInstagram.length > 1) {
    const names = withInstagram.map((page) => {
      return page.name ?? page.id ?? '';
    });
    throw new ValidationError(
      `${INSTAGRAM_INFRASTRUCTURE_MESSAGES.MULTIPLE_INSTAGRAM_PAGES} ${names.join(', ')}`,
    );
  }
  const [page] = withInstagram;
  return page;
};
