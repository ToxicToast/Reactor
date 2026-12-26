import type {
  WarehouseAnemic,
  WarehouseRepository,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmTitledRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource } from 'typeorm';
import { WarehouseSchema } from '../schemas/index.js';

export class TypeOrmWarehouseRepository
  extends TypeOrmTitledRepository<WarehouseAnemic>
  implements WarehouseRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, WarehouseSchema);
  }
}
