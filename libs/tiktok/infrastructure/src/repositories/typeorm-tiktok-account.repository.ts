import {
  TypeOrmRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  TikTokAccountAnemic,
  TikTokAccountRepository,
} from '@toxictoast/tiktok-domain';
import type { DataSource } from 'typeorm';
import type { TikTokAccountRow } from '../interfaces/index.js';
import { TikTokAccountMapper } from '../mappers/index.js';
import { TikTokAccountSchema } from '../schemas/index.js';

export class TypeOrmTikTokAccountRepository
  extends TypeOrmRepository<TikTokAccountAnemic, TikTokAccountRow>
  implements TikTokAccountRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, TikTokAccountSchema, new TikTokAccountMapper());
  }

  findByOpenId(openId: string): Promise<Nullable<TikTokAccountAnemic>> {
    return this.one(this.query().andWhere('e.open_id = :openId', { openId }));
  }

  findConnected(): Promise<Array<TikTokAccountAnemic>> {
    return this.many(
      this.query()
        .andWhere('e.connected = true')
        .orderBy('e.created_at', 'ASC'),
    );
  }
}
