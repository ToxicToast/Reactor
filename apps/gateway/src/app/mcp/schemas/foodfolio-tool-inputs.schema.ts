import { z } from 'zod';

const ean = z.string().trim().min(1).describe('EAN-8, UPC-A or EAN-13 barcode');
const itemDetailId = z.uuid().describe('id of one package in stock');
const paging = {
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
};

/** Eingaben der Foodfolio- und Open-Food-Facts-Tools als zod-Shapes für registerTool */
export const FOODFOLIO_TOOL_INPUTS = {
  EAN: { ean },
  PAGING: paging,
  ITEM: { item_id: z.uuid().describe('id of the item') },
  ITEM_DETAIL: { id: itemDetailId },
  PURCHASE: {
    item_id: z.uuid().describe('id of the item'),
    variant_id: z.uuid().describe('id of the variant that was bought'),
    location_id: z.uuid().describe('where the packages are stored'),
    quantity: z
      .number()
      .int()
      .min(1)
      .max(100)
      .describe('number of packages; each package becomes its own entry'),
    expires_at: z
      .string()
      .optional()
      .describe('best before date as ISO 8601, e.g. 2027-01-31'),
    price: z
      .number()
      .min(0)
      .optional()
      .describe('price per package in euro, e.g. 1.29'),
    returnable: z.boolean().default(false).describe('deposit bottle'),
    warehouse_id: z.uuid().optional().describe('shop where it was bought'),
  },
  SHOPPING_ENTRY: {
    title: z
      .string()
      .trim()
      .min(1)
      .optional()
      .describe('free text, only if no item fits'),
    item_id: z
      .uuid()
      .optional()
      .describe('id of an item, preferred over title'),
    quantity: z.number().int().min(1).default(1),
  },
  SHOPPING_ENTRY_ID: { id: z.uuid().describe('id of the shopping entry') },
} as const;
