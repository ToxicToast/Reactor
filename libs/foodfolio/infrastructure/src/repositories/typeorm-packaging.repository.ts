import type {
  PackagingAnemic,
  PackagingRepository,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmTitledRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource } from 'typeorm';
import { PackagingSchema } from '../schemas/index.js';

export class TypeOrmPackagingRepository
  extends TypeOrmTitledRepository<PackagingAnemic>
  implements PackagingRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, PackagingSchema);
  }
}
