export const ITEM_MESSAGES = {
  DELETED: 'Item is deleted',
  STOCK_LIMITS:
    'Stock limits must be whole numbers from 0 and min must not exceed max',
  VARIANT: 'ItemVariant',
  VARIANT_DELETED: 'Variant is deleted',
  VARIANT_TITLE_TAKEN: 'Another variant of this item has the same title',
  AMOUNT: 'Amount must be greater than 0',
  EAN_INVALID: 'EAN must be a valid EAN-8, UPC-A or EAN-13',
  EAN_TWICE: 'EAN is listed twice',
  EAN_TAKEN: 'EAN belongs to another variant of this item',
} as const;
