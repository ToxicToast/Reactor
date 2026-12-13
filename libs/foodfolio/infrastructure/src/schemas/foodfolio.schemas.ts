import { OutboxSchema } from '@toxictoast/shared-persistence';
import { CompanySchema } from './company.schema.js';
import { PackagingSchema } from './packaging.schema.js';
import { WarehouseSchema } from './warehouse.schema.js';

export const foodfolioSchemas = [
  WarehouseSchema,
  CompanySchema,
  PackagingSchema,
  OutboxSchema,
];
