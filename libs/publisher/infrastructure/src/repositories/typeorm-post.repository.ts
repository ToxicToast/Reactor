import {
  PostOrigins,
  type Post,
  type PostFilter,
  type PostRef,
  type PostRepository,
} from '@toxictoast/publisher-domain';
import {
  TypeOrmTableRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { Nullable, Optional } from '@toxictoast/shared-types';
import type { DataSource, SelectQueryBuilder } from 'typeorm';
import { POST_UPDATABLE_COLUMNS, REF_COLUMNS } from '../constants/index.js';
import { PostSchema } from '../schemas/index.js';

export class TypeOrmPostRepository
  extends TypeOrmTableRepository<Post>
  implements PostRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, PostSchema);
  }

  async save(post: Post): Promise<void> {
    await this.repository()
      .createQueryBuilder()
      .insert()
      .into(PostSchema)
      .values(post)
      .orUpdate([...POST_UPDATABLE_COLUMNS], [...REF_COLUMNS])
      .execute();
  }

  find(ref: PostRef): Promise<Nullable<Post>> {
    return this.repository().findOneBy({
      platform: ref.platform,
      remote_id: ref.remote_id,
    });
  }

  list(
    filter: PostFilter,
    limit: number,
    offset?: Optional<number>,
  ): Promise<Array<Post>> {
    return this.filtered(filter).take(limit).skip(offset).getMany();
  }

  matching(filter: PostFilter): Promise<Array<Post>> {
    return this.filtered(filter).getMany();
  }

  async markPublished(ref: PostRef): Promise<void> {
    await this.repository().update(
      { platform: ref.platform, remote_id: ref.remote_id },
      { origin: PostOrigins.PUBLISHED },
    );
  }

  private filtered(filter: PostFilter): SelectQueryBuilder<Post> {
    const query = this.repository().createQueryBuilder('p');
    if (filter.platform !== null) {
      query.andWhere('p.platform = :platform', { platform: filter.platform });
    }
    if (filter.account_remote_id !== null) {
      query.andWhere('p.account_remote_id = :account', {
        account: filter.account_remote_id,
      });
    }
    if (filter.published_from !== null) {
      query.andWhere('p.published_at >= :from', {
        from: filter.published_from,
      });
    }
    if (filter.published_to !== null) {
      query.andWhere('p.published_at < :to', { to: filter.published_to });
    }
    return query.orderBy('p.published_at', 'DESC');
  }
}
