import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const LocationEvents = defineDomainEvents(
  'foodfolio.location',
  1,
  TITLED.EVENT_NAMES,
);
