import { EntitySchema } from 'typeorm';
import type {
  PublicationCheckpointRow,
  PublicationCheckpointSchemaOptions,
} from '../interfaces/index.js';

/** dieselbe Tabelle für jede Plattform; nur Name und Tabellenname unterscheiden sich */
export const publicationCheckpointSchema = (
  options: PublicationCheckpointSchemaOptions,
): EntitySchema<PublicationCheckpointRow> => {
  return new EntitySchema<PublicationCheckpointRow>({
    name: options.name,
    tableName: options.tableName,
    columns: {
      clip_id: { type: 'uuid', primary: true },
      /** YouTube-Session-URLs sind lang; daher text */
      resume_token: { type: 'text', nullable: true },
      remote_id: { type: 'text', nullable: true },
      updated_at: { type: 'timestamptz' },
    },
  });
};
