import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const CompanyEvents = defineDomainEvents(
  'foodfolio.company',
  1,
  TITLED.EVENT_NAMES,
);
