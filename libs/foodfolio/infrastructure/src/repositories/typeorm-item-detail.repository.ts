import type {
  ItemDetailAnemic,
  ItemDetailRepository,
  ItemId,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource } from 'typeorm';
import type { ItemDetailRow } from '../interfaces/index.js';
import { ItemDetailMapper } from '../mappers/index.js';
import { ItemDetailSchema } from '../schemas/index.js';

export class TypeOrmItemDetailRepository
  extends TypeOrmRepository<ItemDetailAnemic, ItemDetailRow>
  implements ItemDetailRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, ItemDetailSchema, new ItemDetailMapper());
  }

  findInStock(itemId: ItemId): Promise<Array<ItemDetailAnemic>> {
    return this.many(
      this.query()
        .andWhere('e.item_id = :itemId', { itemId })
        .andWhere('e.consumed_at IS NULL')
        .andWhere('e.discarded_at IS NULL')
        .orderBy('e.expires_at', 'ASC', 'NULLS LAST'),
    );
  }
}
