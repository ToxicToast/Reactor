import { EntitySchema } from 'typeorm';
import type {
  TitledSchemaOptions,
  TitledTreeRow,
} from '../interfaces/index.js';
import { titledTreeColumns } from '../schemas/index.js';
import { titledTreeIndices } from './titled-tree-indices.function.js';

export const titledTreeSchema = (
  options: TitledSchemaOptions,
): EntitySchema<TitledTreeRow> => {
  return new EntitySchema<TitledTreeRow>({
    name: options.name,
    tableName: options.tableName,
    columns: titledTreeColumns,
    indices: titledTreeIndices(options.tableName),
  });
};
