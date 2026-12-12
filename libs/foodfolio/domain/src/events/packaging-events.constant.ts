import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const PackagingEvents = defineDomainEvents('foodfolio.packaging', 1, {
  CREATED: 'created',
  UPDATED: 'updated',
  DELETED: 'deleted',
  RESTORED: 'restored',
});
