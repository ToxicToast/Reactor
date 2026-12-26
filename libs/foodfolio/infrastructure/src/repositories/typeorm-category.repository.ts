import type {
  CategoryAnemic,
  CategoryRepository,
} from '@toxictoast/foodfolio-domain';
import {
  TitledTreeMapper,
  TypeOrmTitledTreeRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource } from 'typeorm';
import { CategorySchema } from '../schemas/index.js';

export class TypeOrmCategoryRepository
  extends TypeOrmTitledTreeRepository<CategoryAnemic>
  implements CategoryRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(
      dataSource,
      context,
      CategorySchema,
      new TitledTreeMapper<CategoryAnemic>(),
    );
  }
}
