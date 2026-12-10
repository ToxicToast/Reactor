import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const CompanyEvents = defineDomainEvents('foodfolio.company', 1, {
  CREATED: 'created',
  UPDATED: 'updated',
  DELETED: 'deleted',
  RESTORED: 'restored',
});
