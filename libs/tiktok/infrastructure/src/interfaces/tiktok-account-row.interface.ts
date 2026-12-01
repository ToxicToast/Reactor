import type { AnemicRow } from '@toxictoast/shared-persistence';

export interface TikTokAccountRow extends AnemicRow {
  open_id: string;
  username: string;
  scopes: Array<string>;
  connected: boolean;
}
