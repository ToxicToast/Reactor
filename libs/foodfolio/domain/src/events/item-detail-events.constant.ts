import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const ItemDetailEvents = defineDomainEvents('foodfolio.item_detail', 1, {
  PURCHASED: 'purchased',
  OPENED: 'opened',
  CONSUMED: 'consumed',
  DISCARDED: 'discarded',
  TRANSFERRED: 'transferred',
  DELETED: 'deleted',
  RESTORED: 'restored',
});
