import type { LocationAnemic } from '@toxictoast/foodfolio-domain';
import { TitledTreeMapper, type Mapper } from '@toxictoast/shared-persistence';
import type { LocationRow } from '../interfaces/index.js';

export class LocationMapper implements Mapper<LocationAnemic, LocationRow> {
  private readonly tree = new TitledTreeMapper<LocationAnemic>();

  toAnemic(row: LocationRow): LocationAnemic {
    return {
      ...this.tree.toAnemic(row),
      freezer: row.freezer,
    };
  }

  toRow(anemic: LocationAnemic): LocationRow {
    return {
      ...this.tree.toRow(anemic),
      freezer: anemic.freezer,
    };
  }
}
