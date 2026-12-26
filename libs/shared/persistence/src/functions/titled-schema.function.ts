import { EntitySchema } from 'typeorm';
import type { TitledRow, TitledSchemaOptions } from '../interfaces/index.js';
import { titledColumns } from '../schemas/index.js';
import { titledIndices } from './titled-indices.function.js';

/** dieselbe Tabelle für jede Stammdaten-Art mit nur einem Titel */
export const titledSchema = (
  options: TitledSchemaOptions,
): EntitySchema<TitledRow> => {
  return new EntitySchema<TitledRow>({
    name: options.name,
    tableName: options.tableName,
    columns: titledColumns,
    indices: titledIndices(options.tableName),
  });
};
