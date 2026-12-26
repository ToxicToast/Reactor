import type { EntitySchemaColumnOptions } from 'typeorm';
import type { TitledTreeRow } from '../interfaces/index.js';
import { titledColumns } from './titled.columns.js';

/** Spalten jedes Baums mit Titel; Entitäten mit mehr Feldern ergänzen sie */
export const titledTreeColumns = {
  ...titledColumns,
  parent_id: { type: 'uuid', nullable: true },
} satisfies Record<keyof TitledTreeRow, EntitySchemaColumnOptions>;
