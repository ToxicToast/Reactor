import type {
  ItemId,
  ShoppingEntryAnemic,
  ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource, SelectQueryBuilder } from 'typeorm';
import type { ShoppingEntryRow } from '../interfaces/index.js';
import { ShoppingEntryMapper } from '../mappers/index.js';
import { ShoppingEntrySchema } from '../schemas/index.js';

export class TypeOrmShoppingEntryRepository
  extends TypeOrmRepository<ShoppingEntryAnemic, ShoppingEntryRow>
  implements ShoppingEntryRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, ShoppingEntrySchema, new ShoppingEntryMapper());
  }

  findOpen(): Promise<Array<ShoppingEntryAnemic>> {
    return this.many(this.open().orderBy('e.created_at', 'ASC'));
  }

  findOpenByItem(itemId: ItemId): Promise<Array<ShoppingEntryAnemic>> {
    return this.many(this.open().andWhere('e.item_id = :itemId', { itemId }));
  }

  /** dieselbe Regel wie der Index idx_shopping_entries_open_item */
  private open(): SelectQueryBuilder<ShoppingEntryRow> {
    return this.query().andWhere('e.done_at IS NULL');
  }
}
