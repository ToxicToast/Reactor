import type { AnemicRow } from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';

export interface YouTubeChannelRow extends AnemicRow {
  youtube_id: string;
  handle: Nullable<string>;
  title: string;
  scopes: Array<string>;
  connected: boolean;
}
