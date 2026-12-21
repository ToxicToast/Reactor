import { TitledEvents } from './titled-events.constant.js';

export const FoodfolioShoppingEntryEvents = {
  ...TitledEvents,
  CHECKED: 'checked',
  UNCHECKED: 'unchecked',
} as const;
