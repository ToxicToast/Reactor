import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const ShoppingEntryEvents = defineDomainEvents(
  'foodfolio.shopping_entry',
  1,
  {
    ...TITLED.EVENT_NAMES,
    CHECKED: 'checked',
    UNCHECKED: 'unchecked',
  },
);
