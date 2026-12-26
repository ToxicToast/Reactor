import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const PackagingEvents = defineDomainEvents(
  'foodfolio.packaging',
  1,
  TITLED.EVENT_NAMES,
);
