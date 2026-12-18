import { TitledEvents } from './titled-events.constant.js';

export const FoodfolioItemEvents = {
  ...TitledEvents,
  VARIANT_ADDED: 'variant_added',
  VARIANT_UPDATED: 'variant_updated',
  VARIANT_REMOVED: 'variant_removed',
  VARIANT_RESTORED: 'variant_restored',
} as const;
