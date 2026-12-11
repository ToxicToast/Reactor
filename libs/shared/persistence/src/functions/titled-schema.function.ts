import { TITLED } from '@toxictoast/shared-kernel';
import { EntitySchema } from 'typeorm';
import type { TitledRow, TitledSchemaOptions } from '../interfaces/index.js';
import { anemicColumns } from '../schemas/index.js';

/** dieselbe Tabelle für jede Stammdaten-Art; die Domain prüft den Titel ohne Groß- und Kleinschreibung, der Index fängt nur Wettläufe ab */
export const titledSchema = (
  options: TitledSchemaOptions,
): EntitySchema<TitledRow> => {
  return new EntitySchema<TitledRow>({
    name: options.name,
    tableName: options.tableName,
    columns: {
      ...anemicColumns,
      title: { type: 'varchar', length: TITLED.TITLE_MAX },
    },
    indices: [
      {
        name: `uq_${options.tableName}_title`,
        columns: ['title'],
        unique: true,
        where: 'deleted_at IS NULL',
      },
    ],
  });
};
