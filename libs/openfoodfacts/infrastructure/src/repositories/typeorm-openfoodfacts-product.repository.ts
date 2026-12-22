import type {
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductRepository,
} from '@toxictoast/openfoodfacts-domain';
import {
  TypeOrmRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';
import type { DataSource } from 'typeorm';
import type { OpenFoodFactsProductRow } from '../interfaces/index.js';
import { OpenFoodFactsProductMapper } from '../mappers/index.js';
import { OpenFoodFactsProductSchema } from '../schemas/index.js';

export class TypeOrmOpenFoodFactsProductRepository
  extends TypeOrmRepository<OpenFoodFactsProductAnemic, OpenFoodFactsProductRow>
  implements OpenFoodFactsProductRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(
      dataSource,
      context,
      OpenFoodFactsProductSchema,
      new OpenFoodFactsProductMapper(),
    );
  }

  findByEan(ean: string): Promise<Nullable<OpenFoodFactsProductAnemic>> {
    return this.one(this.query().andWhere('e.ean = :ean', { ean }));
  }
}
