import type { TitledAnemic, TitledRepository } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { DataSource, EntitySchema } from 'typeorm';
import { TitledMapper, type TransactionContext } from '../classes/index.js';
import type { TitledRow } from '../interfaces/index.js';
import { TypeOrmRepository } from './typeorm-repository.abstract.js';

/** gemeinsame Basis für Stammdaten mit Titel; die Entität gibt nur ihr Schema mit */
export abstract class TypeOrmTitledRepository<TAnemic extends TitledAnemic>
  extends TypeOrmRepository<TAnemic, TitledRow>
  implements TitledRepository<TAnemic>
{
  protected constructor(
    dataSource: DataSource,
    context: TransactionContext,
    schema: EntitySchema<TitledRow>,
  ) {
    super(dataSource, context, schema, new TitledMapper<TAnemic>());
  }

  findByTitle(title: string): Promise<Nullable<TAnemic>> {
    return this.one(
      this.query().andWhere('LOWER(e.title) = LOWER(:title)', { title }),
    );
  }
}
