import { TITLED } from '@toxictoast/shared-kernel';
import type { EntitySchemaColumnOptions } from 'typeorm';
import type { TitledTreeRow } from '../interfaces/index.js';
import { anemicColumns } from './anemic.columns.js';

/** Spalten jedes Baums mit Titel; Entitäten mit mehr Feldern ergänzen sie */
export const titledTreeColumns = {
  ...anemicColumns,
  title: { type: 'varchar', length: TITLED.TITLE_MAX },
  parent_id: { type: 'uuid', nullable: true },
} satisfies Record<keyof TitledTreeRow, EntitySchemaColumnOptions>;
