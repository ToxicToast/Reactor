import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const ItemEvents = defineDomainEvents('foodfolio.item', 1, {
  ...TITLED.EVENT_NAMES,
  VARIANT_ADDED: 'variant_added',
  VARIANT_UPDATED: 'variant_updated',
  VARIANT_REMOVED: 'variant_removed',
  VARIANT_RESTORED: 'variant_restored',
});
