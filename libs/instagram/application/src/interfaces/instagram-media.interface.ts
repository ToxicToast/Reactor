import type { Nullable } from '@toxictoast/shared-types';

/** ein Beitrag, wie GET /{ig-media-id} ihn liefert */
export interface InstagramMedia {
  readonly media_id: string;
  /** FEED oder REELS; bestimmt, welche Insights es gibt */
  readonly product_type: string;
  readonly caption: Nullable<string>;
  readonly permalink: string;
  readonly published_at: Date;
  /** null, wenn der Besitzer Likes ausblendet */
  readonly likes: Nullable<number>;
  readonly comments: Nullable<number>;
}
