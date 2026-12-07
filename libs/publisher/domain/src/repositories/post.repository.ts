import type { Nullable, Optional } from '@toxictoast/shared-types';
import type { Post, PostFilter, PostRef } from '../interfaces/index.js';

export interface PostRepository {
  /** legt den Post an oder überschreibt ihn; die Herkunft eines vorhandenen Posts bleibt erhalten */
  save(post: Post): Promise<void>;
  find(ref: PostRef): Promise<Nullable<Post>>;
  list(
    filter: PostFilter,
    limit: number,
    offset?: Optional<number>,
  ): Promise<Array<Post>>;
  /** alle Treffer, neueste zuerst; für Auswertungen, die erst nach dem Rechnen sortieren */
  matching(filter: PostFilter): Promise<Array<Post>>;
  /** die einzige Änderung der Herkunft: ein Clip-Ziel zeigt auf den Post; fehlt er, passiert nichts */
  markPublished(ref: PostRef): Promise<void>;
}
