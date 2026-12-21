import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const ItemDetailEvents = defineDomainEvents('foodfolio.item_detail', 1, {
  PURCHASED: 'purchased',
  OPENED: 'opened',
  CONSUMED: 'consumed',
  DISCARDED: 'discarded',
  TRANSFERRED: 'transferred',
  EXPIRING: 'expiring',
  EXPIRED: 'expired',
  DELETED: 'deleted',
  RESTORED: 'restored',
});
