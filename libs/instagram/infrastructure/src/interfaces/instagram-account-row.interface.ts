import type { AnemicRow } from '@toxictoast/shared-persistence';

export interface InstagramAccountRow extends AnemicRow {
  instagram_id: string;
  username: string;
  page_id: string;
  scopes: Array<string>;
  connected: boolean;
}
