import type { Nullable } from '@toxictoast/shared-types';

/** das Geschäftskonto, wie GET /{ig-user-id} es liefert */
export interface InstagramProfile {
  readonly instagram_id: string;
  readonly username: string;
  /** Anzeigename; kann leer sein */
  readonly name: Nullable<string>;
  readonly followers: Nullable<number>;
  readonly media_count: Nullable<number>;
}
