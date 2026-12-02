import type { Nullable } from '@toxictoast/shared-types';
import type { Post } from './post.interface.js';

/** ein Beitrag und sein Wert in der gewählten Kennzahl */
export interface PatternEntry {
  readonly post: Pick<Post, 'published_at' | 'caption'>;
  readonly value: Nullable<number>;
}
