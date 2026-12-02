import type { Nullable } from '@toxictoast/shared-types';

/** das Konto, wie GET /v2/user/info/ es liefert */
export interface TikTokProfile {
  readonly open_id: string;
  /** ohne @ */
  readonly username: string;
  /** Anzeigename; kann leer sein */
  readonly display_name: Nullable<string>;
  readonly followers: Nullable<number>;
  readonly video_count: Nullable<number>;
}
