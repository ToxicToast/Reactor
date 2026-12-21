import type {
  ItemDetailAnemic,
  ItemDetailRepository,
  ItemId,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource, SelectQueryBuilder } from 'typeorm';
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
      this.inStock()
        .andWhere('e.item_id = :itemId', { itemId })
        .orderBy('e.expires_at', 'ASC', 'NULLS LAST'),
    );
  }

  async countInStock(): Promise<ReadonlyMap<ItemId, number>> {
    const rows = await this.inStock()
      .select('e.item_id', 'item_id')
      .addSelect('COUNT(*)', 'count')
      .groupBy('e.item_id')
      .getRawMany<{ item_id: string; count: string }>();
    return new Map(
      rows.map((row) => [row.item_id as ItemId, Number(row.count)]),
    );
  }

  /** dieselbe Regel wie der Index idx_item_details_expiry */
  findExpiringUntil(until: Date): Promise<Array<ItemDetailAnemic>> {
    return this.many(
      this.inStock()
        .andWhere('e.expires_at IS NOT NULL')
        .andWhere('e.expires_at <= :until', { until })
        .andWhere('e.expired_warned_at IS NULL')
        .orderBy('e.expires_at', 'ASC'),
    );
  }

  /** dieselbe Regel wie der Index idx_item_details_stock */
  private inStock(): SelectQueryBuilder<ItemDetailRow> {
    return this.query()
      .andWhere('e.consumed_at IS NULL')
      .andWhere('e.discarded_at IS NULL');
  }
}
