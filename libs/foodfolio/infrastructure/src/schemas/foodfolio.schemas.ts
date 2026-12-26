import { OutboxSchema } from '@toxictoast/shared-persistence';
import { CategorySchema } from './category.schema.js';
import { CompanySchema } from './company.schema.js';
import { ItemDetailSchema } from './item-detail.schema.js';
import { ItemVariantEanSchema } from './item-variant-ean.schema.js';
import { ItemVariantSchema } from './item-variant.schema.js';
import { ItemSchema } from './item.schema.js';
import { LocationSchema } from './location.schema.js';
import { PackagingSchema } from './packaging.schema.js';
import { ShoppingEntrySchema } from './shopping-entry.schema.js';
import { WarehouseSchema } from './warehouse.schema.js';

export const foodfolioSchemas = [
  WarehouseSchema,
  CompanySchema,
  PackagingSchema,
  CategorySchema,
  LocationSchema,
  ItemSchema,
  ItemVariantSchema,
  ItemVariantEanSchema,
  ItemDetailSchema,
  ShoppingEntrySchema,
  OutboxSchema,
];
