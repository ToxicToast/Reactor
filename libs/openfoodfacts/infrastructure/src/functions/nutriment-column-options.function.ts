import type { EntitySchemaColumnOptions } from 'typeorm';
import { NUTRIMENT_SUFFIXES } from '../constants/index.js';
import type { NutrimentColumn } from '../types/index.js';
import { nutrimentColumnOf } from './nutriment-column-of.function.js';
import { nutrimentKeys } from './nutriment-keys.function.js';

/** je Nährwert und Bezugsgröße eine Spalte, leer, wenn Open Food Facts nichts weiß */
export const nutrimentColumnOptions = (): Record<
  NutrimentColumn,
  EntitySchemaColumnOptions
> => {
  const columns = {} as Record<NutrimentColumn, EntitySchemaColumnOptions>;
  for (const key of nutrimentKeys()) {
    for (const suffix of Object.values(NUTRIMENT_SUFFIXES)) {
      columns[nutrimentColumnOf(key, suffix)] = {
        type: 'double precision',
        nullable: true,
      };
    }
  }
  return columns;
};
