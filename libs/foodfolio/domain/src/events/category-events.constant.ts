import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const CategoryEvents = defineDomainEvents(
  'foodfolio.category',
  1,
  TITLED.EVENT_NAMES,
);
