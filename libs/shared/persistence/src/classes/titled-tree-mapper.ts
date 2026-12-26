import type { TitledTreeAnemic } from '@toxictoast/shared-kernel';
import type { Mapper, TitledTreeRow } from '../interfaces/index.js';
import { TitledMapper } from './titled-mapper.js';

export class TitledTreeMapper<
  TAnemic extends TitledTreeAnemic,
> implements Mapper<TAnemic, TitledTreeRow> {
  private readonly titled = new TitledMapper<TAnemic>();

  toAnemic(row: TitledTreeRow): TAnemic {
    return {
      ...this.titled.toAnemic(row),
      parent_id: row.parent_id,
    } as TAnemic;
  }

  toRow(anemic: TAnemic): TitledTreeRow {
    return {
      ...this.titled.toRow(anemic),
      parent_id: anemic.parent_id,
    };
  }
}
