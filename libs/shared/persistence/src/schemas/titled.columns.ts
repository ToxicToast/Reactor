import { TITLED } from '@toxictoast/shared-kernel';
import type { EntitySchemaColumnOptions } from 'typeorm';
import type { TitledRow } from '../interfaces/index.js';
import { anemicColumns } from './anemic.columns.js';

/** Spalten jeder Entität mit Titel; Entitäten mit mehr Feldern ergänzen sie */
export const titledColumns = {
  ...anemicColumns,
  title: { type: 'varchar', length: TITLED.TITLE_MAX },
} satisfies Record<keyof TitledRow, EntitySchemaColumnOptions>;
