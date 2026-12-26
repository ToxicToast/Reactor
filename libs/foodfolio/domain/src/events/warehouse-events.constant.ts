import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const WarehouseEvents = defineDomainEvents(
  'foodfolio.warehouse',
  1,
  TITLED.EVENT_NAMES,
);
