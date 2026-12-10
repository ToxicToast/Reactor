import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const WarehouseEvents = defineDomainEvents('foodfolio.warehouse', 1, {
  CREATED: 'created',
  UPDATED: 'updated',
  DELETED: 'deleted',
  RESTORED: 'restored',
});
