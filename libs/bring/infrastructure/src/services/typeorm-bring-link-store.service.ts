import type { BringLinkStore } from '@toxictoast/bring-application';
import type { BringArticle } from '@toxictoast/bring-domain';
import type { Clock } from '@toxictoast/shared-kernel';
import {
  TypeOrmTableRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource } from 'typeorm';
import type { BringLinkRow } from '../interfaces/index.js';
import { BringLinkSchema } from '../schemas/index.js';

export class TypeOrmBringLinkStore
  extends TypeOrmTableRepository<BringLinkRow>
  implements BringLinkStore
{
  constructor(
    dataSource: DataSource,
    context: TransactionContext,
    private readonly clock: Clock,
  ) {
    super(dataSource, context, BringLinkSchema);
  }

  async findAll(): Promise<Array<BringArticle>> {
    const rows = await this.repository().find();
    return rows.map((row) => {
      return { name: row.name, specification: row.specification };
    });
  }

  async save(article: BringArticle): Promise<void> {
    await this.repository().upsert(
      {
        name: article.name,
        specification: article.specification,
        updated_at: this.clock.now(),
      },
      ['name'],
    );
  }

  async remove(name: string): Promise<void> {
    await this.repository().delete({ name });
  }
}
