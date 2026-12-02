import type {
  InstagramAccountAnemic,
  InstagramAccountRepository,
} from '@toxictoast/instagram-domain';
import {
  TypeOrmRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';
import type { DataSource } from 'typeorm';
import type { InstagramAccountRow } from '../interfaces/index.js';
import { InstagramAccountMapper } from '../mappers/index.js';
import { InstagramAccountSchema } from '../schemas/index.js';

export class TypeOrmInstagramAccountRepository
  extends TypeOrmRepository<InstagramAccountAnemic, InstagramAccountRow>
  implements InstagramAccountRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(
      dataSource,
      context,
      InstagramAccountSchema,
      new InstagramAccountMapper(),
    );
  }

  findByInstagramId(
    instagramId: string,
  ): Promise<Nullable<InstagramAccountAnemic>> {
    return this.one(
      this.query().andWhere('e.instagram_id = :instagramId', { instagramId }),
    );
  }

  findConnected(): Promise<Array<InstagramAccountAnemic>> {
    return this.many(
      this.query()
        .andWhere('e.connected = true')
        .orderBy('e.created_at', 'ASC'),
    );
  }
}
