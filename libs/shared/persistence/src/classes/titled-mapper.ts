import type { TitledAnemic } from '@toxictoast/shared-kernel';
import type { Mapper, TitledRow } from '../interfaces/index.js';

export class TitledMapper<TAnemic extends TitledAnemic> implements Mapper<
  TAnemic,
  TitledRow
> {
  toAnemic(row: TitledRow): TAnemic {
    return {
      id: row.id,
      title: row.title,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    } as TAnemic;
  }

  toRow(anemic: TAnemic): TitledRow {
    return {
      id: anemic.id,
      title: anemic.title,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }
}
