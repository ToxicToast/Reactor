import { EntitySchema } from 'typeorm';
import type { BringLinkRow } from '../interfaces/index.js';

/** je Artikel, den die Integration in Bring! angelegt hat, eine Zeile; Bring! erkennt Artikel am Namen */
export const BringLinkSchema = new EntitySchema<BringLinkRow>({
  name: 'BringLink',
  tableName: 'bring_links',
  columns: {
    name: { type: 'text', primary: true },
    specification: { type: 'text' },
    updated_at: { type: 'timestamptz' },
  },
});
