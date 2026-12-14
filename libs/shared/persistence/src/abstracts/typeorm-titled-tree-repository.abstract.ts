import type {
  TitledTreeAnemic,
  TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { DataSource, EntitySchema } from 'typeorm';
import type { TransactionContext } from '../classes/index.js';
import type { Mapper, TitledTreeRow } from '../interfaces/index.js';
import { TypeOrmRepository } from './typeorm-repository.abstract.js';

/** gemeinsame Basis für Bäume mit Titel; die Entität gibt Schema und Mapper mit */
export abstract class TypeOrmTitledTreeRepository<
  TAnemic extends TitledTreeAnemic,
  TRow extends TitledTreeRow = TitledTreeRow,
>
  extends TypeOrmRepository<TAnemic, TRow>
  implements TitledTreeRepository<TAnemic>
{
  protected constructor(
    dataSource: DataSource,
    context: TransactionContext,
    schema: EntitySchema<TRow>,
    mapper: Mapper<TAnemic, TRow>,
  ) {
    super(dataSource, context, schema, mapper);
  }

  findChildren(parentId: TAnemic['id']): Promise<Array<TAnemic>> {
    return this.many(
      this.query().andWhere('e.parent_id = :parentId', { parentId }),
    );
  }

  findByTitleUnder(
    parentId: Nullable<TAnemic['id']>,
    title: string,
  ): Promise<Nullable<TAnemic>> {
    const query = this.query().andWhere('LOWER(e.title) = LOWER(:title)', {
      title,
    });
    if (parentId === null) {
      return this.one(query.andWhere('e.parent_id IS NULL'));
    }
    return this.one(query.andWhere('e.parent_id = :parentId', { parentId }));
  }
}
